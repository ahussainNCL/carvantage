// Demo mode: sample cars and messages kept in this browser only (IndexedDB), so the
// public pages and the admin can be tried together without a database.
import { spotOn, shapeFor } from "./art.js";

const DB = "carvantage-demo", KEY = "state-v1";
const idb = (mode, fn) => new Promise((ok, no) => {
  const o = indexedDB.open(DB, 1);
  o.onupgradeneeded = () => o.result.createObjectStore("kv");
  o.onerror = () => no(o.error);
  o.onsuccess = () => { const t = o.result.transaction("kv", mode), r = fn(t.objectStore("kv")); t.oncomplete = () => { ok(r.result); o.result.close(); }; t.onerror = () => no(t.error); };
});
const day = n => new Date(Date.now() - n * 864e5).toISOString();
const ahead = months => { const d = new Date(); d.setMonth(d.getMonth() + months); return d.toISOString().slice(0, 10); };

const car = (n, slug, listed, status, c, marks, history, priv) => {
  const id = `00000000-0000-4000-8000-0000000000${String(n).padStart(2, "0")}`;
  return {
    id, slug, status, doors: 5, engine: "", features: [], ...c, photos: [],
    marks: marks.map(([text, where]) => where ? { text, photo: null, x: spotOn(shapeFor(c), where).x, y: spotOn(shapeFor(c), where).y } : { text, photo: null, x: null, y: null }),
    history: history.map(([date, text]) => ({ date, text })),
    created_at: day(listed + 4), updated_at: day(1), published_at: status === "draft" ? null : day(listed), sold_at: status === "sold" ? day(6) : null,
    private: { reg: "", bought_price: null, bought_on: null, sold_price: null, costs: [], notes: "", ...priv }
  };
};
const seed = () => ({
  cars: [
    car(1, "ford-fiesta-2014", 9, "available", { make: "Ford", model: "Fiesta", variant: "1.25 Zetec", year: 2014, price: 3495, miles: 61200, fuel: "Petrol", gearbox: "Manual", body: "Hatchback", colour: "Panther Black", owners: 2, keys: 2, mot: ahead(9), summary: "A tidy first car with two keys and a stamped history.", features: ["Bluetooth", "Air con", "Heated windscreen", "Alloy wheels"] },
      [["Light kerbing on the front alloy", "fw"], ["Stone chip on the bonnet, touched in", "bon"], ["Driver's seat bolster is slightly worn", "seat"]], [["Sep 2026", "MOT, no advisories"], ["Sep 2026", "Oil and filter service"], ["Mar 2025", "Service at 55,100 miles"], ["Feb 2023", "Front discs and pads"]], { bought_price: 2350, bought_on: day(13).slice(0, 10), costs: [{ what: "MOT and service", amount: 140 }, { what: "Valet", amount: 45 }] }),
    car(2, "volkswagen-polo-2015", 4, "available", { make: "Volkswagen", model: "Polo", variant: "1.0 SE", year: 2015, price: 4250, miles: 48900, fuel: "Petrol", gearbox: "Manual", body: "Small hatchback", colour: "Reflex Silver", owners: 1, keys: 2, mot: ahead(11), summary: "One owner from new, serviced every year.", features: ["DAB radio", "Bluetooth", "Air con"] },
      [["Coin-sized scuff on the rear bumper", "rb"], ["Faint scratch on the rear door, shows in sunlight", "rd"]], [["Nov 2026", "MOT, no advisories"], ["Jun 2026", "Two new rear tyres"], ["Jun 2025", "Service at 44,000 miles"]], { bought_price: 3100, bought_on: day(9).slice(0, 10), costs: [{ what: "Two tyres", amount: 118 }] }),
    car(3, "skoda-octavia-estate-2014", 16, "available", { make: "Skoda", model: "Octavia Estate", variant: "1.6 TDI SE", year: 2014, price: 3995, miles: 112400, fuel: "Diesel", gearbox: "Manual", body: "Estate", colour: "Candy White", owners: 2, keys: 2, mot: ahead(10), summary: "Huge boot and mostly motorway miles, with the paperwork to back them up.", features: ["Cruise control", "Roof rails", "Parking sensors"] },
      [["Stone chips on the front bumper", "fb"], ["Boot carpet marked by a dog crate", "boot"], ["Diesel with a particulate filter, so not one for short trips", null]], [["Oct 2026", "MOT, no advisories"], ["Nov 2025", "Cambelt and water pump at 108,000 miles"], ["Sep 2024", "Service at 96,000 miles"]], { bought_price: 2900, bought_on: day(22).slice(0, 10), costs: [{ what: "MOT", amount: 55 }, { what: "Valet", amount: 60 }] }),
    car(4, "nissan-qashqai-2012", 31, "available", { make: "Nissan", model: "Qashqai", variant: "1.6 Acenta", year: 2012, price: 3650, miles: 89900, fuel: "Petrol", gearbox: "Manual", body: "SUV", colour: "Storm Grey", owners: 3, keys: 2, mot: ahead(12), summary: "High driving position, big boot and a fresh MOT.", features: ["Panoramic roof", "Bluetooth", "Alloy wheels"] },
      [["Scuffed rear bumper", "rb"], ["Small dent on the rear door, paint intact", "rd"]], [["Dec 2026", "MOT, no advisories"], ["Dec 2026", "Rear brake pipes replaced"], ["Jun 2025", "Service at 86,000 miles"]], { bought_price: 2500, bought_on: day(40).slice(0, 10), costs: [{ what: "Brake pipes and MOT", amount: 210 }] }),
    car(5, "toyota-yaris-2012", 20, "reserved", { make: "Toyota", model: "Yaris", variant: "1.33 TR", year: 2012, price: 3195, miles: 72600, fuel: "Petrol", gearbox: "Automatic", body: "Small hatchback", colour: "Deep Blue", owners: 2, keys: 2, mot: ahead(8), summary: "An easy automatic for town, with a small turning circle.", features: ["Reversing camera", "Bluetooth"] },
      [["Small crack in the rear light lens", "tl"], ["Steering wheel leather is worn", "seat"]], [["Aug 2026", "MOT, no advisories"], ["Oct 2025", "Service at 70,000 miles"]], { bought_price: 2200, bought_on: day(28).slice(0, 10) }),
    car(6, "honda-jazz-2011", 45, "sold", { make: "Honda", model: "Jazz", variant: "1.4 ES", year: 2011, price: 2995, miles: 67800, fuel: "Petrol", gearbox: "Manual", body: "Small hatchback", colour: "Milano Red", owners: 2, keys: 2, mot: ahead(7), summary: "Seats that fold flat into the floor and more room than it looks." },
      [["Car park dent on the front door", "fd"], ["Rear alloy is kerbed", "rw"]], [["Jul 2026", "MOT, no advisories"]], { bought_price: 1950, bought_on: day(52).slice(0, 10), sold_price: 2900, costs: [{ what: "Service", amount: 95 }] }),
    car(7, "ford-c-max-2013", 24, "available", { make: "Ford", model: "C-Max", variant: "1.6 Zetec", year: 2013, price: 3295, miles: 93500, fuel: "Petrol", gearbox: "Manual", body: "People carrier", colour: "Frozen Silver", owners: 2, keys: 2, mot: ahead(7), summary: "Family-sized with a wide back seat. There is one gap in the service history, in 2022.", features: ["Parking sensors", "Bluetooth"] },
      [["Loading scratches on the rear bumper", "rb"], ["Front alloy is kerbed", "fw"], ["No service record for 2022", null]], [["Jul 2026", "MOT, no advisories"], ["Mar 2026", "Service at 91,000 miles"], ["May 2023", "Service at 72,000 miles"]], { bought_price: 2300, bought_on: day(33).slice(0, 10), costs: [{ what: "Valet", amount: 50 }] }),
    car(8, "vauxhall-astra-2013", 2, "draft", { make: "Vauxhall", model: "Astra", variant: "1.6 SRi", year: 2013, price: 2795, miles: 84300, fuel: "Petrol", gearbox: "Manual", body: "Hatchback", colour: "Teal", owners: 3, keys: 1, mot: ahead(2), summary: "" },
      [["Dent on the rear door, no paint damage", "rd"], ["Only one key", null]], [["Apr 2024", "Service at 76,000 miles"]], { bought_price: 1800, bought_on: day(3).slice(0, 10), notes: "Needs front lower arm and a fresh MOT before it goes up." })
  ],
  enquiries: [
    { id: "e1", created_at: day(.04), kind: "car", car_id: "00000000-0000-4000-8000-000000000001", name: "Sample buyer", contact: "07700 900142", message: "Hi, is the Fiesta still available? Could I come and see it on Saturday morning?", details: { when: "Saturday morning" }, photos: [], status: "new", note: "" },
    { id: "e2", created_at: day(.6), kind: "px", car_id: "00000000-0000-4000-8000-000000000004", name: "Sample seller", contact: "seller@example.com", message: "Clutch is getting heavy and there's a dent on the passenger door.", details: { reg: "AB12 CDE", car: "Ford Focus 1.6 Zetec", year: "2010", miles: "98,000", mot: "April 2027", condition: "Drives, needs some work", history: "Part service history", price: "£1,200", postcode: "WA15" }, photos: [], status: "new", note: "" },
    { id: "e3", created_at: day(3.2), kind: "general", car_id: null, name: "Sample visitor", contact: "07700 900187", message: "Looking for an automatic under £4,000. Let me know if you get one in.", details: {}, photos: [], status: "replied", note: "Wants something small. Tell them about the next auto." }
  ],
  settings: {}, alert_topic: ""
});

