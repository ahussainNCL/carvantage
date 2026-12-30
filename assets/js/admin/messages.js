// The inbox: everything sent from the site's forms.
import { data } from "./data.js";
import { html, set, $, $$ } from "../lib/html.js";
import { ago, title, isEmail, waNumber, waLink } from "../lib/format.js";
import { ask, guard, toast } from "./ui.js";

const KIND = { car: "Wants to buy", sell: "Selling", px: "Part exchange", general: "General" };
const LABEL = { when: "Could come", reg: "Reg", car: "Car", year: "Year", miles: "Mileage", mot: "MOT", condition: "Condition", history: "History", price: "Hoping for", postcode: "Postcode" };
export const unread = list => list.filter(e => e.status === "new").length;

export const messages = async (view, onCount) => {
  const [list, cars] = await Promise.all([data.enquiries(), data.cars()]);
  let tab = view.dataset.tab || (unread(list) ? "new" : "all");
  const about = e => { const c = cars.find(x => x.id === e.car_id); return c ? `${c.year || ""} ${title(c)}`.trim() : ""; };
  const reply = e => {
    const c = about(e);
    return `Hi ${e.name.split(" ")[0]}, it's Abdullah from Carvantage. ${e.kind === "car" ? `Thanks for your message about the ${c || "car"}. ` : e.kind === "general" ? "Thanks for your message. " : `Thanks for sending the details of your ${e.details.car || "car"}. `}`;
  };
  const one = e => html`<li class="msg ${e.status}"><details data-id="${e.id}"><summary><span class="dot"></span><span><b>${e.name}</b><span class="k">${KIND[e.kind]}${e.kind === "car" ? about(e) ? `: ${about(e)}` : "" : e.details.car ? `: ${e.details.car}` : ""}</span></span><time datetime="${e.created_at}">${ago(e.created_at)}</time></summary>
<div class="mb">${e.message ? html`<p class="said">${e.message}</p>` : ""}
<dl class="facts">${e.kind === "px" && about(e) ? html`<div><dt>Wants</dt><dd>${about(e)}</dd></div>` : ""}<div class="wide"><dt>Contact</dt><dd>${e.contact}</dd></div>${Object.keys(LABEL).map(k => [k, e.details[k]]).filter(d => d[1]).map(d => html`<div><dt>${LABEL[d[0]]}</dt><dd>${d[1]}</dd></div>`)}</dl>
<div class="pics" hidden></div>
<div class="acts">${isEmail(e.contact) ? html`<a class="btn" data-reply href="mailto:${e.contact}?subject=${encodeURIComponent("Your message to Carvantage")}&body=${encodeURIComponent(reply(e))}">Email back</a>` : html`<a class="btn" data-reply href="${waLink(e.contact, reply(e))}" target="_blank" rel="noopener">WhatsApp</a><a class="btn o" data-reply href="tel:+${waNumber(e.contact)}">Call</a>`}</div>
<div class="row"><div><label class="l" for="s-${e.id}">Status</label><select class="f" id="s-${e.id}">${[["new", "New"], ["replied", "Replied"], ["done", "Done"]].map(([v, t]) => v === e.status ? html`<option value="${v}" selected>${t}</option>` : html`<option value="${v}">${t}</option>`)}</select></div>
<div class="grow"><label class="l" for="n-${e.id}">Your note</label><input class="f" id="n-${e.id}" value="${e.note}" placeholder="Only you can see this" autocomplete="off"></div></div>
<button class="link red" type="button">Delete this message</button></div></details></li>`;

  const draw = () => {
    onCount(unread(list)); view.dataset.tab = tab;
    const n = s => s === "all" ? list.length : list.filter(e => e.status === s).length, shown = list.filter(e => tab === "all" || e.status === tab);
    set(view, html`<div class="head"><h1>Messages</h1></div><div class="tabs" role="group" aria-label="Show">${[["new", "New"], ["replied", "Replied"], ["done", "Done"], ["all", "All"]].map(([v, t]) => html`<button type="button" data-t="${v}" aria-pressed="${v === tab}">${t} ${n(v)}</button>`)}</div>
${shown.length ? html`<ul class="msgs">${shown.map(one)}</ul>` : html`<div class="blank"><h2>${list.length ? "Nothing here" : "No messages yet"}</h2><p>${list.length ? tab === "new" ? "You've dealt with everything." : "Messages move here when you change their status." : "When someone asks about a car or offers you theirs, it lands here."}</p></div>`}`);
    $$(".tabs button", view).forEach(b => b.addEventListener("click", () => { tab = b.dataset.t; draw(); }));
    $$(".msg details", view).forEach(d => {
      const e = list.find(x => x.id === d.dataset.id);
      const change = async patch => { await data.updateEnquiry(e.id, patch); Object.assign(e, patch); onCount(unread(list)); };
      d.addEventListener("toggle", guard(async () => {
        const p = $(".pics", d); if (!d.open || !e.photos.length || p.childElementCount) return;
        const urls = await data.enquiryPhotos(e); set(p, html`${urls.map((u, i) => html`<a href="${u}" target="_blank" rel="noopener"><img src="${u}" alt="Photo ${i + 1} from ${e.name}"></a>`)}`); p.hidden = false;
      }));
      $$("[data-reply]", d).forEach(a => a.addEventListener("click", guard(async () => { if (e.status === "new") { await change({ status: "replied" }); $("select", d).value = "replied"; d.closest("li").className = "msg replied"; } })));
      $("select", d).addEventListener("change", guard(async ev => { const s = ev.target; try { await change({ status: s.value }); } catch (x) { s.value = e.status; throw x; } toast("Status saved."); draw(); }));
      $("input", d).addEventListener("change", guard(async ev => { await change({ note: ev.target.value.trim() }); toast("Note saved."); }));
      $(".link.red", d).addEventListener("click", guard(async () => {
        if (!await ask({ title: `Delete the message from ${e.name}?`, body: html`<p>It goes for good, along with any photos they sent.</p>`, yes: "Delete it", no: "Keep it", danger: true })) return;
        await data.deleteEnquiry(e); list.splice(list.indexOf(e), 1); draw(); toast("Message deleted.");
      }));
    });
  };
  draw();
};
