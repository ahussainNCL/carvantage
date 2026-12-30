// Add or edit one car.
import { data, EMPTY } from "./data.js";
import { html, raw, set, $, $$ } from "../lib/html.js";
import { gbp, num, title, int, slugify, monthYear, daysUntil } from "../lib/format.js";
import { drawing } from "../lib/art.js";
import { twoSizes } from "../lib/images.js";
import { photoUrl, getDetails } from "../lib/store.js";
import { ask, field, input, select, guard, toast, STATUS } from "./ui.js";
import { askSold, inFor } from "./stock.js";

const MAKES = "Audi,BMW,Citroen,Dacia,Fiat,Ford,Honda,Hyundai,Jaguar,Kia,Land Rover,Lexus,Mazda,Mercedes-Benz,Mini,Mitsubishi,Nissan,Peugeot,Renault,Seat,Skoda,Smart,Subaru,Suzuki,Toyota,Vauxhall,Volkswagen,Volvo".split(",");
const COMMON = ["Air con", "Climate control", "Bluetooth", "DAB radio", "Sat nav", "Apple CarPlay", "Cruise control", "Parking sensors", "Reversing camera", "Heated seats", "Heated windscreen", "Alloy wheels", "Tow bar", "Roof rails", "Panoramic roof", "Isofix", "Cambelt done"];
const blank = () => ({ id: crypto.randomUUID(), slug: "", status: "draft", make: "", model: "", variant: "", year: null, price: null, miles: null, fuel: "", gearbox: "", body: "", engine: "", doors: null, colour: "", owners: null, keys: null, mot: null, summary: "", features: [], history: [], marks: [], photos: [], sold_at: null, private: { ...EMPTY, costs: [] } });
const TEXT = ["make", "model", "variant", "fuel", "gearbox", "body", "engine", "colour", "summary"], NUM = ["year", "price", "miles", "doors", "owners", "keys"];

const advert = (c, d) => [`${c.year || ""} ${title(c)} ${c.variant}`.replace(/\s+/g, " ").trim(), c.price !== null ? gbp(c.price) : "", "", c.summary, c.summary && "",
  [c.miles !== null && `${num(c.miles)} miles`, c.gearbox, c.fuel, c.colour, c.owners !== null && `${c.owners} previous ${c.owners === 1 ? "owner" : "owners"}`, c.keys !== null && `${c.keys} ${c.keys === 1 ? "key" : "keys"}`, c.mot && `MOT until ${monthYear(c.mot)}`].filter(Boolean).join("\n"), "",
  c.features.length ? c.features.join(", ") : "", c.features.length ? "" : false,
  c.history.length ? "History:\n" + c.history.map(h => `${h.date}: ${h.text}`).join("\n") : "", c.history.length ? "" : false,
  c.marks.length ? "What's wrong with it:\n" + c.marks.map(m => "- " + m.text).join("\n") : "", c.marks.length ? "" : false,
  "No admin fees. Part exchange welcome. Viewings in Altrincham.", `Call or WhatsApp ${d.phone}`, c.status !== "draft" && c.slug ? `https://carvantage.uk/car.html?id=${c.slug}` : ""].filter(x => x !== false && x !== undefined).join("\n").replace(/\n{3,}/g, "\n\n").trim();

