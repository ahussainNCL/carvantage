import { chrome } from "./lib/chrome.js";
import { store, mode } from "./lib/store.js";
import { html, set, $, $$ } from "./lib/html.js";
import { gbp, title, int, waLink } from "./lib/format.js";
import { shrink } from "./lib/images.js";
import { check, send, nameRule, contactRule } from "./lib/enquiry.js";

const details = chrome(), q = new URLSearchParams(location.search), form = $("#sf"), KEY = "cv-sell";
const TEXT = ["reg", "mm", "year", "miles", "mot", "faults", "price", "name", "contact", "postcode"], RADIO = ["cond", "hist", "way"];
const v = id => $("#" + id).value.trim(), picked = n => $(`[name=${n}]:checked`).value;

/* Answers stay in this tab, so a stray swipe back doesn't lose them. */
const keep = () => { try { sessionStorage.setItem(KEY, JSON.stringify({ t: TEXT.map(v), r: RADIO.map(picked), want: $("#want").value })); } catch { /* fine */ } };
let saved = {}; try { saved = JSON.parse(sessionStorage.getItem(KEY)) || {}; } catch { /* fine */ }
saved.t?.forEach((x, i) => { $("#" + TEXT[i]).value = x; });
saved.r?.forEach((x, i) => { const r = $$(`[name=${RADIO[i]}]`).find(e => e.value === x); if (r) r.checked = true; });
if (q.get("reg")) $("#reg").value = q.get("reg").toUpperCase().slice(0, 8);
if (q.has("px")) $("#way-px").checked = true;

const way = () => { const px = picked("way") === "px"; $("#wantRow").hidden = !px; $("#h1").textContent = px ? "Part exchange your car" : "Get an offer for your car"; };
way(); form.addEventListener("input", () => { way(); keep(); });
let cars = [];
store.cars().then(list => {
  cars = list.filter(c => c.status === "available");
  set($("#want"), html`<option value="">I haven't decided</option>${cars.map(c => html`<option value="${c.slug}">${title(c)}, ${gbp(c.price)}</option>`)}`);
  $("#want").value = q.get("px") || saved.want || ""; if ($("#want").selectedIndex < 0) $("#want").value = "";
}).catch(() => {});

/* photos */
const MAX = 8, err = $("#photos-e"); let files = [], getting = Promise.resolve();
const thumbs = () => {
  set($("#picks"), html`${files.map((f, i) => html`<figure><img src="${f.url}" alt="Photo ${i + 1}"><button type="button" aria-label="Remove photo ${i + 1}"><i></i></button></figure>`)}`);
  $$("#picks button").forEach((b, i) => b.addEventListener("click", () => { URL.revokeObjectURL(files[i].url); files.splice(i, 1); thumbs(); }));
};
$("#photos").addEventListener("change", e => {
  const list = [...e.target.files]; e.target.value = ""; getting = getting.then(() => take(list));
});
const take = async list => {
  err.hidden = true; const room = MAX - files.length;
  if (list.length > room) { err.textContent = `Only ${MAX} photos fit, so some were left out.`; err.hidden = false; }
  for (const f of list.slice(0, room)) {
    try { const { blob } = await shrink(f, 1400, .78); files.push({ blob, url: URL.createObjectURL(blob) }); thumbs(); }
    catch (x) { err.textContent = x.message; err.hidden = false; }
  }
};

form.addEventListener("submit", async e => {
  e.preventDefault();
  if (!check([["reg", x => x.replace(/\s/g, "").length > 1, "Add the registration so we know which car it is."], ["mm", x => x, "Add the make and model."], ["miles", x => int(x) !== null, "Add the mileage. Roughly is fine."], nameRule, contactRule])) return;
  await getting; // photos still being shrunk would otherwise be left behind
  const d = await details, px = picked("way") === "px", want = cars.find(c => c.slug === $("#want").value), reg = v("reg").toUpperCase(), price = int(v("price"));
  const info = { reg, car: v("mm"), year: v("year"), miles: int(v("miles")).toLocaleString("en-GB"), mot: v("mot"), condition: picked("cond"), history: picked("hist"), price: price ? gbp(price) : "", postcode: v("postcode").toUpperCase() };
  const text = [`Hi, I'd like an offer for my ${info.car}, ${reg}.`, px ? `I want to part exchange it${want ? ` for the ${title(want)} at ${gbp(want.price)}` : ""}.` : "", `Mileage: ${info.miles}`, info.mot && `MOT: ${info.mot}`, `Condition: ${info.condition}`, info.history, v("faults") && `Faults: ${v("faults")}`, info.price && `Hoping for: ${info.price}`, v("name")].filter(Boolean).join("\n");
  if (mode === "off") { location.href = waLink(d.whatsapp, text); return; }
  const ok = await send({ button: $("button[type=submit]", form), error: $("#form-e"), done: form, whatsapp: d.whatsapp, text,
    body: { kind: px ? "px" : "sell", car_id: px && want ? want.id : null, name: v("name"), contact: v("contact"), message: v("faults"), details: Object.fromEntries(Object.entries(info).filter(x => x[1])), files: files.map(f => f.blob) } });
  if (ok) try { sessionStorage.removeItem(KEY); } catch { /* fine */ }
});
if (mode === "off") { $("#photos").closest("label").parentElement.hidden = true; $("button[type=submit]", form).textContent = "Send on WhatsApp"; }
