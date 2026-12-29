// html`...` escapes everything put into it, so text typed by a visitor can never become markup.
class Raw { constructor(s) { this.s = s; } toString() { return this.s; } }
const MAP = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
export const esc = v => String(v).replace(/[&<>"']/g, c => MAP[c]);
const put = v => v === null || v === undefined || v === false ? "" : v instanceof Raw ? v.s : Array.isArray(v) ? v.map(put).join("") : esc(v);
export const html = (s, ...v) => new Raw(s.reduce((a, p, i) => a + put(v[i - 1]) + p));
export const raw = s => new Raw(s); // only for markup written in this codebase
export const set = (el, h) => { el.innerHTML = put(h); return el; };
export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
