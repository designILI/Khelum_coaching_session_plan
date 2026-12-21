// Khelum Huddle phone alerts: a Supabase Edge Function (Deno) that sends Web Push notifications.
// Two Database Webhooks call it on INSERT (set-up: supabase/SETUP.md, step 8):
//   messages      -> everyone in the programme except the sender gets "Name: message"
//   player_marks  -> when a moon brings a player to 3 (check in one-on-one) or 5 (talk to parents),
//                    the grid's coaches and the programme's drivers get an alert. The child's name never
//                    appears on the lock screen: only the grid, and tapping opens the player's page.
// Secrets: VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY, HOOK_SECRET (and optionally VAPID_SUBJECT).
// SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are provided by Supabase; never put them in the app.
import webpush from "npm:web-push@3.6.7";
import { createClient } from "npm:@supabase/supabase-js@2";

const env = (k: string) => Deno.env.get(k) || "";
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });
const APP = "https://designili.github.io/Khelum_coaching_session_plan/";

type Mark = { id: string; player_id: string; group_id: string; kind: string; created_at: string; author_id: string | null };
// same rule as the app (careOf in js/hub.js): 3 moons since the last follow-up -> check in; 5 since the last parent talk -> parents
export function careNeed(marks: Mark[]) {
  let sinceAny = 0, sinceParents = 0;
  for (const m of [...marks].sort((a, b) => a.created_at.localeCompare(b.created_at))) {
    if (m.kind === "moon") { sinceAny++; sinceParents++; }
    else if (m.kind === "checkin") sinceAny = 0;
    else if (m.kind === "parents") { sinceAny = 0; sinceParents = 0; }
  }
  return sinceParents >= 5 ? "parents" : sinceAny >= 3 ? "checkin" : null;
}

// the app asks for the public key (GET), so nobody has to paste it into js/config.js. Only the public half: it is meant to be public.
const CORS = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Methods": "GET, OPTIONS", "Access-Control-Allow-Headers": "authorization, apikey, x-client-info, content-type" };

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: CORS });
  if (req.method === "GET") return new Response(JSON.stringify({ publicKey: env("VAPID_PUBLIC_KEY") }), { headers: { ...CORS, "Content-Type": "application/json", "Cache-Control": "max-age=300" } });
  if (req.method !== "POST") return json({ error: "method" }, 405);
  const hook = env("HOOK_SECRET");
  if (!hook || req.headers.get("x-hook-secret") !== hook) return json({ error: "not_allowed" }, 401);
  if (!env("VAPID_PUBLIC_KEY") || !env("VAPID_PRIVATE_KEY")) return json({ error: "not_configured" }, 503);
  webpush.setVapidDetails(env("VAPID_SUBJECT") || APP, env("VAPID_PUBLIC_KEY"), env("VAPID_PRIVATE_KEY"));

  let ev: { type?: string; table?: string; record?: Record<string, unknown> };
  try { ev = await req.json(); } catch { return json({ error: "bad_json" }, 400); }
  const r = ev.record;
  if (ev.type !== "INSERT" || !r) return json({ skipped: "not an insert" });
  const db = createClient(env("SUPABASE_URL"), env("SUPABASE_SERVICE_ROLE_KEY"), { auth: { persistSession: false } });

  let to: string[] = [];
  let note: { title: string; body: string; url: string; tag: string };

  if (ev.table === "messages") {
    const pid = String(r.program_id), from = String(r.user_id);
    const [pr, mem, who] = await Promise.all([
      db.from("programs").select("name").eq("id", pid).single(),
      db.from("program_members").select("user_id").eq("program_id", pid),
      db.from("profiles").select("full_name").eq("id", from).single(),
    ]);
    to = (mem.data || []).map((m) => m.user_id).filter((u) => u !== from);
    const name = String(who.data?.full_name || "Someone").split(" ")[0];
    const text = String(r.body || "").replace(/^> .+\n/, "").replace(/\s+/g, " ").trim();
    note = { title: pr.data?.name || "Khelum Huddle", body: `${name}: ${text ? text.slice(0, 140) : "sent a file"}`, url: `#/chat/${pid}`, tag: `chat-${r.id}` };
  } else if (ev.table === "player_marks") {
    if (r.kind !== "moon") return json({ skipped: "only moons can raise an alert" });
    const { data: marks } = await db.from("player_marks").select("id,player_id,group_id,kind,created_at,author_id").eq("player_id", String(r.player_id));
    const all = (marks || []) as Mark[];
    const after = careNeed(all), before = careNeed(all.filter((m) => m.id !== r.id));
    if (!after || after === before) return json({ skipped: "no new step" });
    const { data: g } = await db.from("groups").select("name,program_id").eq("id", String(r.group_id)).single();
    if (!g) return json({ skipped: "no grid" });
    const [co, dr] = await Promise.all([
      db.from("group_coaches").select("user_id").eq("group_id", String(r.group_id)),
      db.from("program_members").select("user_id").eq("program_id", g.program_id).eq("role", "driver"),
    ]);
    to = [...new Set([...(co.data || []), ...(dr.data || [])].map((x) => x.user_id))].filter((u) => u !== r.author_id);
    note = after === "parents"
      ? { title: "Time to talk to parents", body: `A player in ${g.name} has had 5 tough days. Plan a calm talk with their parents.`, url: `#/pl/${r.player_id}`, tag: `care-${r.player_id}` }
      : { title: "Time for a check-in", body: `A player in ${g.name} has had 3 tough days. Plan a quiet one-on-one check-in.`, url: `#/pl/${r.player_id}`, tag: `care-${r.player_id}` };
  } else return json({ skipped: "table" });

  if (!to.length) return json({ sent: 0 });
  const { data: subs } = await db.from("push_subs").select("id,endpoint,p256dh,auth").in("user_id", to);
  let sent = 0;
  await Promise.all((subs || []).map(async (s) => {
    try {
      await webpush.sendNotification({ endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } }, JSON.stringify(note), { TTL: 60 * 60 * 24, urgency: "normal" });
      sent++;
    } catch (e) {
      // the phone unsubscribed or the browser dropped it: forget it
      const code = (e as { statusCode?: number }).statusCode;
      if (code === 404 || code === 410) await db.from("push_subs").delete().eq("id", s.id);
      else console.error("push failed", code, (e as Error).message);
    }
  }));
  return json({ sent });
});
