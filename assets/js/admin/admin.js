import { mode, store } from "../lib/store.js";
import { html, set, $, $$ } from "../lib/html.js";
import { data } from "./data.js";
import { ask, field, guard, toast, quiet } from "./ui.js";
import { stock } from "./stock.js";
import { editor } from "./editor.js";
import { messages, unread } from "./messages.js";
import { settings } from "./settings.js";

const view = $("#view"), nav = $("#nav");
let changed = false, here = "", busy = false, abandon = null;
const dirty = x => { changed = x; };
addEventListener("beforeunload", e => { if (changed) e.preventDefault(); });
const badge = n => { const b = $("#badge"); b.textContent = n; b.hidden = !n; document.title = (n ? `(${n}) ` : "") + "Carvantage admin"; };
const go = h => { if (location.hash === h) route(); else location.hash = h; };

const route = async () => {
  const h = location.hash || "#cars";
  if (busy || h === here && changed) return;
  if (changed) {
    busy = true; history.replaceState(null, "", here); // stay put while they decide
    const leave = await ask({ title: "Leave without saving?", body: html`<p>The changes you've made to this page will be lost.</p>`, yes: "Leave", no: "Stay here", danger: true });
    busy = false; if (!leave) return; changed = false; abandon?.(); history.replaceState(null, "", h);
  }
  here = h; const id = h.startsWith("#car-") ? h.slice(5) : null, editing = id || h === "#new";
  document.body.classList.toggle("editing", !!editing);
  $$("a", nav).forEach(a => { if (a.getAttribute("href") === (h === "#messages" || h === "#settings" ? h : "#cars")) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current"); });
  // Each screen gets its own box, so one that loads slowly can't land on top of the one you moved on to.
  const pane = document.createElement("div"); abandon = null;
  set(pane, html`<p class="loading">Loading</p>`); view.replaceChildren(pane); scrollTo(0, 0);
  try {
    if (editing) await editor(pane, id, { dirty, go, onLeave: fn => { if (pane.isConnected) abandon = fn; } }); else if (h === "#messages") await messages(pane, badge); else if (h === "#settings") await settings(pane, { dirty, signOut }); else await stock(pane);
  } catch (e) { if (!pane.isConnected) return; console.error(e); set(pane, html`<div class="blank"><h2>That didn't load</h2><p>${e.message}</p><button class="btn" type="button">Try again</button></div>`); $("button", pane).addEventListener("click", route); }
};
// Coming back to the app after a while: pick up anything that arrived in the meantime.
document.addEventListener("visibilitychange", async () => {
  if (document.hidden || nav.hidden) return;
  if (here === "#messages") { if (!$(".msg details[open]", view)) route(); return; }
  try { badge(unread(await data.enquiries())); } catch { /* the next screen will say if something's wrong */ }
});
const signOut = async () => { await data.signOut(); changed = false; location.hash = ""; login(); };

const start = async () => {
  quiet();
  if (!await data.allowed()) {
    nav.hidden = true; set(view, html`<div class="gate"><h1>This login isn't an admin yet</h1><p>You're signed in, but the database doesn't know you're the owner. Run the one-line step 3 from the README, then reload.</p><button class="btn" type="button">Sign out</button></div>`);
    $("button", view).addEventListener("click", signOut); return;
  }
  nav.hidden = false; route(); data.enquiries().then(l => badge(unread(l))).catch(() => {});
};
const login = () => {
  nav.hidden = true; document.body.classList.remove("editing");
  set(view, html`<div class="gate"><h1>Sign in</h1><form class="fields" id="in">${field("email", "Email", html`<input class="f" id="email" type="email" autocomplete="username" required>`)}${field("pass", "Password", html`<input class="f" id="pass" type="password" autocomplete="current-password" required>`)}<button class="btn">Sign in</button><button class="link" type="button" id="forgot">Forgot your password?</button></form></div>`);
  $("#in").addEventListener("submit", guard(async e => { e.preventDefault(); const b = $("#in .btn"); b.disabled = true; try { await data.signIn($("#email").value.trim(), $("#pass").value); await start(); } finally { b.disabled = false; } }));
  $("#forgot").addEventListener("click", guard(async () => { const m = $("#email").value.trim(); if (!m) { $("#email").focus(); throw new Error("Put your email in first."); } await data.reset(m); toast("If that's your login, a reset link is on its way."); }));
};
const recover = async () => {
  const r = await ask({ title: "Choose a new password", yes: "Save password", body: html`${field("np1", "New password", html`<input class="f" id="np1" name="np1" type="password" autocomplete="new-password" minlength="10" required>`, "", "At least 10 characters.")}` });
  if (r?.np1) { await data.password(r.np1); toast("Password changed."); history.replaceState(null, "", location.pathname); start(); }
};

if (mode === "off") {
  set(view, html`<div class="gate"><h1>Not connected yet</h1><p>The admin needs a database before it can store cars and messages. It takes about ten minutes and costs nothing.</p><ol><li>Make a free project at supabase.com.</li><li>Paste in <code>supabase/setup.sql</code> and run it.</li><li>Create your login and make it the admin.</li><li>Put the project's address and publishable key in <code>assets/js/config.js</code>.</li></ol><p>The README in your repository has each step in full.</p></div>`);
} else {
  if (mode === "demo") { const d = $("#demo"); d.hidden = false; $(".tosite").hidden = true; $("button", d).addEventListener("click", async () => { await store.reset(); changed = false; location.reload(); }); }
  data.onRecovery(guard(recover)); addEventListener("hashchange", route);
  const bad = new URLSearchParams(location.hash.slice(1)).get("error_code");
  if (await data.user()) await start(); else login();
  if (bad) { history.replaceState(null, "", location.pathname); toast("That link has expired or was already used. Ask for a new one.", true); }
}
