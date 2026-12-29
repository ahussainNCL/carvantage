// What the public pages use to read cars and send messages.
import config from "../config.js";
import { demo } from "./demo.js";

export const mode = config.demo ? "demo" : config.supabaseUrl && config.supabaseKey ? "live" : "off";
export const base = config.supabaseUrl.replace(/\/+$/, "");
const key = config.supabaseKey;
const headers = extra => ({ apikey: key, ...(key.startsWith("eyJ") ? { Authorization: "Bearer " + key } : {}), ...extra });
const COLUMNS = "id,slug,status,make,model,variant,year,price,miles,fuel,gearbox,body,engine,doors,colour,owners,keys,mot,summary,features,history,marks,photos,published_at,sold_at";

const call = async (path, opt = {}) => {
  let r;
  try { r = await fetch(base + path, { ...opt, headers: headers(opt.headers) }); }
  catch { throw new Error("You seem to be offline. Check your connection and try again."); }
  if (!r.ok) { const j = await r.json().catch(() => ({})); throw new Error(/Too many messages/.test(j.message) ? j.message : "The site couldn't be reached just now."); }
  return r;
};
const order = { available: 0, reserved: 1, sold: 2 };
export const sortCars = list => [...list].sort((a, b) => order[a.status] - order[b.status] || new Date(b.published_at) - new Date(a.published_at));

const live = {
  cars: async () => sortCars(await (await call(`/rest/v1/cars?select=${COLUMNS}&order=published_at.desc`)).json()),
  car: async slug => (await (await call(`/rest/v1/cars?select=${COLUMNS}&slug=eq.${encodeURIComponent(slug)}`)).json())[0] || null,
  settings: async () => (await (await call("/rest/v1/settings?select=data&id=eq.1")).json())[0]?.data || {},
  send: async ({ files = [], ...e }) => {
    const folder = crypto.randomUUID(), photos = [];
    for (const [i, f] of files.entries()) {
      const path = `${folder}/${i + 1}.jpg`;
      // A photo that won't upload shouldn't lose the message, so carry on without it.
      try { await call("/storage/v1/object/enquiry-photos/" + path, { method: "POST", headers: { "Content-Type": "image/jpeg" }, body: f }); photos.push(path); } catch { /* skip */ }
    }
    await call("/rest/v1/enquiries", { method: "POST", headers: { "Content-Type": "application/json", Prefer: "return=minimal" }, body: JSON.stringify({ ...e, photos }) });
    return { missed: files.length - photos.length };
  }
};
const off = { cars: async () => [], car: async () => null, settings: async () => ({}), send: async () => { throw new Error("Messages aren't connected yet."); } };

export const store = { demo, live, off }[mode];
export const photoUrl = (p, small) => { const f = small && p.small || p.path; return /^(data|blob):/.test(f) ? f : `${base}/storage/v1/object/public/car-photos/${f}`; };

let details;
export const defaults = config.details;
export const getDetails = () => details ||= store.settings().then(s => ({ ...config.details, ...s })).catch(() => ({ ...config.details }));
