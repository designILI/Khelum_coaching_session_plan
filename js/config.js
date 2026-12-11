// Khelum Huddle settings.
// Leave these empty to run in demo mode: everything stays on this device, with sample people and data.
// The publishable (anon) key is meant to be public: row level security in supabase/schema.sql decides who sees what.
// Never put the secret (sb_secret_...) or service_role key here.
window.HUB_CONFIG = {
  SUPABASE_URL: "https://voeysxgcwmxamupiifzb.supabase.co",
  SUPABASE_ANON_KEY: "sb_publishable_dO69Xk9MDQJ2Z2zWnfadSA_bzzLmXyN",
  // phone alerts: the public half of the VAPID key pair (supabase/SETUP.md, step 8). The private half goes only in Supabase secrets.
  VAPID_PUBLIC_KEY: "",
};
