import { chrome } from "./lib/chrome.js";
import { store, getDetails } from "./lib/store.js";
import { html, set, $, $$ } from "./lib/html.js";
import { gbp, waLink } from "./lib/format.js";
import { bays, chips, typesIn, countLine, range, paintRange, nothing, failed } from "./lib/bays.js";

chrome();
const SORT = { new: (a, b) => new Date(b.published_at) - new Date(a.published_at), low: (a, b) => a.price - b.price, high: (a, b) => b.price - a.price, miles: (a, b) => a.miles - b.miles };
const options = (any, list) => html`<option value="">${any}</option>${list.map(v => html`<option>${v}</option>`)}`;

(async () => {
  const box = $("#bays"), form = $("#filters"), budget = $("#budget");
  let cars;
  try { cars = await store.cars(); }
  catch { set(box, failed(await getDetails(), waLink)); return; }
  finally { box.classList.remove("wait"); }
  const all = cars.filter(c => c.status !== "sold"), sold = cars.filter(c => c.status === "sold").slice(0, 8);
  if (sold.length) { set($("#sold"), bays(sold)); $("#soldWrap").hidden = false; }
  if (!all.length) { set(box, nothing(await getDetails(), waLink)); return; }

  const uniq = k => [...new Set(all.map(c => c[k]).filter(Boolean))].sort();
  range(budget, all); set($("#types"), chips(typesIn(all))); set($("#gearbox"), options("Any gearbox", uniq("gearbox"))); set($("#fuel"), options("Any fuel", uniq("fuel")));
  form.hidden = all.length < 3;

  // Filters live in the address, so a filtered list can be shared and the back button works.
  const read = () => {
    const q = new URLSearchParams(location.search), b = +q.get("budget");
    budget.value = b || budget.max; $("#gearbox").value = q.get("gearbox") || ""; $("#fuel").value = q.get("fuel") || ""; $("#sort").value = SORT[q.get("sort")] ? q.get("sort") : "new";
    ($$("#types input").find(i => i.value === (q.get("type") || "")) || $("#types input")).checked = true;
    for (const id of ["gearbox", "fuel"]) if ($("#" + id).selectedIndex < 0) $("#" + id).value = "";
  };
  const draw = save => {
    const max = +budget.value < +budget.max ? +budget.value : 0, type = $("#types input:checked").value, g = $("#gearbox").value, f = $("#fuel").value, s = $("#sort").value;
    const list = all.filter(c => (!max || c.price <= max) && (!type || c.body === type) && (!g || c.gearbox === g) && (!f || c.fuel === f)).sort(SORT[s]);
    paintRange(budget); $("#budgetL").textContent = max ? "Up to " + gbp(max) : "Any price";
    $("#count").textContent = countLine(list.length, type, max);
    set(box, list.length ? bays(list) : html`<div class="empty"><p>Nothing matches all of that. Loosen a filter, or message us with what you're after.</p><div class="acts"><button class="btn" type="button" id="clear">Clear the filters</button></div></div>`);
    $("#clear")?.addEventListener("click", () => { budget.value = budget.max; $("#gearbox").value = $("#fuel").value = ""; $("#types input").checked = true; draw(true); });
    if (save) {
      const q = new URLSearchParams(Object.entries({ budget: max || "", type, gearbox: g, fuel: f, sort: s === "new" ? "" : s }).filter(e => e[1]));
      try { history.replaceState(null, "", location.pathname + (`${q}` ? "?" + q : "")); } catch { /* not allowed in some previews */ }
    }
  };
  // With only a car or two the filters are hidden, so an old filtered link mustn't hide cars.
  if (!form.hidden) read(); draw(); form.addEventListener("input", () => draw(true));
})();
