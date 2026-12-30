-- Carvantage database.
-- Paste the whole file into Supabase > SQL Editor and press Run. It is safe to run again.
--
-- Who can do what:
--   Visitors  read cars that are for sale, reserved or recently sold, read the public settings,
--             and send an enquiry. They cannot read enquiries, drafts, regs or what you paid.
--   You       can do everything, once your login is in the "admins" table (see the README, step 3).

-- ------------------------------------------------------------------ admins
create table if not exists public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade,
  added_at timestamptz not null default now()
);

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.admins where user_id = (select auth.uid()));
$$;

-- ------------------------------------------------------------------ cars
create table if not exists public.cars (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and char_length(slug) <= 80),
  status text not null default 'draft' check (status in ('draft', 'available', 'reserved', 'sold')),
  make text not null default '' check (char_length(make) <= 40),
  model text not null default '' check (char_length(model) <= 60),
  variant text not null default '' check (char_length(variant) <= 80),
  year int check (year between 1900 and 2100),
  price int check (price between 0 and 1000000),
  miles int check (miles between 0 and 2000000),
  fuel text not null default '',
  gearbox text not null default '',
  body text not null default '',
  engine text not null default '',
  doors int check (doors between 1 and 9),
  colour text not null default '',
  owners int check (owners between 0 and 50),
  keys int check (keys between 0 and 9),
  mot date,
  summary text not null default '' check (char_length(summary) <= 2000),
  features jsonb not null default '[]' check (jsonb_typeof(features) = 'array'),
  history jsonb not null default '[]' check (jsonb_typeof(history) = 'array'),
  marks jsonb not null default '[]' check (jsonb_typeof(marks) = 'array'),
  photos jsonb not null default '[]' check (jsonb_typeof(photos) = 'array'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  published_at timestamptz,
  sold_at timestamptz,
  -- a car can only leave draft once it has the basics
  constraint cars_ready check (
    status = 'draft' or (make <> '' and model <> '' and year is not null and price is not null and miles is not null)
  )
);
create index if not exists cars_status_idx on public.cars (status, published_at desc);

-- Private to you. Kept in its own table so it can never leak through the public car list.
create table if not exists public.car_private (
  car_id uuid primary key references public.cars (id) on delete cascade,
  reg text not null default '' check (char_length(reg) <= 12),
  bought_price int check (bought_price >= 0),
  bought_on date,
  sold_price int check (sold_price >= 0),
  costs jsonb not null default '[]' check (jsonb_typeof(costs) = 'array'),
  notes text not null default ''
);

create or replace function public.cars_stamp() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.updated_at := now();
  if new.status <> 'draft' and new.published_at is null then new.published_at := now(); end if;
  if new.status = 'sold' then new.sold_at := coalesce(new.sold_at, now()); else new.sold_at := null; end if;
  return new;
end $$;
drop trigger if exists cars_stamp on public.cars;
create trigger cars_stamp before insert or update on public.cars for each row execute function public.cars_stamp();

-- ------------------------------------------------------------------ settings (one public row, one private row)
create table if not exists public.settings (
  id int primary key default 1 check (id = 1),
  data jsonb not null default '{}' check (jsonb_typeof(data) = 'object')
);
insert into public.settings (id, data) values (1, '{
  "phone": "07834 850055",
  "whatsapp": "447834850055",
  "email": "sales@carvantage.uk",
  "instagram": "carvantageuk",
  "facebook": "carvantageuk",
  "viewings": "By appointment, seven days a week.",
  "notice": "",
  "legal_name": "",
  "legal_address": "",
  "reviews": []
}') on conflict (id) do nothing;

create table if not exists public.private_settings (
  id int primary key default 1 check (id = 1),
  alert_topic text not null default '' check (alert_topic ~ '^[A-Za-z0-9_-]{0,64}$')
);
insert into public.private_settings (id) values (1) on conflict (id) do nothing;

-- ------------------------------------------------------------------ enquiries
create table if not exists public.enquiries (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  kind text not null check (kind in ('car', 'sell', 'px', 'general')),
  car_id uuid references public.cars (id) on delete set null,
  name text not null check (char_length(trim(name)) between 1 and 80),
  contact text not null check (char_length(trim(contact)) between 5 and 120),
  message text not null default '' check (char_length(message) <= 3000),
  details jsonb not null default '{}' check (jsonb_typeof(details) = 'object' and pg_column_size(details) <= 6000),
  photos jsonb not null default '[]' check (jsonb_typeof(photos) = 'array' and jsonb_array_length(photos) <= 10 and pg_column_size(photos) <= 4000),
  status text not null default 'new' check (status in ('new', 'replied', 'done')),
  note text not null default ''
);
create index if not exists enquiries_created_idx on public.enquiries (created_at desc);
create index if not exists enquiries_car_idx on public.enquiries (car_id);

-- Stops a bot filling the inbox: at most 20 enquiries in any ten minutes, across everyone.
create or replace function public.enquiries_limit() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if (select count(*) from public.enquiries where created_at > now() - interval '10 minutes') >= 20 then
    raise exception 'Too many messages at once. Try again in a few minutes.' using errcode = 'P0001';
  end if;
  return new;
end $$;
drop trigger if exists enquiries_limit on public.enquiries;
create trigger enquiries_limit before insert on public.enquiries for each row execute function public.enquiries_limit();

