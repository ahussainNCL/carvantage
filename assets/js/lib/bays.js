// The forecourt: one painted bay per car.
import { html, raw } from "./html.js";
import { gbp, title, facts, drive } from "./format.js";
import { drawing } from "./art.js";
import { photoUrl } from "./store.js";

const label = c => c.status === "reserved" ? "Reserved" : c.status === "sold" ? "Sold" : gbp(c.price);
const line = c => c.photos.length > 1 ? `${c.photos.length} photos` : "";
const marks = c => c.marks.length ? `${c.marks.length} ${c.marks.length === 1 ? "mark" : "marks"} shown` : "";
export const bays = list => html`<ul class="bays${list.length < 4 ? " few" : ""}">${list.map(c => html`<li class="${c.status === "available" ? "" : "off"}"><a href="car.html?id=${c.slug}">
<span class="pic${c.photos.length ? " photo" : ""}">${c.photos.length ? html`<img src="${photoUrl(c.photos[0], true)}" alt="" loading="lazy" width="400" height="300">` : raw(drawing(c))}</span>
<span class="t"><b>${title(c)}</b><span class="pr">${label(c)}</span><small>${facts(c)}<br>${drive(c)}${line(c) || marks(c) ? raw("<br>") : ""}${[line(c), marks(c)].filter(Boolean).join(", ")}</small></span></a></li>`)}</ul>`;

export const chips = types => html`${["", ...types].map((t, i) => html`<span><input type="radio" name="type" id="type-${i}" value="${t}"${i ? "" : raw(" checked")}><label for="type-${i}">${t || "Any type"}</label></span>`)}`;
export const typesIn = cars => ["Small hatchback", "Hatchback", "Estate", "Saloon", "SUV", "People carrier", "Convertible", "Coupe", "Van"].filter(t => cars.some(c => c.body === t));
const NOUN = { "": "car", "Small hatchback": "small hatchback", Hatchback: "hatchback", Estate: "estate", Saloon: "saloon", SUV: "SUV", "People carrier": "people carrier", Convertible: "convertible", Coupe: "coupe", Van: "van" };
export const countLine = (n, type, budget) => `${n || "No"} ${NOUN[type] || "car"}${n === 1 ? "" : "s"}${budget ? " up to " + gbp(budget) : " for sale"}`;
export const range = (input, cars) => {
  const p = cars.map(c => c.price), lo = Math.floor(Math.min(...p) / 250) * 250, hi = Math.ceil(Math.max(...p) / 250) * 250;
  input.min = lo; input.max = Math.max(hi, lo + 250); input.value = input.max;
};
export const paintRange = r => { r.style.setProperty("--p", (r.value - r.min) / (r.max - r.min) * 100 + "%"); r.setAttribute("aria-valuetext", "Up to " + gbp(+r.value)); };
export const nothing = (d, waLink) => html`<div class="empty"><p>No cars up for sale today. New ones go on Instagram first, or tell us what you're after and we'll look out for it.</p><div class="acts"><a class="btn" href="${waLink(d.whatsapp, "Hi, I'm looking for a car. Here's what I'm after: ")}" target="_blank" rel="noopener">Tell us what you want</a><a class="btn o" href="https://instagram.com/${d.instagram}">Instagram</a></div></div>`;
export const failed = (d, waLink) => html`<div class="empty"><p>The cars couldn't be loaded. Refresh the page, or message us and we'll tell you what's in stock.</p><div class="acts"><a class="btn" href="${waLink(d.whatsapp, "Hi, what cars have you got at the moment?")}" target="_blank" rel="noopener">WhatsApp us</a></div></div>`;