/* Tap the photo (or the drawing) where the mark is, and the brackets land there. */
const place = (c, m) => new Promise(ok => {
  let photo = c.photos.length ? c.photos.find(p => p.path === m.photo) || c.photos[0] : null, x = m.photo === (photo?.path ?? null) ? m.x : null, y = x === null ? null : m.y;
  const d = document.createElement("dialog"); d.className = "place dark";
  set(d, html`<div class="ph1"><h2>${m.text || "Where is it?"}</h2><p>Tap the spot on the ${photo ? "photo" : "drawing"}.</p></div><div class="canvas"></div><div class="strip"></div><div class="acts"><button class="btn w" data-ok disabled>Use this spot</button>${m.x !== null && m.x !== undefined ? html`<button class="btn o" data-none>Remove the spot</button>` : ""}<button class="btn o" data-no>Cancel</button></div>`);
  document.body.append(d);
  const cv = $(".canvas", d), draw = () => {
    set(cv, html`<div class="pad" tabindex="0" role="application" aria-label="Tap where the mark is, or use the arrow keys" style="${photo ? `--r:${(photo.w / photo.h).toFixed(4)}` : "--r:2.6038"}">${photo ? html`<img src="${photoUrl(photo)}" alt="" draggable="false">` : raw(drawing(c))}<i class="spot vf"${x === null ? raw(" hidden") : ""}></i></div>`);
    const pad = $(".pad", cv), spot = $(".spot", cv), put = () => { spot.hidden = false; spot.style.cssText = `--x:${x}%;--y:${y}%`; $("[data-ok]", d).disabled = false; };
    if (x !== null) put();
    pad.addEventListener("click", e => { const r = pad.getBoundingClientRect(), k = (a, b, s) => Math.max(0, Math.min(100, +((a - b) / s * 100).toFixed(1))); x = k(e.clientX, r.left, r.width); y = k(e.clientY, r.top, r.height); put(); });
    pad.addEventListener("keydown", e => { const s = { ArrowLeft: [-2, 0], ArrowRight: [2, 0], ArrowUp: [0, -2], ArrowDown: [0, 2] }[e.key]; if (!s) return; e.preventDefault(); x = Math.max(0, Math.min(100, (x ?? 50) + s[0])); y = Math.max(0, Math.min(100, (y ?? 50) + s[1])); put(); });
    $$(".strip button", d).forEach((b, i) => b.setAttribute("aria-current", c.photos[i] === photo));
  };
  if (c.photos.length > 1) { set($(".strip", d), html`${c.photos.map((p, i) => html`<button type="button" aria-label="Photo ${i + 1}"><img src="${photoUrl(p, true)}" alt=""></button>`)}`); $$(".strip button", d).forEach((b, i) => b.addEventListener("click", () => { photo = c.photos[i]; x = y = null; $("[data-ok]", d).disabled = true; draw(); })); }
  draw(); d.showModal(); let out = null;
  const end = r => { out = r; d.close(); };
  $("[data-ok]", d).addEventListener("click", () => end({ photo: photo?.path || null, x, y })); $("[data-none]", d)?.addEventListener("click", () => end({ photo: null, x: null, y: null })); $("[data-no]", d).addEventListener("click", () => end(null));
  d.addEventListener("close", () => { d.remove(); ok(out); });
});

