import { html, set, $ } from "../lib/html.js";

let hide;
export const quiet = () => { $("#toast").className = ""; };
export const toast = (text, bad) => { const t = $("#toast"); t.textContent = text; t.className = bad ? "on badt" : "on"; clearTimeout(hide); hide = setTimeout(() => { t.className = ""; }, bad ? 7000 : 3200); };
export const guard = fn => async (...a) => { try { return await fn(...a); } catch (e) { console.warn(e); toast(e.message || "That didn't work. Try again.", true); } };

// A question that needs an answer. Resolves to the form's values, or null if it was closed.
export const ask = ({ title, body = "", yes, no = "Cancel", danger, ready }) => new Promise(ok => {
  const d = document.createElement("dialog"); d.className = "dlg";
  set(d, html`<form method="dialog"><h2>${title}</h2>${body}<div class="acts"><button class="btn${danger ? " red" : ""}" value="yes">${yes}</button><button class="btn o" value="no" formnovalidate>${no}</button></div></form>`);
  document.body.append(d); d.showModal(); ready?.(d);
  d.addEventListener("close", () => { const f = new FormData($("form", d)); d.remove(); ok(d.returnValue === "yes" ? Object.fromEntries(f) : null); });
});
export const field = (id, label, control, cls = "", hint = "") => html`<div class="${cls}"><label class="l" for="${id}">${label}</label>${control}${hint ? html`<p class="hint">${hint}</p>` : ""}</div>`;
export const input = (id, value, a = {}) => html`<input class="f" id="${id}" name="${id}" type="${a.type || "text"}" value="${value ?? ""}" autocomplete="off"${a.mode ? html` inputmode="${a.mode}"` : ""}${a.ph ? html` placeholder="${a.ph}"` : ""}${a.list ? html` list="${a.list}"` : ""}${a.max ? html` maxlength="${a.max}"` : ""}>`;
export const select = (id, value, list, none) => html`<select class="f" id="${id}" name="${id}">${none !== undefined ? html`<option value="">${none}</option>` : ""}${list.map(o => { const [v, t] = Array.isArray(o) ? o : [o, o]; return v === value ? html`<option value="${v}" selected>${t}</option>` : html`<option value="${v}">${t}</option>`; })}${value && !list.some(o => (Array.isArray(o) ? o[0] : o) === value) ? html`<option selected>${value}</option>` : ""}</select>`;
export const STATUS = [["draft", "Draft"], ["available", "For sale"], ["reserved", "Reserved"], ["sold", "Sold"]];
