import { data } from "./data.js";
import { mode } from "../lib/store.js";
import { html, set, $, $$ } from "../lib/html.js";
import { isEmail, waNumber } from "../lib/format.js";
import { carsCsv, messagesCsv, download } from "./backup.js";
import { field, input, guard, toast } from "./ui.js";

// Takes a name, an @name or a pasted link. Share links carry tracking after a "?", which goes, unless it's the profile itself.
const handle = s => { const h = s.trim().replace(/^(https?:\/\/)?([a-z]+\.)*(instagram|facebook|fb)\.com\//i, "").replace(/^@/, ""); return h.match(/^profile\.php\?id=\d+/)?.[0] || h.replace(/[/?#].*$/, ""); };
export const settings = async (view, { signOut, dirty }) => {
  const s = await data.settings(), d = s.data;
  set(view, html`<div class="head"><h1>Settings</h1></div><form id="set" novalidate>
<section class="box"><h2>How people reach you</h2><div class="fields">
${field("phone", "Phone number", input("phone", d.phone, { type: "tel" }), "h")}${field("whatsapp", "WhatsApp number", input("whatsapp", d.whatsapp, { type: "tel" }), "h")}
${field("email", "Email", input("email", d.email, { type: "email" }), "h")}${field("instagram", "Instagram", input("instagram", d.instagram), "h")}${field("facebook", "Facebook page", input("facebook", d.facebook), "h")}
${field("viewings", "Viewings", input("viewings", d.viewings, { max: 160 }))}</div></section>
<section class="box"><h2>Notice on the site</h2><div class="fields">${field("notice", "Shown across the top of every page", input("notice", d.notice, { max: 160, ph: "Closed until Monday 4 January" }), "", "Leave it empty to show nothing.")}</div></section>
<section class="box"><h2>Who runs Carvantage</h2><p class="hint">A business that trades under a different name has to show its owner's name and an address for post. This goes in the footer and on the privacy page.</p><div class="fields">
${field("legal_name", "Your full name, or company name", input("legal_name", d.legal_name, { max: 120 }), "h")}${field("legal_address", "Address for post", input("legal_address", d.legal_address, { max: 200 }), "h")}</div></section>
<section class="box"><h2>Reviews</h2><p class="hint">Real ones only, with the buyer's permission. The section stays hidden on the site until you add one.</p><div id="revs"></div><button class="btn o sm" type="button" id="addRev">Add a review</button></section>
<section class="box"><h2>Alerts on your phone</h2><p>Get a buzz when a message arrives. Install the free ntfy app, subscribe to the same topic you put here, then save.</p><div class="fields">
${field("topic", "Topic", input("topic", s.alert_topic, { max: 64, ph: "Leave empty for no alerts" }), "", "Pick something nobody would guess, as anyone who knows it can listen in. Alerts say which car a message is about, never who sent it.")}</div><button class="btn o sm" type="button" id="mk">Make one up for me</button></section>
<div class="bar"><button class="btn" type="submit">Save settings</button></div></form>
<section class="box"><h2>Keep a copy</h2><p class="hint">The free database has no backups. These open in Excel or Google Sheets, so save them somewhere safe once a month. They hold what you paid and people's contact details, so keep them private. Photos aren't included.</p><div class="acts"><button class="btn o sm" type="button" id="csvCars">Download cars</button><button class="btn o sm" type="button" id="csvMsgs">Download messages</button></div></section>
${mode === "live" ? html`<section class="box"><h2>Your login</h2><form id="pw"><div class="fields">${field("np", "New password", html`<input class="f" id="np" type="password" autocomplete="new-password" minlength="10">`, "h", "At least 10 characters.")}</div><div class="acts" style="margin-top:16px"><button class="btn o sm">Change password</button><button class="btn o sm" type="button" id="out">Sign out</button></div></form></section>` : ""}`);
  const form = $("#set"), box = $("#revs");
  const rev = (r = {}) => { const e = document.createElement("div"); e.className = "rev"; set(e, html`<label class="l">What they said<textarea class="f" data-k="text" maxlength="600">${r.text || ""}</textarea></label><div class="row"><label class="l grow">Name<input class="f" data-k="name" value="${r.name || ""}" maxlength="60"></label><label class="l grow">Car<input class="f" data-k="car" value="${r.car || ""}" maxlength="60"></label></div><button class="link red" type="button">Remove this review</button>`); $("button", e).addEventListener("click", () => { e.remove(); dirty(true); }); box.append(e); };
  (d.reviews || []).forEach(rev); $("#addRev").addEventListener("click", () => { rev(); dirty(true); $("textarea", box.lastElementChild).focus(); });
  $("#mk").addEventListener("click", () => { $("#topic").value = "carvantage-" + [...crypto.getRandomValues(new Uint8Array(9))].map(b => "abcdefghijkmnpqrstuvwxyz23456789"[b % 32]).join(""); dirty(true); });
  form.addEventListener("input", () => dirty(true));
  form.addEventListener("submit", guard(async e => {
    e.preventDefault(); const v = i => $("#" + i, form).value.trim(), stop = (i, t) => { $("#" + i).focus(); throw new Error(t); };
    if (!waNumber(v("phone"))) stop("phone", "Check the phone number, it doesn't look complete.");
    if (!waNumber(v("whatsapp"))) stop("whatsapp", "Check the WhatsApp number, it doesn't look complete.");
    if (!isEmail(v("email"))) stop("email", "Check the email address.");
    if (!/^[A-Za-z0-9_-]*$/.test(v("topic"))) stop("topic", "The alert topic can only have letters, numbers, dashes and underscores.");
    const next = { ...d, phone: v("phone"), whatsapp: waNumber(v("whatsapp")), email: v("email"), instagram: handle(v("instagram")), facebook: handle(v("facebook")), viewings: v("viewings"), notice: v("notice"), legal_name: v("legal_name"), legal_address: v("legal_address"),
      reviews: $$(".rev", box).map(r => Object.fromEntries($$("[data-k]", r).map(i => [i.dataset.k, i.value.trim()]))).filter(r => r.text) };
    await data.saveSettings(next, v("topic")); dirty(false); toast("Settings saved. The site shows them now.");
  }));
  $("#csvCars").addEventListener("click", guard(async () => { download("cars", carsCsv(await data.cars())); toast("Cars downloaded."); }));
  $("#csvMsgs").addEventListener("click", guard(async () => { const [e, c] = await Promise.all([data.enquiries(), data.cars()]); download("messages", messagesCsv(e, c)); toast("Messages downloaded."); }));
  $("#pw")?.addEventListener("submit", guard(async e => { e.preventDefault(); const p = $("#np").value; if (p.length < 10) throw new Error("Use at least 10 characters."); await data.password(p); $("#np").value = ""; toast("Password changed."); }));
  $("#out")?.addEventListener("click", signOut);
};