let state;
const get = async () => { if (state) return state; try { state = await idb("readonly", s => s.get(KEY)); } catch { /* private browsing */ } return state ||= seed(); };
const put = async () => { try { await idb("readwrite", s => s.put(state, KEY)); } catch { /* kept in memory only */ } };
const pub = ({ private: _, ...c }) => c;
const order = { available: 0, reserved: 1, sold: 2, draft: 3 };
const readFile = b => new Promise(ok => { const r = new FileReader(); r.onload = () => ok(r.result); r.readAsDataURL(b); });

export const demo = {
  get, put, seed,
  reset: async () => { state = seed(); await put(); },
  cars: async () => (await get()).cars.filter(c => c.status !== "draft").map(pub).sort((a, b) => order[a.status] - order[b.status] || new Date(b.published_at) - new Date(a.published_at)),
  car: async slug => { const c = (await get()).cars.find(x => x.slug === slug && x.status !== "draft"); return c ? pub(c) : null; },
  settings: async () => (await get()).settings,
  send: async ({ files = [], ...e }) => {
    const s = await get(), photos = []; for (const f of files) photos.push(await readFile(f));
    s.enquiries.unshift({ id: crypto.randomUUID(), created_at: new Date().toISOString(), message: "", details: {}, car_id: null, status: "new", note: "", ...e, photos }); await put(); return { missed: 0 };
  },
  readFile
};
