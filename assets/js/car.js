import { chrome } from "./lib/chrome.js";
import { store, defaults, photoUrl, mode } from "./lib/store.js";
import { html, raw, set, $, $$ } from "./lib/html.js";
import { gbp, num, title, monthYear, daysUntil } from "./lib/format.js";
import { drawing } from "./lib/art.js";
import { bays } from "./lib/bays.js";
import { check, send, nameRule, contactRule } from "./lib/enquiry.js";

const box = $("#car"), slug = new URLSearchParams(location.search).get("id") || location.hash.slice(1);
const details = chrome();
const message = (h, p) => { box.classList.remove("wait"); set(box, html`<div class="in page"><div class="lost"><h1>${h}</h1><p class="lead" style="margin:0">${p}</p><a class="btn" href="cars.html">See the cars</a></div></div>`); };

const stage = c => c.photos.length ? html`<div class="photos"><div class="rail" id="rail" tabindex="0" role="region" aria-label="Photos">${c.photos.map((p, i) => html`<div class="slide"><button class="ph" type="button" style="--r:${(p.w / p.h || 1.333).toFixed(4)}" aria-label="Photo ${i + 1} of ${c.photos.length}, open full size"><img src="${photoUrl(p)}" alt="${i ? "" : `${title(c)} in ${c.colour || "photo"}`}"${i > 1 ? raw(' loading="lazy"') : ""}>${c.marks.map((m, j) => m.photo === p.path && m.x !== null ? html`<i class="spot vf" data-m="${j}" style="--x:${m.x}%;--y:${m.y}%"></i>` : "")}</button></div>`)}</div>
${c.photos.length > 1 ? html`<div class="arrows"><button type="button" aria-label="Previous photo"><i></i></button><button type="button" aria-label="Next photo"><i></i></button></div>` : ""}</div>
${c.photos.length > 1 ? html`<div class="thumbs">${c.photos.map((p, i) => html`<button type="button" aria-label="Photo ${i + 1}" aria-current="${!i}"><img src="${photoUrl(p, true)}" alt="" loading="lazy"></button>`)}</div>` : raw('<div style="height:16px;background:#fff"></div>')}`
  : html`<div class="in"><div class="rig">${raw(drawing(c))}<i class="spot vf" id="one" hidden></i></div></div>`;

const placed = (c, m) => m.x !== null && m.x !== undefined && (c.photos.length ? c.photos.some(p => p.path === m.photo) : !m.photo);