-- Phone alert through the free ntfy app, only if you set a topic in admin > Settings.
-- It says that a message arrived and nothing about who sent it. If it fails, the enquiry is still saved.
do $$ begin
  create extension if not exists pg_net;
exception when others then raise notice 'pg_net is not available, so phone alerts are off';
end $$;

create or replace function public.enquiries_alert() returns trigger
language plpgsql security definer set search_path = '' as $$
declare topic text; car text;
begin
  select alert_topic into topic from public.private_settings where id = 1;
  if coalesce(topic, '') = '' then return new; end if;
  select make || ' ' || model into car from public.cars where id = new.car_id;
  perform net.http_post(
    url := 'https://ntfy.sh/',
    body := jsonb_build_object(
      'topic', topic,
      'title', 'New Carvantage message',
      'message', case new.kind when 'sell' then 'Someone wants to sell you a car' when 'px' then 'Part exchange enquiry' when 'car' then 'About the ' || coalesce(car, 'car') else 'General message' end,
      'click', 'https://carvantage.uk/admin.html#messages'));
  return new;
exception when others then return new;
end $$;
drop trigger if exists enquiries_alert on public.enquiries;
create trigger enquiries_alert after insert on public.enquiries for each row execute function public.enquiries_alert();

-- ------------------------------------------------------------------ who can touch what
alter table public.admins enable row level security;
alter table public.cars enable row level security;
alter table public.car_private enable row level security;
alter table public.settings enable row level security;
alter table public.private_settings enable row level security;
alter table public.enquiries enable row level security;

revoke all on public.admins, public.cars, public.car_private, public.settings, public.private_settings, public.enquiries from anon, authenticated;
grant select on public.cars, public.settings to anon, authenticated;
grant insert (kind, car_id, name, contact, message, details, photos) on public.enquiries to anon, authenticated;
grant insert, update, delete on public.cars to authenticated;
grant select, insert, update, delete on public.car_private to authenticated;
grant update on public.settings to authenticated;
grant select, update on public.private_settings to authenticated;
grant select, update, delete on public.enquiries to authenticated;
revoke all on function public.is_admin(), public.cars_stamp(), public.enquiries_limit(), public.enquiries_alert() from public, anon, authenticated;
grant execute on function public.is_admin() to anon, authenticated;

drop policy if exists "public cars" on public.cars;
create policy "public cars" on public.cars for select to anon, authenticated
  using (status in ('available', 'reserved') or (status = 'sold' and sold_at > now() - interval '60 days'));
drop policy if exists "admin cars" on public.cars;
create policy "admin cars" on public.cars for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));
drop policy if exists "admin private" on public.car_private;
create policy "admin private" on public.car_private for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));
drop policy if exists "public settings" on public.settings;
create policy "public settings" on public.settings for select to anon, authenticated using (true);
drop policy if exists "admin settings" on public.settings;
create policy "admin settings" on public.settings for update to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));
drop policy if exists "admin private settings" on public.private_settings;
create policy "admin private settings" on public.private_settings for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));
drop policy if exists "send enquiry" on public.enquiries;
create policy "send enquiry" on public.enquiries for insert to anon, authenticated with check (true);
drop policy if exists "admin read enquiries" on public.enquiries;
create policy "admin read enquiries" on public.enquiries for select to authenticated using ((select public.is_admin()));
drop policy if exists "admin change enquiries" on public.enquiries;
create policy "admin change enquiries" on public.enquiries for update to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));
drop policy if exists "admin delete enquiries" on public.enquiries;
create policy "admin delete enquiries" on public.enquiries for delete to authenticated using ((select public.is_admin()));

-- ------------------------------------------------------------------ photos
-- car-photos: anyone can view, only you can add or remove.
-- enquiry-photos: visitors can add photos of a car they are selling, only you can view them.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) values
  ('car-photos', 'car-photos', true, 5242880, array['image/jpeg', 'image/webp', 'image/png']),
  ('enquiry-photos', 'enquiry-photos', false, 3145728, array['image/jpeg', 'image/webp'])
on conflict (id) do update set public = excluded.public, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

-- At most 60 visitor photos an hour, so nobody can fill your storage.
create or replace function public.enquiry_photos_ok() returns boolean
language sql stable security definer set search_path = '' as $$
  select count(*) < 60 from storage.objects where bucket_id = 'enquiry-photos' and created_at > now() - interval '1 hour';
$$;
revoke all on function public.enquiry_photos_ok() from public;
grant execute on function public.enquiry_photos_ok() to anon, authenticated;

drop policy if exists "admin car photos" on storage.objects;
create policy "admin car photos" on storage.objects for all to authenticated
  using (bucket_id = 'car-photos' and (select public.is_admin()))
  with check (bucket_id = 'car-photos' and (select public.is_admin()));
drop policy if exists "visitors add enquiry photos" on storage.objects;
create policy "visitors add enquiry photos" on storage.objects for insert to anon, authenticated
  with check (bucket_id = 'enquiry-photos' and name ~ '^[0-9a-f-]{36}/[0-9]{1,2}\.jpg$' and (select public.enquiry_photos_ok()));
drop policy if exists "admin enquiry photos" on storage.objects;
create policy "admin enquiry photos" on storage.objects for all to authenticated
  using (bucket_id = 'enquiry-photos' and (select public.is_admin()))
  with check (bucket_id = 'enquiry-photos' and (select public.is_admin()));
