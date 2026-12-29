import { chrome } from "./lib/chrome.js";
import { store, defaults } from "./lib/store.js";
import { html, set, $, $$ } from "./lib/html.js";
import { waLink } from "./lib/format.js";
import { car, mud, spotOn } from "./lib/art.js";
import { bays, chips, typesIn, countLine, range, paintRange, nothing, failed } from "./lib/bays.js";

/* ---- Inspected, Prepped, Ready ---- */
const at = n => { const p = spotOn("hatch", n); return `--x:${p.x}%;--y:${p.y}%;--w:${p.w}%`; };
$("#rig").innerHTML = '<i class="beam"></i>' + car("hatch", "#f6f8fd") + mud() + ["hl", "fw", "rb"].map(p => `<i class="spot vf" style="${at(p)}"></i>`).join("") +
  '<span class="tag a" style="right:0;bottom:62%"></span><span class="tag" style="right:3%;top:103%"></span><span class="tag" style="left:0;top:103%"></span><i class="whole vf"></i>';
const TAGS = [["Cloudy headlight", "Worn front tyre", "Scuffed bumper"], ["Headlight polished", "New tyre fitted", "Scuff goes in the listing"]];
const SAY = ["First we go looking for trouble: tyres, lights, bodywork, history. Everything we find gets written down.", "What needs fixing gets fixed. What's only cosmetic gets photographed and put in the listing.", "Cleaned, checked and priced. No admin fees, and part exchange is welcome."];
const words = $$(".words button"), hero = $("#hero"), say = $("#say");
let timers = [];
const stage = i => { hero.dataset.s = i; words.forEach((b, j) => b.setAttribute("aria-pressed", j === i)); if (TAGS[i]) $$(".tag").forEach((t, j) => { t.textContent = TAGS[i][j]; }); say.textContent = SAY[i]; };
words.forEach((b, i) => b.addEventListener("click", () => { timers.forEach(clearTimeout); say.setAttribute("aria-live", "polite"); stage(i); }));
if (!matchMedia("(prefers-reduced-motion:reduce)").matches) {
  say.setAttribute("aria-live", "off"); // don't read out the opening sequence
  stage(0); timers = [setTimeout(() => stage(1), 2600), setTimeout(() => stage(2), 5200)];
}

/* ---- stock ---- */
const SHOW = 8;
(async () => {
  const box = $("#bays"), count = $("#count");
  let all;
  try { all = (await store.cars()).filter(c => c.status !== "sold"); }
  catch { set(box, failed(defaults, waLink)); return; }
  finally { box.classList.remove("wait"); }
  if (!all.length) { set(box, nothing(defaults, waLink)); return; }
  const budget = $("#budget"), form = $("#filter"), useful = all.length > 4;
  if (useful) { range(budget, all); const t = typesIn(all); if (t.length > 1) set($("#types"), chips(t)); form.hidden = false; $("#find").classList.remove("solo"); }
  const draw = () => {
    const max = useful ? +budget.value : 0, type = $("#types input:checked")?.value || "";
    const list = all.filter(c => (!max || c.price <= max) && (!type || c.body === type));
    if (useful) paintRange(budget);
    count.textContent = countLine(list.length, type, max);
    set(box, list.length ? bays(list.slice(0, SHOW)) : html`<div class="empty"><p>Nothing in that budget today. Try a higher figure, or message us with what you're after.</p></div>`);
    $("#more").hidden = list.length <= SHOW;
  };
  form.addEventListener("input", draw); draw();
})();

chrome().then(d => {
  const r = (d.reviews || []).filter(x => x.text);
  if (r.length) { set($("#quotes"), html`${r.map(x => html`<blockquote><p>${x.text}</p><footer>${[x.name, x.car].filter(Boolean).join(", ")}</footer></blockquote>`)}`); $("#reviews").hidden = false; }
});
