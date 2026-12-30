// Turns cars and messages into spreadsheets to download.
import { title } from "../lib/format.js";
import { spent } from "./stock.js";

// Strangers write the messages. A cell starting with one of these runs as a formula in Excel, so an apostrophe goes in front.
const cell = v => { let s = String(v ?? ""); if (typeof v === "string" && /^[=+\-@\t\r]/.test(s)) s = "'" + s; return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
export const csv = rows => rows.map(r => r.map(cell).join(",")).join("\r\n");
const table = (cols, list) => csv([cols.map(c => c[0]), ...list.map(x => cols.map(c => c[1](x)))]);
const day = d => d ? String(d).slice(0, 10) : "";

export const carsCsv = cars => table([
  ["Status", c => c.status], ["Reg", c => c.private.reg], ["Make", c => c.make], ["Model", c => c.model], ["Version", c => c.variant], ["Year", c => c.year], ["Mileage", c => c.miles], ["Asking price", c => c.price],
  ["Bought for", c => c.private.bought_price], ["Bought on", c => day(c.private.bought_on)], ["Spent on it", c => spent(c.private)], ["What on", c => c.private.costs.map(k => `${k.what}: £${k.amount}`).join("; ")], ["Sold for", c => c.private.sold_price], ["Sold on", c => day(c.sold_at)],
  ["Fuel", c => c.fuel], ["Gearbox", c => c.gearbox], ["Type", c => c.body], ["Engine", c => c.engine], ["Colour", c => c.colour], ["Doors", c => c.doors], ["Owners", c => c.owners], ["Keys", c => c.keys], ["MOT until", c => day(c.mot)],
  ["Description", c => c.summary], ["Marks", c => c.marks.map(m => m.text).join("; ")], ["History", c => c.history.map(h => `${h.date}: ${h.text}`).join("; ")], ["Comes with", c => c.features.join("; ")], ["Listed on", c => day(c.published_at)], ["Notes", c => c.private.notes]
], cars);

export const messagesCsv = (list, cars) => table([
  ["Received", e => String(e.created_at).slice(0, 16).replace("T", " ")], ["Kind", e => e.kind], ["Status", e => e.status], ["Name", e => e.name], ["Contact", e => e.contact],
  ["About", e => { const c = cars.find(x => x.id === e.car_id); return c ? `${c.year || ""} ${title(c)}`.trim() : ""; }], ["Message", e => e.message], ["Details", e => Object.entries(e.details).map(([k, v]) => `${k}: ${v}`).join("; ")], ["Your note", e => e.note]
], list);

export const download = (name, text) => {
  const a = document.createElement("a"), url = URL.createObjectURL(new Blob(["\ufeff" + text], { type: "text/csv;charset=utf-8" })); // the mark at the front makes Excel read the £ signs properly
  a.href = url; a.download = `carvantage-${name}-${new Date().toISOString().slice(0, 10)}.csv`; a.click(); setTimeout(() => URL.revokeObjectURL(url), 5e3);
};
