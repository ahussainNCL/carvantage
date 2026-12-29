// The only file you need to edit to connect the site. See README, "Set up".
export default {
  // From Supabase > Project Settings > API Keys. Both values are meant to be public.
  // Never put a key that starts with sb_secret_ (or says service_role) in here.
  supabaseUrl: "",
  supabaseKey: "",

  // Demo mode fills the site with sample cars and opens the admin with no login.
  // Changes stay in that one browser. Leave this false on the real site.
  demo: false,

  // Used until the settings saved in the admin have loaded, or if they can't be reached.
  details: {
    phone: "07834 850055",
    whatsapp: "447834850055",
    email: "sales@carvantage.uk",
    instagram: "carvantageuk",
    facebook: "carvantageuk",
    viewings: "By appointment, seven days a week.",
    notice: "",
    legal_name: "",
    legal_address: "",
    reviews: []
  }
};