const show = c => {
  const name = `${c.year} ${title(c)}`, price = c.status === "sold" ? "Sold" : gbp(c.price), any = c.marks.some(m => placed(c, m));
  document.title = `${name}, ${price} | Carvantage`;
  const mot = c.mot && daysUntil(c.mot) >= 0 && monthYear(c.mot), facts = [["Mileage", num(c.miles)], mot ? ["MOT until", mot] : ["MOT", c.status !== "sold" && "New one before you collect"], ["Fuel", c.fuel], ["Gearbox", c.gearbox], ["Engine", c.engine], ["Type", c.body], ["Colour", c.colour], ["Doors", c.doors], ["Previous owners", c.owners], ["Keys", c.keys], ["Admin fees", "£0"]].filter(f => f[1] || f[1] === 0);
  const key = [num(c.miles) + " miles", c.gearbox, c.fuel, mot && `MOT to ${mot}`].filter(Boolean);
  const ask = `Hi, I'm interested in the ${name} at ${gbp(c.price)}.`;
  box.classList.remove("wait");
  set(box, html`<div class="shot${c.photos.length ? "" : " drawn"}"><div class="in"><a class="back" href="cars.html">Back to all cars</a></div>${stage(c)}</div>
<div class="in info"><div>
<div class="top2"><div><h1>${title(c)}</h1><p class="tr">${[c.year, c.variant].filter(Boolean).join(", ")}</p></div><p class="cash">${price}</p></div>
<ul class="keyf">${key.map(k => html`<li>${k}</li>`)}</ul>
<p class="sum">${c.status === "reserved" ? "Reserved for someone at the moment. " : c.status === "sold" ? "This one has gone to its new owner. " : ""}${c.summary}</p>
<h2>${c.marks.length ? "Marks on this car" : "No marks to report"}</h2>${c.marks.length ? any ? html`<p class="hint">Tap one to see where it is.</p>` : "" : html`<p>We looked for scuffs, dents and faults and didn't find any worth listing. Come and check for yourself.</p>`}
<ul class="marks">${c.marks.map((m, i) => html`<li>${placed(c, m) ? html`<button type="button" aria-pressed="false" data-m="${i}"><i class="vf"></i>${m.text}</button>` : html`<p>${m.text}</p>`}</li>`)}</ul>
<h2>The details</h2><dl class="facts">${facts.map(f => html`<div><dt>${f[0]}</dt><dd>${f[1]}</dd></div>`)}</dl>
${c.history.length ? html`<h2>Service and MOT history</h2><ul class="hist">${c.history.map(h => html`<li><span>${h.date}</span><div>${h.text}</div></li>`)}</ul>` : ""}
${c.features.length ? html`<h2>What it comes with</h2><ul class="feats">${c.features.map(f => html`<li>${f}</li>`)}</ul>` : ""}
</div><div class="side">
<div class="card" id="ask">${c.status === "sold" ? html`<h2>Want one like it?</h2><p>Tell us what you're after and we'll look out for it.</p><a class="btn" style="margin-top:16px" data-wa="Hi, I missed the ${name}. Let me know if you get another like it." href="#">Tell us on WhatsApp</a>`
  : html`<h2>Ask about this car</h2>${mode === "off" ? "" : html`<form id="form" novalidate class="fields">
<div><label class="l" for="name">Your name</label><input type="text" class="f" id="name" maxlength="80" autocomplete="name"><p class="bad" id="name-e" hidden></p></div>
<div><label class="l" for="contact">Phone or email</label><input type="text" class="f" id="contact" maxlength="120" autocomplete="tel"><p class="bad" id="contact-e" hidden></p></div>
<div><label class="l" for="when">When could you come?</label><input type="text" class="f" id="when" maxlength="120" placeholder="Saturday morning" autocomplete="off"></div>
<div><label class="l" for="msg">Your message</label><textarea class="f" id="msg" maxlength="2000">${c.status === "reserved" ? "If it comes free, could you let me know?" : "Is it still available?"}</textarea></div>
<div class="pot" aria-hidden="true"><label for="extra-line">Leave this empty</label><input type="text" id="extra-line" tabindex="-1" autocomplete="off"></div>
<p class="bad" id="err" role="alert" hidden></p><button class="btn" type="submit">Send message</button></form>`}
<div class="acts pair"><a class="btn o" data-wa="${ask} Is it still available?" href="#">WhatsApp</a><a class="btn o" data-tel-btn href="#">Call</a></div>
<p class="hint" style="margin-top:14px">Got a car to swap? <a class="under-link" href="sell.html?px=${c.slug}">Part exchange it</a>. <a href="privacy.html">How we look after your details</a>.</p>`}</div></div></div>
<section class="also band" id="also" hidden><div class="in"><h2>Also for sale</h2><div class="walk" id="alsoBays"></div></div></section>
${c.status === "sold" ? "" : html`<div class="buybar"><b>${price}</b><a class="btn" href="#ask">Ask about it</a></div>`}`);

  store.cars().then(all => {
    const near = all.filter(x => x.id !== c.id && x.status === "available").sort((x, y) => Math.abs(x.price - c.price) - Math.abs(y.price - c.price)).slice(0, 3);
    if (near.length) { set($("#alsoBays"), bays(near)); $("#also").hidden = false; }
  }).catch(() => {});

  /* photos */
  const rail = $("#rail"), thumbs = $$(".thumbs button");
  let now = 0;
  const go = i => { now = Math.max(0, Math.min(c.photos.length - 1, i)); rail.scrollTo({ left: now * rail.clientWidth, behavior: "smooth" }); };
  if (rail) {
    thumbs.forEach((b, i) => b.addEventListener("click", () => go(i)));
    $$(".arrows button").forEach((b, i) => b.addEventListener("click", () => go(now + (i ? 1 : -1))));
    rail.addEventListener("keydown", e => { if (e.key === "ArrowRight" || e.key === "ArrowLeft") { e.preventDefault(); go(now + (e.key === "ArrowRight" ? 1 : -1)); } });
    rail.addEventListener("scroll", () => { const i = Math.round(rail.scrollLeft / rail.clientWidth); if (i !== now || !thumbs[i]?.matches("[aria-current=true]")) { now = i; thumbs.forEach((t, j) => t.setAttribute("aria-current", j === i)); const t = thumbs[i], p = t?.parentElement; if (t) p.scrollTo({ left: t.offsetLeft - p.clientWidth / 2 + 46, behavior: "smooth" }); } }, { passive: true });
    $$(".ph").forEach((b, i) => b.addEventListener("click", () => {
      const d = document.createElement("dialog"); d.className = "zoom dark"; d.setAttribute("aria-label", "Photo, full size");
      set(d, html`<div><img src="${photoUrl(c.photos[i])}" alt=""></div><button class="btn w" type="button">Close</button>`);
      document.body.append(d); d.showModal(); $("button", d).addEventListener("click", () => d.close()); d.addEventListener("close", () => { d.remove(); b.focus({ preventScroll: true }); });
      const s = $("div", d); s.scrollLeft = (s.scrollWidth - s.clientWidth) / 2;
    }));
  }

  /* marks: the brackets move to the one that was tapped */
  const one = $("#one"), marks = $$(".marks button");
  const point = (b, quiet) => {
    const i = +b.dataset.m, m = c.marks[i];
    marks.forEach(x => x.setAttribute("aria-pressed", x === b));
    if (one) { one.hidden = false; one.style.cssText = `--x:${m.x}%;--y:${m.y}%`; }
    else { $$(".ph .spot").forEach(s => s.classList.toggle("on", +s.dataset.m === i)); go(c.photos.findIndex(p => p.path === m.photo)); }
    if (!quiet && $(".shot").getBoundingClientRect().bottom < 200) $(".shot").scrollIntoView({ behavior: "smooth", block: "start" });
  };
  marks.forEach(b => b.addEventListener("click", () => point(b)));
  if (one && marks[0]) point(marks[0], true);

  /* message */
  $("#form")?.addEventListener("submit", async e => {
    e.preventDefault(); if (!check([nameRule, contactRule])) return;
    const v = i => $("#" + i).value.trim(), d = await details, when = v("when");
    send({ button: $("#form button"), error: $("#err"), done: $("#ask"), whatsapp: d.whatsapp, text: `${ask} ${v("msg")}${when ? ` When I could come: ${when}.` : ""}\n${v("name")}`,
      body: { kind: "car", car_id: c.id, name: v("name"), contact: v("contact"), message: v("msg"), details: when ? { when } : {} } });
  });

  /* for search engines */
  $("meta[name=description]").content = `${name}${c.variant ? " " + c.variant : ""}, ${key.join(", ")}. ${c.status === "sold" ? "Sold" : price + ", no admin fees"}. Used cars in Altrincham from Carvantage.`;
  const ld = document.createElement("script"); ld.type = "application/ld+json";
  ld.textContent = JSON.stringify({ "@context": "https://schema.org", "@type": "Car", name, brand: c.make, model: c.model, vehicleModelDate: String(c.year), color: c.colour || undefined, fuelType: c.fuel || undefined, vehicleTransmission: c.gearbox || undefined, bodyType: c.body || undefined, mileageFromOdometer: { "@type": "QuantitativeValue", value: c.miles, unitCode: "SMI" }, image: c.photos.slice(0, 6).map(p => photoUrl(p)).filter(u => u.startsWith("http")), offers: { "@type": "Offer", price: c.price, priceCurrency: "GBP", itemCondition: "https://schema.org/UsedCondition", availability: "https://schema.org/" + ({ available: "InStock", reserved: "LimitedAvailability", sold: "SoldOut" })[c.status], url: "https://carvantage.uk/car.html?id=" + c.slug } });
  document.head.append(ld);
  const link = document.createElement("link"); link.rel = "canonical"; link.href = "https://carvantage.uk/car.html?id=" + c.slug; $("link[rel=canonical]")?.remove(); document.head.append(link);
};

(async () => {
  try {
    const c = slug && await store.car(slug);
    if (!c) return message("That car isn't here any more", "It has probably sold. Everything we have now is on the cars page.");
    show(c); (await import("./lib/chrome.js")).fill(await details);
  } catch { message("This car couldn't be loaded", "Refresh the page to try again, or message us on WhatsApp on " + defaults.phone + "."); }
})();
