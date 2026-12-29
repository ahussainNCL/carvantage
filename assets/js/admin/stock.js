// The list of cars, grouped by where they are in the process.
import { data } from "./data.js";
import { html, raw, set, $, $$ } from "../lib/html.js";
import { gbp, num, title, daysSince, daysUntil, int } from "../lib/format.js";
import { drawing } from "../lib/art.js";
import { photoUrl } from "../lib/store.js";
import { ask, field, input, guard, toast, STATUS } from "./ui.js";

export const spent = p => p.costs.reduce((t, c) => t + (+c.amount || 0), 0);
export const inFor = p => p.bought_price === null ? null : p.bought_price + spent(p);
const money = c => {
  const cost = inFor(c.private), out = c.status === "sold" ? c.private.sold_price : c.price;
  if (cost === null) return "";
  if (out === null || out === undefined) return `In for ${gbp(cost)}`;
  return c.status === "sold" ? `Made ${gbp(out - cost)}` : `In for ${gbp(cost)}, ${gbp(out - cost)} profit at this price`;
};
const flags = c => {
  if (c.status === "sold") return "";
  const f = [], n = c.mot ? daysUntil(c.mot) : null;
  if (n !== null && n < 0) f.push("MOT has run out"); else if (n !== null && n < 183) f.push(`MOT has ${n < 60 ? n + " days" : Math.floor(n / 30.4) + " months"} left`);
  if (!c.mot) f.push("No MOT date");
  if (!c.photos.length) f.push("No photos");
  return f.length ? html`<span class="flag">${f.map((x, i) => i ? x.replace("No ", "no ") : x).join(", ")}</span>` : "";
};
const age = c => c.status === "draft" ? `Added ${daysSince(c.created_at)} days ago` : c.status === "sold" ? `Sold ${daysSince(c.sold_at)} days ago` : daysSince(c.published_at) === 0 ? "Listed today" : `Listed ${daysSince(c.published_at)} ${daysSince(c.published_at) === 1 ? "day" : "days"} ago`;

const row = c => html`<li class="crow"><a class="open" href="#car-${c.id}"><span class="mini">${c.photos.length ? html`<img src="${photoUrl(c.photos[0], true)}" alt="">` : raw(drawing(c))}</span>
<span class="what"><b>${c.year ? c.year + " " : ""}${title(c)}</b><span>${[c.price !== null && c.price !== undefined ? gbp(c.price) : "No price", c.miles !== null && c.miles !== undefined ? num(c.miles) + " miles" : "", c.private.reg].filter(Boolean).join(", ")}</span><small>${age(c)}${c.count ? `, ${c.count} ${c.count === 1 ? "message" : "messages"}` : ""}</small>${money(c) ? html`<small>${money(c)}</small>` : ""}${flags(c)}</span></a>
<label><span class="sr">Status of ${title(c)}</span><select class="f st ${c.status}" data-id="${c.id}">${STATUS.map(([v, t]) => v === c.status ? html`<option value="${v}" selected>${t}</option>` : html`<option value="${v}">${t}</option>`)}</select></label></li>`;

// Selling a car asks what it went for, so the profit is right.
export const askSold = async c => {
  const r = await ask({ title: `Sold the ${title(c)}?`, yes: "Mark as sold", body: html`${field("sp", "What did it sell for?", input("sp", c.private.sold_price ?? c.price, { mode: "numeric" }), "", "Only you can see this. The site just says sold, and the listing comes off after 60 days.")}` });
  return r && { price: int(r.sp) };
};

export const stock = async view => {
  const cars = await data.cars(), by = s => cars.filter(c => c.status === s), live = by("available"), sold = by("sold");
  const made = sold.filter(c => c.private.sold_price !== null && inFor(c.private) !== null), profit = made.reduce((t, c) => t + c.private.sold_price - inFor(c.private), 0);
  const tied = cars.filter(c => c.status !== "sold").reduce((t, c) => t + (inFor(c.private) || 0), 0);
  set(view, html`<div class="head"><h1>Cars</h1><a class="btn" href="#new">Add a car</a></div>
${cars.length ? html`<dl class="sums"><div><dt>For sale now</dt><dd>${live.length}</dd></div><div><dt>Asking prices</dt><dd>${gbp(live.reduce((t, c) => t + c.price, 0))}</dd></div><div><dt>Money in stock</dt><dd>${gbp(tied)}</dd></div><div><dt>Profit on ${made.length} sold</dt><dd>${gbp(profit)}</dd></div></dl>`
  : html`<div class="blank"><h2>No cars yet</h2><p>Add your first one. It stays a draft until you put it up for sale, so you can fill it in as you go.</p></div>`}
${[["available", "For sale"], ["reserved", "Reserved"], ["draft", "Drafts, only you can see these"], ["sold", "Sold"]].map(([s, t]) => by(s).length ? html`<section><h2 class="gh">${t}</h2><ul class="cars">${by(s).map(row)}</ul></section>` : "")}`);
  $$("select.st", view).forEach(s => s.addEventListener("change", guard(async () => {
    const c = cars.find(x => x.id === s.dataset.id), was = c.status; let priv = c.private;
    if (s.value !== "draft" && !(c.make && c.model && c.year && c.price !== null && c.miles !== null)) { s.value = was; toast("It needs a make, model, year, price and mileage first. Open it to add them.", true); return; }
    if (s.value === "sold") { const r = await askSold(c); if (!r) { s.value = was; return; } priv = { ...priv, sold_price: r.price }; }
    try { await data.save({ ...c, status: s.value }, priv); } catch (e) { s.value = was; throw e; }
    toast(`${title(c)} is now ${({ draft: "a draft, off the site", available: "for sale on the site", reserved: "reserved", sold: "sold" })[s.value]}.`); await stock(view);
  })));
};