export const editor = async (view, id, { dirty, go, onLeave }) => {
  const cars = await data.cars(), found = id && cars.find(c => c.id === id);
  if (id && !found) { set(view, html`<div class="blank"><h2>That car isn't here</h2><p>It may have been deleted.</p><a class="btn" href="#cars">Back to your cars</a></div>`); return; }
  const c = found || blank(), p = c.private, gone = [], fresh = []; let uploading = 0;
  onLeave(() => data.dropPhotos(fresh).catch(() => {})); // photos added but never saved
  const v = i => $("#" + i, view).value.trim();

  set(view, html`<div class="head"><div><a class="backl" href="#cars">Back to cars</a><h1 id="h">${found ? title(c) : "Add a car"}</h1></div></div>
<form id="ed" novalidate>
<section class="box"><h2>Photos</h2><p class="hint">The first one is the main photo. They're shrunk for the web, and the location your phone hides in them is removed.</p>
<div class="shots" id="shots"></div><label class="drop"><b>Add photos</b><span class="hint">Pick as many as you like.</span><input type="file" id="files" accept="image/*" multiple></label></section>

<section class="box"><h2>The car</h2><div class="fields three">
${field("make", "Make", input("make", c.make, { list: "makes", max: 40 }))}${field("model", "Model", input("model", c.model, { max: 60 }))}${field("variant", "Version", input("variant", c.variant, { ph: "1.25 Zetec", max: 80 }))}
${field("year", "Year", input("year", c.year, { mode: "numeric", max: 4 }))}${field("price", "Price", input("price", c.price !== null ? num(c.price) : "", { mode: "numeric", ph: "£" }))}${field("miles", "Mileage", input("miles", c.miles !== null ? num(c.miles) : "", { mode: "numeric" }))}
${field("fuel", "Fuel", select("fuel", c.fuel, ["Petrol", "Diesel", "Hybrid", "Plug-in hybrid", "Electric"], "Choose"))}${field("gearbox", "Gearbox", select("gearbox", c.gearbox, ["Manual", "Automatic"], "Choose"))}${field("body", "Type", select("body", c.body, ["Small hatchback", "Hatchback", "Estate", "Saloon", "SUV", "People carrier", "Convertible", "Coupe", "Van"], "Choose"))}
${field("colour", "Colour", input("colour", c.colour, { max: 40 }))}${field("mot", "MOT runs out", input("mot", c.mot, { type: "date" }))}${field("engine", "Engine", input("engine", c.engine, { ph: "1.25 petrol, 82 PS", max: 60 }))}
${field("owners", "Previous owners", input("owners", c.owners, { mode: "numeric", max: 2 }))}${field("keys", "Keys", input("keys", c.keys, { mode: "numeric", max: 1 }))}${field("doors", "Doors", input("doors", c.doors, { mode: "numeric", max: 1 }))}</div>
<datalist id="makes">${MAKES.map(m => html`<option value="${m}"></option>`)}</datalist>
<div style="margin-top:20px">${field("summary", "Describe it", html`<textarea class="f" id="summary" maxlength="2000" placeholder="Two or three sentences, the way you'd say it on the phone.">${c.summary}</textarea>`)}</div></section>

<section class="box"><h2>Marks and faults</h2><p class="hint">Write each one down, then show where it is. The brackets land on that spot when a buyer taps it.</p><div id="marks"></div><button class="btn o sm" type="button" id="addMark">Add a mark</button></section>
<section class="box"><h2>Service and MOT history</h2><div id="hist"></div><button class="btn o sm" type="button" id="addHist">Add an entry</button></section>
<section class="box"><h2>What it comes with</h2><div class="toggles" id="feats"></div><div class="addrow"><label class="sr" for="feat">Something else</label><input class="f" id="feat" placeholder="Something else" maxlength="60" autocomplete="off"><button class="btn o sm" type="button" id="addFeat">Add</button></div></section>

<section class="box private"><h2>Just for you</h2><p class="hint">None of this is on the site.</p><div class="fields three">
${field("reg", "Registration", input("reg", p.reg, { max: 8 }))}${field("bought_price", "Bought for", input("bought_price", p.bought_price !== null ? num(p.bought_price) : "", { mode: "numeric", ph: "£" }))}${field("bought_on", "Bought on", input("bought_on", p.bought_on, { type: "date" }))}${c.status === "sold" ? field("sold_price", "Sold for", input("sold_price", p.sold_price !== null ? num(p.sold_price) : "", { mode: "numeric", ph: "£" })) : ""}</div>
<h3>What you've spent on it</h3><div id="costs"></div><button class="btn o sm" type="button" id="addCost">Add a cost</button><p class="total" id="total"></p>
<div style="margin-top:20px">${field("notes", "Notes", html`<textarea class="f" id="notes">${p.notes}</textarea>`)}</div></section>
${found ? html`<div class="acts ends"><button class="btn o sm" type="button" id="ad">Copy as an advert</button>${c.status !== "draft" ? html`<a class="btn o sm" href="car.html?id=${c.slug}" target="_blank">See it on the site</a>` : ""}<button class="link red" type="button" id="del">Delete this car</button></div>` : ""}
<div class="bar">${c.status === "draft" ? html`<button class="btn" type="button" id="up">Put up for sale</button><button class="btn o" type="submit">Save draft</button>` : html`<label class="sr" for="status">Status</label>${select("status", c.status, STATUS)}<button class="btn" type="submit">Save</button>`}</div></form>`);

  /* photos */
  const shots = () => {
    set($("#shots"), html`${c.photos.map((f, i) => html`<figure><img src="${photoUrl(f, true)}" alt="Photo ${i + 1}">${i ? "" : html`<figcaption>Main</figcaption>`}<div>${i ? html`<button type="button" data-a="first" data-i="${i}" aria-label="Make photo ${i + 1} the main one">Main</button><button type="button" data-a="left" data-i="${i}" aria-label="Move photo ${i + 1} earlier"><i class="l"></i></button>` : ""}${i < c.photos.length - 1 ? html`<button type="button" data-a="right" data-i="${i}" aria-label="Move photo ${i + 1} later"><i class="r"></i></button>` : ""}<button type="button" data-a="rm" data-i="${i}" aria-label="Remove photo ${i + 1}"><i class="x"></i></button></div></figure>`)}${uploading ? html`<figure class="load"><span>Adding ${uploading}</span></figure>` : ""}`);
  };
  $("#shots").addEventListener("click", e => {
    const b = e.target.closest("button"); if (!b) return; const i = +b.dataset.i, [f] = c.photos.splice(i, 1);
    if (b.dataset.a === "rm") { gone.push(f); c.marks.forEach(m => { if (m.photo === f.path) Object.assign(m, { photo: null, x: null, y: null }); }); }
    else c.photos.splice(b.dataset.a === "first" ? 0 : b.dataset.a === "left" ? i - 1 : i + 1, 0, f);
    dirty(true); shots(); marks(); // the labels name photos by number
  });
  $("#files").addEventListener("change", async e => {
    const list = [...e.target.files]; e.target.value = ""; if (!list.length) return;
    // The drawing goes once there are photos, so spots marked on it no longer mean anything.
    if (!c.photos.length) c.marks.forEach(m => Object.assign(m, { photo: null, x: null, y: null }));
    uploading += list.length; dirty(true); shots(); const failed = [];
    for (const f of list) { try { const up = await data.upload(c.id, await twoSizes(f)); fresh.push(up); c.photos.push(up); } catch (x) { failed.push(x.message); } uploading--; shots(); }
    marks(); if (failed.length) toast(failed.length === 1 ? failed[0] : `${failed.length} photos didn't upload. ${failed[0]}`, true);
  });

  /* repeating rows */
  const rows = (box, list, make, draw) => { set(box, html`${list.map(make)}`); $$("[data-k]", box).forEach(i => i.addEventListener("input", () => { list[+i.closest(".r").dataset.i][i.dataset.k] = i.dataset.k === "amount" ? int(i.value) || 0 : i.value; if (draw) draw(); })); $$(".rm", box).forEach(b => b.addEventListener("click", () => { list.splice(+b.closest(".r").dataset.i, 1); dirty(true); ({ marks, hist, costs })[box.id](); })); };
  const rm = what => html`<button class="rm" type="button" aria-label="Remove this ${what}"><i class="x"></i></button>`;
  const where = m => m.x === null || m.x === undefined ? "Show where" : m.photo ? `On photo ${c.photos.findIndex(f => f.path === m.photo) + 1}` : "On the drawing";
  const marks = () => {
    rows($("#marks"), c.marks, (m, i) => html`<div class="r" data-i="${i}"><input class="f grow" data-k="text" value="${m.text}" aria-label="Mark ${i + 1}" placeholder="Scuff on the rear bumper" maxlength="200" autocomplete="off"><button class="btn o sm spotb${m.x === null || m.x === undefined ? "" : " has"}" type="button">${where(m)}</button>${rm("mark")}</div>`);
    $$("#marks .spotb").forEach((b, i) => b.addEventListener("click", async () => { readForm(); const r = await place(c, c.marks[i]); if (r) { Object.assign(c.marks[i], r); dirty(true); marks(); } }));
  };
  const hist = () => rows($("#hist"), c.history, (h, i) => html`<div class="r" data-i="${i}"><input class="f when" data-k="date" value="${h.date}" aria-label="When" placeholder="Sep 2026" maxlength="20" autocomplete="off"><input class="f grow" data-k="text" value="${h.text}" aria-label="What happened" placeholder="Service at 55,100 miles" maxlength="200" autocomplete="off">${rm("entry")}</div>`);
  const costs = () => { rows($("#costs"), p.costs, (k, i) => html`<div class="r" data-i="${i}"><input class="f grow" data-k="what" value="${k.what}" aria-label="What for" placeholder="MOT" maxlength="80" autocomplete="off"><input class="f amt" data-k="amount" value="${k.amount || ""}" aria-label="How much" inputmode="numeric" placeholder="£" autocomplete="off">${rm("cost")}</div>`, total); total(); };
  const total = () => {
    const now = { ...p, bought_price: int(v("bought_price")) }, cost = inFor(now), price = int(v(c.status === "sold" ? "sold_price" : "price"));
    $("#total").textContent = cost === null ? "" : `You're in for ${gbp(cost)}.` + (price !== null && price !== undefined ? c.status === "sold" ? ` It sold for ${gbp(price)}, so you made ${gbp(price - cost)}.` : ` At ${gbp(price)} you'd make ${gbp(price - cost)}.` : "");
  };
  const feats = () => { set($("#feats"), html`${[...new Set([...COMMON, ...c.features])].map(f => html`<button type="button" aria-pressed="${c.features.includes(f)}">${f}</button>`)}`); $$("#feats button").forEach(b => b.addEventListener("click", () => { const f = b.textContent, i = c.features.indexOf(f); if (i < 0) c.features.push(f); else c.features.splice(i, 1); b.setAttribute("aria-pressed", i < 0); dirty(true); })); };
  const add = (btn, list, item, draw, box) => $(btn).addEventListener("click", () => { list.push(item()); dirty(true); draw(); $$(box + " .r").at(-1).querySelector("input").focus(); });
  add("#addMark", c.marks, () => ({ text: "", photo: null, x: null, y: null }), marks, "#marks"); add("#addHist", c.history, () => ({ date: "", text: "" }), hist, "#hist"); add("#addCost", p.costs, () => ({ what: "", amount: 0 }), costs, "#costs");
  const addFeat = () => { const f = v("feat"); if (f && !c.features.includes(f)) c.features.push(f); $("#feat").value = ""; dirty(true); feats(); };
  $("#addFeat").addEventListener("click", addFeat); $("#feat").addEventListener("keydown", e => { if (e.key === "Enter") { e.preventDefault(); addFeat(); } });

  const readForm = () => {
    TEXT.forEach(k => { c[k] = v(k); }); NUM.forEach(k => { c[k] = int(v(k)); }); c.mot = v("mot") || null;
    Object.assign(p, { reg: v("reg").toUpperCase(), bought_price: int(v("bought_price")), bought_on: v("bought_on") || null, notes: v("notes") });
    if ($("#sold_price")) p.sold_price = int(v("sold_price"));
  };
  const missing = () => [["make", c.make], ["model", c.model], ["year", c.year], ["price", c.price !== null], ["miles", c.miles !== null]].filter(x => !x[1]).map(x => x[0]);

  const save = async status => {
    if (uploading) throw new Error("Your photos are still uploading. Give them a moment.");
    readForm();
    if (c.year !== null && (c.year < 1900 || c.year > new Date().getFullYear() + 1)) { $("#year").focus(); throw new Error("Check the year."); }
    const lack = missing();
    if (status !== "draft" && lack.length) { $("#" + lack[0]).focus(); throw new Error(`Before it goes on the site it needs a ${lack.map(x => x === "miles" ? "mileage" : x).join(", ").replace(/, ([^,]*)$/, " and $1")}.`); }
    if (status !== "draft" && c.status === "draft") {
      const soft = [!c.photos.length && "There are no photos, so it shows a drawing instead.", !c.mot && "There's no MOT date.", c.mot && daysUntil(c.mot) < 183 && "The MOT has under six months left. Your site promises a fresh one before collection.", !c.marks.length && "No marks are listed, so the page says there are none to report.", !c.summary && "There's no description."].filter(Boolean);
      if (soft.length && !await ask({ title: "Put it up like this?", body: html`<ul class="soft">${soft.map(s => html`<li>${s}</li>`)}</ul>`, yes: "Put it up", no: "Go back" })) return false;
    }
    if (status === "sold" && c.status !== "sold") { const r = await askSold(c); if (!r) return false; p.sold_price = r.price; }
    c.marks = c.marks.filter(m => m.text.trim()); c.history = c.history.filter(h => h.text.trim()); p.costs = p.costs.filter(k => k.what.trim() || k.amount);
    // The web address can change while it's a draft. Once it has been public, links to it must keep working.
    if (!c.published_at) { const root = slugify([title(c), c.year].filter(Boolean).join(" ")) || "car"; let s = root, n = 2; while (cars.some(x => x.slug === s && x.id !== c.id)) s = `${root}-${n++}`; c.slug = s; }
    const was = c.status; c.status = status;
    try { await data.save(c, p); } catch (e) { c.status = was; throw e; }
    data.dropPhotos(gone.splice(0)).catch(() => {}); fresh.length = 0; dirty(false);
    toast(status === "draft" ? "Draft saved." : was === "draft" ? `${title(c)} is on the site.` : "Saved. The site shows it now.");
    if (!found) go("#car-" + c.id); else await editor(view, c.id, { dirty, go, onLeave });
    return true;
  };
  $("#ed").addEventListener("input", e => { if (e.target.type !== "file") dirty(true); if (["bought_price", "price", "sold_price"].includes(e.target.id)) total(); });
  $("#ed").addEventListener("submit", guard(async e => { e.preventDefault(); const b = e.submitter; if (b) b.disabled = true; try { await save($("#status")?.value || "draft"); } finally { if (b) b.disabled = false; } }));
  $("#up")?.addEventListener("click", guard(async e => { const b = e.currentTarget; b.disabled = true; try { await save("available"); } finally { b.disabled = false; } }));
  $("#ad")?.addEventListener("click", guard(async () => {
    readForm(); const text = advert(c, await getDetails());
    try { await navigator.clipboard.writeText(text); toast("Advert copied. Paste it into Autotrader or Facebook."); }
    catch { await ask({ title: "Copy this advert", yes: "Done", no: "Close", body: html`<textarea class="f" rows="12" readonly>${text}</textarea>`, ready: d => $("textarea", d).select() }); }
  }));
  $("#del")?.addEventListener("click", guard(async () => {
    if (!await ask({ title: `Delete the ${title(c)}?`, body: html`<p>The car, its photos and what you spent on it all go for good. If you've sold it, mark it as sold instead so your profit still adds up.</p>`, yes: "Delete it", no: "Keep it", danger: true })) return;
    await data.remove({ ...c, photos: [...c.photos, ...gone] }); dirty(false); toast("Car deleted."); go("#cars");
  }));
  shots(); marks(); hist(); costs(); feats();
};
