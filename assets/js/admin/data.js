// What the admin uses to read and change things. Live mode talks to Supabase through its own
// library, signed in as you. Demo mode keeps everything in this browser.
import config from "../config.js";
import { mode, base } from "../lib/store.js";
import { demo } from "../lib/demo.js";

const EMPTY = { reg: "", bought_price: null, bought_on: null, sold_price: null, sold_on: undefined, costs: [], notes: "" };
const BUCKET = "car-photos";
const year = 365 * 864e5;
const tidy = c => { const { private: _, count, created_at, updated_at, published_at, ...row } = c; return row; };

const liveData = () => {
  const sb = window.supabase.createClient(base, config.supabaseKey);
  const must = r => {
    if (!r.error) return r.data;
    const m = r.error.message || "";
    throw new Error(/JWT|expired|Unauthorized/i.test(m) ? "You've been signed out. Sign in again, then retry." : /fetch|network|load failed/i.test(m) ? "You seem to be offline. Nothing was saved, so try again when you're back." : /cars_ready/.test(m) ? "It needs a make, model, year, price and mileage before it can go on the site." : /cars_slug_key/.test(m) ? "Two cars have the same web address. Save again to fix it." : /violates check constraint "(?:cars|car_private)_(\w+?)_check"/.test(m) ? `Check the ${RegExp.$1.replace(/_/g, " ")}. That value doesn't look right.` : m);
  };
  const usingFile = f => [f.path, f.small].filter(Boolean);
  return {
    sb,
    user: async () => (await sb.auth.getSession()).data.session?.user.email || null,
    allowed: async () => must(await sb.rpc("is_admin")) === true,
    signIn: async (email, password) => { const { error } = await sb.auth.signInWithPassword({ email, password }); if (error) throw new Error(/invalid login/i.test(error.message) ? "That email and password don't match. Check them and try again." : error.message); },
    signOut: () => sb.auth.signOut({ scope: "local" }),
    reset: async email => { const { error } = await sb.auth.resetPasswordForEmail(email, { redirectTo: location.origin + location.pathname }); if (error) throw new Error(error.message); },
    password: async p => { const { error } = await sb.auth.updateUser({ password: p }); if (error) throw new Error(error.message); },
    onRecovery: fn => sb.auth.onAuthStateChange(e => { if (e === "PASSWORD_RECOVERY") setTimeout(fn); }),
    cars: async () => {
      const [cars, priv, enq] = await Promise.all([sb.from("cars").select("*").order("created_at", { ascending: false }).then(must), sb.from("car_private").select("*").then(must), sb.from("enquiries").select("car_id,status").then(must)]);
      return cars.map(c => ({ ...c, private: { ...EMPTY, ...priv.find(p => p.car_id === c.id) }, count: enq.filter(e => e.car_id === c.id).length }));
    },
    save: async (car, priv) => {
      must(await sb.from("cars").upsert(tidy(car)));
      if (priv) { const { car_id: _, sold_on: __, ...p } = priv; must(await sb.from("car_private").upsert({ ...p, car_id: car.id })); }
    },
    remove: async car => { must(await sb.from("cars").delete().eq("id", car.id)); await sb.storage.from(BUCKET).remove(car.photos.flatMap(usingFile)); },
    upload: async (carId, { large, small }) => {
      const id = crypto.randomUUID(), path = `${carId}/${id}.jpg`, sp = `${carId}/${id}-s.jpg`, o = { contentType: "image/jpeg", cacheControl: "31536000" };
      must(await sb.storage.from(BUCKET).upload(path, large.blob, o)); must(await sb.storage.from(BUCKET).upload(sp, small.blob, o));
      return { path, small: sp, w: large.w, h: large.h };
    },
    dropPhotos: async list => { if (list.length) await sb.storage.from(BUCKET).remove(list.flatMap(usingFile)); },
    enquiries: async () => {
      const all = must(await sb.from("enquiries").select("*").order("created_at", { ascending: false }));
      // The privacy page promises messages go after 12 months, so clear old ones when you open the inbox.
      const old = all.filter(e => Date.now() - new Date(e.created_at) > year);
      for (const e of old) { if (e.photos.length) await sb.storage.from("enquiry-photos").remove(e.photos); await sb.from("enquiries").delete().eq("id", e.id); }
      return all.filter(e => !old.includes(e));
    },
    updateEnquiry: async (id, patch) => must(await sb.from("enquiries").update(patch).eq("id", id)),
    deleteEnquiry: async e => { if (e.photos.length) await sb.storage.from("enquiry-photos").remove(e.photos); must(await sb.from("enquiries").delete().eq("id", e.id)); },
    enquiryPhotos: async e => e.photos.length ? must(await sb.storage.from("enquiry-photos").createSignedUrls(e.photos, 3600)).map(x => x.signedUrl).filter(Boolean) : [],
    settings: async () => ({ data: { ...config.details, ...must(await sb.from("settings").select("data").eq("id", 1).single()).data }, alert_topic: must(await sb.from("private_settings").select("alert_topic").eq("id", 1).single()).alert_topic }),
    saveSettings: async (data, alert_topic) => { must(await sb.from("settings").update({ data }).eq("id", 1)); must(await sb.from("private_settings").update({ alert_topic }).eq("id", 1)); }
  };
};

