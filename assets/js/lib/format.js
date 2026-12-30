export const num = n => Number(n || 0).toLocaleString("en-GB");
export const gbp = n => (n < 0 ? "-£" : "£") + num(Math.abs(Math.round(n)));
export const title = c => [c.make, c.model].filter(Boolean).join(" ") || "Untitled car";
export const monthYear = d => new Date(d + "T12:00:00").toLocaleDateString("en-GB", { month: "long", year: "numeric" });
export const shortDate = d => new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
export const daysSince = d => Math.max(0, Math.floor((Date.now() - new Date(d)) / 864e5));
export const daysUntil = d => Math.ceil((new Date(d + "T23:59:59") - Date.now()) / 864e5);
export const ago = d => {
  const m = Math.floor((Date.now() - new Date(d)) / 6e4);
  if (m < 1) return "just now";
  if (m < 60) return m + (m === 1 ? " minute" : " minutes") + " ago";
  if (m < 1440) { const h = Math.floor(m / 60); return h + (h === 1 ? " hour" : " hours") + " ago"; }
  const n = Math.floor(m / 1440);
  return n === 1 ? "yesterday" : n < 14 ? n + " days ago" : shortDate(d);
};
export const slugify = s => s.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60);
// Whole numbers the way people type them: "£3,495.00" is 3495, "about 84k" is 84000. Null when there's no number.
export const int = v => {
  const m = String(v ?? "").match(/(\d[\d,\s]*)(\.\d+)?\s*(k(?![a-z]))?/i); if (!m) return null;
  return Math.round(+(m[1].replace(/\D/g, "") + (m[2] || "")) * (m[3] ? 1000 : 1));
};
export const plural = (n, word) => `${n} ${word}${n === 1 ? "" : "s"}`;
export const isEmail = s => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s.trim());
// UK numbers to the format WhatsApp links need. Returns "" when it isn't a phone number.
export const waNumber = s => {
  let d = String(s).replace(/\(0\)/g, "").replace(/[^\d+]/g, "");
  if (d.startsWith("+")) d = d.slice(1); else if (d.startsWith("00")) d = d.slice(2); else if (d.startsWith("0")) d = "44" + d.slice(1); else if (/^7\d{9}$/.test(d)) d = "44" + d;
  return /^\d{10,15}$/.test(d) ? d : "";
};
export const waLink = (number, text) => "https://wa.me/" + waNumber(number) + (text ? "?text=" + encodeURIComponent(text) : "");
export const facts = c => [c.year, c.miles != null && num(c.miles) + " miles"].filter(Boolean).join(", ");
export const drive = c => [c.gearbox, c.fuel && (c.gearbox ? c.fuel.toLowerCase() : c.fuel)].filter(Boolean).join(" ");
