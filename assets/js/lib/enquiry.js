// Sending a message: checks, the bot trap, and what the person sees afterwards.
import { store } from "./store.js";
import { html, set, $ } from "./html.js";
import { isEmail, waNumber, waLink } from "./format.js";

export const check = rules => {
  let first;
  for (const [id, test, text] of rules) {
    const i = $("#" + id), e = $("#" + id + "-e"), bad = !test(i.value.trim());
    e.hidden = !bad; e.textContent = bad ? text : ""; i.setAttribute("aria-invalid", bad); i.setAttribute("aria-describedby", id + "-e");
    if (bad) { first ||= i; i.addEventListener("input", () => { e.hidden = true; i.removeAttribute("aria-invalid"); }, { once: true }); }
  }
  first?.focus(); return !first;
};
export const nameRule = ["name", v => v, "Add your name so we know who we're replying to."];
export const contactRule = ["contact", v => isEmail(v) || waNumber(v), "Add a phone number or email address we can reply to."];

export const send = async ({ button, error, body, text, whatsapp, done, words = "Send" }) => {
  const label = button.textContent; button.disabled = true; button.textContent = body.files?.length ? "Sending your photos" : "Sending"; error.hidden = true;
  try {
    // People can't see this box, so only bots fill it in. Never pretend it was sent:
    // if a browser's autofill ever trips it, a real buyer still gets the WhatsApp route.
    if ($("#extra-line")?.value) throw new Error("That didn't go through.");
    const r = await store.send(body);
    const phone = !isEmail(body.contact);
    set(done, html`<div class="sent" tabindex="-1"><h2>Message sent</h2><p>You'll get a reply ${phone ? "on" : "at"} ${body.contact}.${r.missed ? ` ${r.missed === 1 ? "One photo" : r.missed + " photos"} didn't upload, so send ${r.missed === 1 ? "it" : "them"} on WhatsApp.` : ""}</p><a class="btn" href="${waLink(whatsapp, text)}" target="_blank" rel="noopener">Send it on WhatsApp too</a><p class="hint">Handy if you're in a hurry. The message is already written.</p></div>`);
    $(".sent", done).focus({ preventScroll: true }); done.scrollIntoView({ block: "center" });
    return true;
  } catch (e) {
    set(error, html`${e.message} <a href="${waLink(whatsapp, text)}" target="_blank" rel="noopener">${words} it on WhatsApp instead</a>.`); error.hidden = false;
    button.disabled = false; button.textContent = label; return false;
  }
};
