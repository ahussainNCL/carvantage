import { chrome } from "./lib/chrome.js";
import { store, getDetails, mode } from "./lib/store.js";
import { html, set, $, $$ } from "./lib/html.js";
import { waLink } from "./lib/format.js";
import { car, mud, spotOn } from "./lib/art.js";
import { torch } from "./lib/torch.js";
import { check, send, nameRule, contactRule } from "./lib/enquiry.js";
import { bays, chips, typesIn, countLine, range, paintRange, nothing, failed } from "./lib/bays.js";

/* ---- Inspected, Prepped, Ready ---- */
const HOLD = 3000, at = n => { const p = spotOn("hatch", n); return `--x:${p.x}%;--y:${p.y}%;--w:${p.w}%`; };
$("#rig").innerHTML = '<i class="beam"></i>' + car("hatch", "#f1f3f8") + mud() + ["hl", "fw", "rb"].map(p => `<i class="spot vf" style="${at(p)}"></i>`).join("") +
  '<span class="tag a" style="right:1%;bottom:66%"></span><span class="tag" style="right:3%;top:103%"></span><span class="tag" style="left:2%;top:103%"></span><i class="whole vf"></i>';
$("#mirror").innerHTML = car("hatch", "#f1f3f8", { shadow: false });
const TAGS = [["Cloudy headlight", "Worn front tyre", "Scuffed bumper"], ["Headlight polished", "New tyre fitted", "Scuff goes in the listing"]];
const SAY = ["First we go looking for trouble: tyres, lights, bodywork, history. Everything we find gets written down.", "What needs fixing gets fixed. What's only cosmetic gets photographed and put in the listing.", "Cleaned, checked and priced. No admin fees, and part exchange is welcome."];
const words = $$(".words button"), hero = $("#hero"), say = $("#say");
let timers = [];
const stage = i => { hero.dataset.s = i; words.forEach((b, j) => b.setAttribute("aria-pressed", j === i)); if (TAGS[i]) $$(".tag").forEach((t, j) => { t.textContent = TAGS[i][j]; }); say.textContent = SAY[i]; };
words.forEach((b, i) => b.addEventListener("click", () => { timers.forEach(clearTimeout); hero.classList.remove("auto"); say.setAttribute("aria-live", "polite"); stage(i); }));
if (!matchMedia("(prefers-reduced-motion:reduce)").matches) {
  say.setAttribute("aria-live", "off"); // don't read out the opening sequence
  stage(-1); hero.dataset.s = 0; hero.style.setProperty("--t", HOLD + "ms");
  requestAnimationFrame(() => requestAnimationFrame(() => { hero.classList.add("auto"); stage(0); }));
  timers = [setTimeout(() => stage(1), HOLD), setTimeout(() => { hero.classList.remove("auto"); stage(2); }, HOLD * 2)];
}
/* The floor starts level with the wheels, whatever the screen. */
const lay = () => { const f = $("#floor").getBoundingClientRect(), h = hero.getBoundingClientRect(); $("#ground").style.height = h.bottom - f.top - f.height * .06 + "px"; };
lay(); new ResizeObserver(lay).observe(hero);

torch($("#bench"), $("#finds"), $("#tally"), $("#lights"));
$("#parked").innerHTML = car("mini", "#c01f2e");

/* ---- stock ---- */
const SHOW = 9;
(async () => {
  const box = $("#bays"), count = $("#count");
  let all;
  try { all = (await store.cars()).filter(c => c.status !== "sold"); }
  catch { set(box, failed(await getDetails(), waLink)); return; }
  finally { box.classList.remove("wait"); }
  if (!all.length) { set(box, nothing(await getDetails(), waLink)); return; }
  const budget = $("#budget"), form = $("#filter"), useful = all.length > 4;
  if (useful) { range(budget, all); const t = typesIn(all); if (t.length > 1) set($("#types"), chips(t)); form.hidden = false; $("#find").classList.remove("solo"); }
  const draw = () => {
    const max = useful && +budget.value < +budget.max ? +budget.value : 0, type = $("#types input:checked")?.value || "";
    const list = all.filter(c => (!max || c.price <= max) && (!type || c.body === type));
    if (useful) paintRange(budget);
    count.textContent = countLine(list.length, type, max);
    set(box, list.length ? bays(list.slice(0, SHOW)) : html`<div class="empty"><p>Nothing in that budget today. Try a higher figure, or message us with what you're after.</p></div>`);
    $("#more").hidden = list.length <= SHOW;
  };
  form.addEventListener("input", draw); draw();
})();

/* ---- message ---- */
if (mode !== "off") {
  $("#msgForm").hidden = false;
  $("#msgForm form").addEventListener("submit", async e => {
    e.preventDefault(); if (!check([nameRule, ["reach", ...contactRule.slice(1)], ["msg", v => v, "Write a line about what you're after."]])) return;
    const v = i => $("#" + i).value.trim(), d = await getDetails();
    send({ button: $("#msgForm button"), error: $("#err"), done: $("#msgForm"), whatsapp: d.whatsapp, text: `${v("msg")}\n${v("name")}`,
      body: { kind: "general", name: v("name"), contact: v("reach"), message: v("msg") } });
  });
}

chrome().then(d => {
  const r = (d.reviews || []).filter(x => x.text);
  if (r.length) { set($("#quotes"), html`${r.map(x => html`<blockquote><p>${x.text}</p><footer>${[x.name, x.car].filter(Boolean).join(", ")}</footer></blockquote>`)}`); $("#reviews").hidden = false; }
});
