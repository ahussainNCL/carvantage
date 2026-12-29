// Runs on every public page: contact details, the notice strip and the demo strip.
import { getDetails, mode, store } from "./store.js";
import { html, set, $, $$ } from "./html.js";
import { waLink, waNumber } from "./format.js";

export const fill = d => {
  $$("[data-tel],[data-tel-btn]").forEach(a => { a.href = "tel:+" + waNumber(d.phone); if ("tel" in a.dataset) a.textContent = d.phone; });
  $$("[data-wa]").forEach(a => { a.href = waLink(d.whatsapp || d.phone, a.dataset.wa); a.target = "_blank"; a.rel = "noopener"; });
  $$("[data-email]").forEach(a => { a.href = "mailto:" + d.email; a.textContent = d.email; });
  $$("[data-ig]").forEach(a => { a.href = "https://instagram.com/" + encodeURIComponent(d.instagram); });
  $$("[data-fb]").forEach(a => { a.href = "https://facebook.com/" + encodeURIComponent(d.facebook); });
  $$("[data-viewings]").forEach(e => { e.textContent = d.viewings; });
};
export const chrome = async () => {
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
