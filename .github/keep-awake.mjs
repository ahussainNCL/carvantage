import config from "../assets/js/config.js";
const { supabaseUrl: url, supabaseKey: key } = config;
if (!url || !key) { console.log("The site isn't connected to Supabase yet, so there's nothing to do."); process.exit(0); }
const r = await fetch(url.replace(/\/+$/, "") + "/rest/v1/settings?select=id", { headers: { apikey: key } });
console.log("Supabase answered", r.status);
if (!r.ok) process.exit(1);
