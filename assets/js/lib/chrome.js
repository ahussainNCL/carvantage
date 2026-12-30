// Runs on every public page: contact details, the notice strip and the demo strip.
import { getDetails, mode, store } from "./store.js";
import { html, set, $, $$ } from "./html.js";
import { waLink, waNumber } from "./format.js";

export const fill = d => {
  $$("[data-tel],[data-tel-btn]").forEach(a => { a.href = "tel:+" + waNumber(d.phone); if ("tel" in a.dataset) a.textContent = d.phone; });
  $$("[data-wa]").forEach(a => { a.href = waLink(d.whatsapp || d.phone, a.dataset.wa); a.target = "_blank"; a.rel = "noopener"; });
  $$("[data-email]").forEach(a => { a.href = "mailto:" + d.email; a.textContent = d.email; });
  $$("[data-ig]").forEach(a => { a.href = "https://instagram.com/" + encodeURIComponent(d.instagram); a.hidden = !d.instagram; });
  $$("[data-fb]").forEach(a => { a.href = "https://facebook.com/" + encodeURI(d.facebook); a.hidden = !d.facebook; });
  $$("[data-and]").forEach(e => { e.hidden = !d.instagram || !d.facebook; });
  $$("[data-social]").forEach(e => { e.hidden = !d.instagram && !d.facebook; });
  $$("[data-viewings]").forEach(e => { e.textContent = d.viewings; });
};
/* Phones only have room for two links, so the rest go in a menu. */
const menu = () => {
  const nav = $(".top nav"), m = document.createElement("details"); m.className = "menu";
  set(m, html`<summary aria-label="Menu"><i></i></summary><div></div>`);
  $$("a", nav).forEach(a => { const c = a.cloneNode(true); c.removeAttribute("class"); $("div", m).append(c); });
  nav.append(m);
  const shut = () => { m.open = false; };
  document.addEventListener("click", e => { if (!m.contains(e.target) || e.target.closest(".menu a")) shut(); });
  m.addEventListener("keydown", e => { if (e.key === "Escape" && m.open) { shut(); $("summary", m).focus(); } });
  m.addEventListener("focusout", e => { if (e.relatedTarget && !m.contains(e.relatedTarget)) shut(); });
};
export const chrome = async () => {
  menu();
  if (mode === "demo") {
    const bar = document.createElement("div"); bar.className = "demo dark";
    set(bar, html`<div class="in">Demo with sample cars<span><a href="admin.html">Open the admin</a><button type="button">Reset</button></span></div>`);
    $("button", bar).addEventListener("click", async () => { await store.reset(); location.reload(); });
    document.body.prepend(bar);
  }
  const d = await getDetails(); fill(d);
  if (d.notice) { const n = document.createElement("div"); n.className = "notice"; set(n, html`<p class="in">${d.notice}</p>`); $(".site").after(n); }
  if (d.legal_name) {
    const t = `Carvantage is a trading name of ${d.legal_name}${d.legal_address ? ", " + d.legal_address : ""}.`;
    const l = $("#legal"); l.textContent = t; l.hidden = false;
    const w = $("#who"); if (w) set(w, html`${t} Email <a href="${"mailto:" + d.email}">${d.email}</a> about anything on this page.`);
  }
  return d;
};