const demoData = () => {
  const copy = x => JSON.parse(JSON.stringify(x));
  return {
    user: async () => "demo", allowed: async () => true, signIn: async () => {}, signOut: async () => {}, reset: async () => {}, password: async () => {}, onRecovery() {},
    cars: async () => { const s = await demo.get(); return copy(s.cars).sort((a, b) => new Date(b.created_at) - new Date(a.created_at)).map(c => ({ ...c, private: { ...EMPTY, ...c.private }, count: s.enquiries.filter(e => e.car_id === c.id).length })); },
    save: async (car, priv) => {
      const s = await demo.get(), i = s.cars.findIndex(c => c.id === car.id), was = s.cars[i], t = new Date().toISOString(), { count: _, ...row } = copy(car);
      const next = { ...row, private: copy(priv || was?.private || EMPTY), created_at: was?.created_at || t, updated_at: t, published_at: car.status === "draft" ? was?.published_at || null : was?.published_at || t, sold_at: car.status === "sold" ? car.sold_at || was?.sold_at || t : null };
      if (was) s.cars[i] = next; else s.cars.push(next); await demo.put();
    },
    remove: async car => { const s = await demo.get(); s.cars = s.cars.filter(c => c.id !== car.id); s.enquiries.forEach(e => { if (e.car_id === car.id) e.car_id = null; }); await demo.put(); },
    upload: async (_, { large, small }) => ({ path: await demo.readFile(large.blob), small: await demo.readFile(small.blob), w: large.w, h: large.h }),
    dropPhotos: async () => {},
    enquiries: async () => copy((await demo.get()).enquiries).sort((a, b) => new Date(b.created_at) - new Date(a.created_at)),
    updateEnquiry: async (id, patch) => { const s = await demo.get(); Object.assign(s.enquiries.find(e => e.id === id), patch); await demo.put(); },
    deleteEnquiry: async e => { const s = await demo.get(); s.enquiries = s.enquiries.filter(x => x.id !== e.id); await demo.put(); },
    enquiryPhotos: async e => e.photos,
    settings: async () => { const s = await demo.get(); return { data: { ...config.details, ...s.settings }, alert_topic: s.alert_topic }; },
    saveSettings: async (data, topic) => { const s = await demo.get(); s.settings = copy(data); s.alert_topic = topic; await demo.put(); }
  };
};
export const data = mode === "demo" ? demoData() : mode === "live" ? liveData() : null;
export { EMPTY };
