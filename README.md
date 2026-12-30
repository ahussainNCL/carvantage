# Carvantage

The website for [carvantage.uk](https://carvantage.uk), with an admin panel at `/admin`.

It's plain HTML, CSS and JavaScript with no build step, hosted on GitHub Pages. Supabase stores the cars, photos and messages and handles the admin login. Both are on free plans.

## Set up

You only do this once. It takes about ten minutes.

1. **Make a project.** Sign in at [supabase.com](https://supabase.com), create a project, and pick London as the region.
2. **Build the database.** Open **SQL Editor**, paste in everything from [`supabase/setup.sql`](supabase/setup.sql), and press **Run**. It's safe to run again later.
3. **Make your login.** Go to **Authentication > Users > Add user**, enter your email and a strong password, and tick the box to confirm it automatically. Then run this in the SQL Editor, with your email in it:

   ```sql
   insert into public.admins (user_id)
   select id from auth.users where email = 'sales@carvantage.uk'
   on conflict do nothing;
   ```

   Only logins in that table can use the admin.
4. **Close the door behind you.** Under **Authentication**, turn off new sign-ups, and in **URL Configuration** set the site URL to `https://carvantage.uk` and add `https://carvantage.uk/admin.html` as a redirect URL. That second part makes password resets work.
5. **Connect the site.** Copy the project URL and the **publishable** key from **Project Settings > API Keys** into [`assets/js/config.js`](assets/js/config.js). Both are meant to be public. Never put a key that starts with `sb_secret_`, or says `service_role`, in this repository.
6. **Push it.** Open `carvantage.uk/admin`, sign in, and add your first car. On your phone, use **Add to Home Screen** and it opens like an app.

Until step 5 is done the site still works: it shows no cars, and every form goes to WhatsApp.

## Using the admin

- **Cars.** A new car is a draft until you put it up for sale. Reserved cars stay on the site. Sold cars show as sold and come off after 60 days.
- **Marks.** Write the mark, press **Show where**, and tap the spot on a photo. Buyers tap the mark and the brackets land there.
- **Just for you.** The registration, what you paid, your costs and your notes sit in a separate table that visitors can't read.
- **Copy as an advert** turns a car into text for Autotrader or Facebook.
- **Messages.** Everything sent from the site. Replying moves a message to Replied. Messages over 12 months old are deleted when you open the admin, which is what the privacy page promises.
- **Settings.** Contact details, a notice across the top of the site, reviews, alerts on your phone, and spreadsheets of your cars and messages to keep as a backup.

## Good to know

- **Free Supabase projects pause after a week without activity.** `.github/workflows/keep-awake.yml` reads the site's settings once a day to prevent that. GitHub switches scheduled jobs off after 60 days without a commit and emails you first. Turn it back on under **Actions** if that happens.
- **Backups.** The free plan doesn't include them. Once a month, press **Download cars** and **Download messages** in the admin settings and keep the files somewhere private.
- **Photos** are shrunk before upload, so 1 GB of free storage holds roughly 200 cars at 15 photos each. Deleting a car deletes its photos.
- **Link previews.** Sharing a car on WhatsApp or Facebook shows the Carvantage picture, not that car's photo, because those apps don't run the page's JavaScript.

## Working on it

```
python3 -m http.server 8080
```

Then open `http://localhost:8080`. It has to be served, as the scripts are modules. Set `demo: true` in `config.js` to work with sample cars and no database, and set it back before you push.

| Where | What |
| --- | --- |
| `index.html`, `cars.html`, `car.html`, `sell.html`, `privacy.html`, `404.html` | The public pages |
| `admin.html` | The admin |
| `assets/js/config.js` | Connection details, demo switch, fallback contact details |
| `assets/js/lib/` | Shared code: data (`store.js`), drawn cars (`art.js`), escaping (`html.js`) |
| `assets/js/admin/` | The admin's screens |
| `assets/css/site.css`, `admin.css` | Styles. Brand colours are at the top of `site.css` |
| `supabase/setup.sql` | Tables, permissions and photo storage |

Text from people is always put on the page with the `html` helper, which escapes it. Keep doing that, as messages from strangers are shown inside your admin.

Every push checks the HTML and the links (`.github/workflows/check.yml`).

Fonts are Lexend and Barlow Condensed (SIL Open Font License), hosted here so nothing loads from Google. `assets/js/vendor/` holds supabase-js 2.121.0 (MIT), used only by the admin.
