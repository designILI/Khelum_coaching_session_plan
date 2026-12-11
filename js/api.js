// Khelum Huddle data layer. Two backends share one interface:
//   live: Supabase (email code sign-in, Postgres with row level security, file storage, realtime chat)
//   demo: this device only, with sample people, so the app can be tried before Supabase is set up
// Both keep a copy of everything the person may see, so the app opens and works offline.
(() => {
const CFG = window.HUB_CONFIG || {};
const LANDING = location.hash; // read before supabase-js removes a sign-in link's tokens from the address
// tables added after launch: the app keeps working before the database is upgraded
const OPTIONAL = ["plan_words", "program_roles", "player_marks"];
const TABLES = ["profiles", "programs", "program_members", "groups", "group_coaches", "invites", "players", "sessions", "player_notes", "library_items", "plan_words", "program_roles", "player_marks"];
const uid = () => (crypto.randomUUID ? crypto.randomUUID() : "10000000-1000-4000-8000-100000000000".replace(/[018]/g, c => (c ^ crypto.getRandomValues(new Uint8Array(1))[0] & 15 >> c / 4).toString(16)));
const now = () => new Date().toISOString();
const jget = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const jset = (k, v) => localStorage.setItem(k, JSON.stringify(v));
const emptyDb = () => Object.fromEntries(TABLES.map(t => [t, []]));
const listeners = new Set();
const emit = (what) => listeners.forEach(f => { try { f(what); } catch (e) { console.error(e); } });
const safeName = n => String(n || "file").toLowerCase().replace(/[^a-z0-9.]+/g, "-").replace(/^-+|-+$/g, "").slice(-60) || "file";

// what one person may see: mirrors the policies in supabase/schema.sql (used by demo mode)
function visible(db, me) {
  const P = db.profiles.find(p => p.id === me);
  if (!P) return emptyDb();
  if (P.is_admin) return JSON.parse(JSON.stringify(db));
  const mine = db.program_members.filter(m => m.user_id === me);
  const member = pid => mine.some(m => m.program_id === pid);
  const driver = pid => mine.some(m => m.program_id === pid && m.role === "driver");
  const gp = gid => (db.groups.find(g => g.id === gid) || {}).program_id;
  const coaches = gid => db.group_coaches.some(c => c.group_id === gid && c.user_id === me);
  const canGroup = gid => driver(gp(gid)) || coaches(gid);
  const peers = new Set(db.program_members.filter(m => member(m.program_id)).map(m => m.user_id));
  const out = {
    profiles: db.profiles.filter(p => p.id === me || peers.has(p.id)),
    programs: db.programs.filter(p => member(p.id)),
    program_members: db.program_members.filter(m => member(m.program_id)),
    groups: db.groups.filter(g => driver(g.program_id) || coaches(g.id)),
    group_coaches: db.group_coaches.filter(c => member(gp(c.group_id))),
    invites: db.invites.filter(i => driver(i.program_id) || i.email === P.email),
    players: db.players.filter(x => canGroup(x.group_id)),
    sessions: db.sessions.filter(x => canGroup(x.group_id)),
    player_notes: db.player_notes.filter(x => canGroup(x.group_id)),
    player_marks: (db.player_marks || []).filter(x => canGroup(x.group_id)),
    library_items: db.library_items.slice(),
    plan_words: (db.plan_words || []).slice(),
    program_roles: (db.program_roles || []).filter(r => member(r.program_id)),
  };
  return JSON.parse(JSON.stringify(out));
}

// ---------------- demo backend ----------------
function demoBackend() {
  const KEY = "hub.demo", WHO = "hub.demo.user";
  let db = jget(KEY, null);
  if (!db || !db.v) { db = window.HubSeed(); jset(KEY, db); }
  TABLES.forEach(t => { db[t] = db[t] || []; }); // demo data saved by an older version lacks newer tables
  const save = () => jset(KEY, db);
  const me = () => localStorage.getItem(WHO);
  // files live in IndexedDB on this device
  const idb = new Promise(res => { const r = indexedDB.open("hub-files", 1); r.onupgradeneeded = () => r.result.createObjectStore("f"); r.onsuccess = () => res(r.result); r.onerror = () => res(null); });
  const urls = {};
  const finish = (table, row) => {
    // the same follow-ups the database triggers do
    if (table === "groups" && row.created_by && !db.group_coaches.some(c => c.group_id === row.id && c.user_id === row.created_by)) {
      const r = db.program_members.find(m => m.program_id === row.program_id && m.user_id === row.created_by);
      if (r && r.role === "coach") db.group_coaches.push({ id: uid(), group_id: row.id, user_id: row.created_by, created_at: now(), updated_at: now() });
    }
  };
  const chatKey = "hub.demo.chat", rxKey = "hub.demo.react";
  return {
    mode: "demo",
    people: () => db.profiles.map(p => ({ id: p.id, name: p.full_name, email: p.email, is_admin: p.is_admin })),
    async user() { const id = me(); const p = id && db.profiles.find(x => x.id === id); return p ? { id, email: p.email } : null; },
    async signInAs(id) { localStorage.setItem(WHO, id); await this.acceptInvites(); },
    async sendCode() { throw new Error("Demo mode has no email sign-in. Pick a person below."); },
    async verifyCode() { throw new Error("Demo mode"); },
    async signInPassword() { throw new Error("Demo mode has no passwords. Pick a person below."); },
    async setPassword() { throw new Error("Demo mode has no passwords."); },
    async signOut() { localStorage.removeItem(WHO); },
    async acceptInvites() {
      const P = db.profiles.find(p => p.id === me()); if (!P) return 0; let n = 0;
      for (const i of db.invites.filter(i => i.email === P.email && !i.accepted_at)) {
        const m = db.program_members.find(m => m.program_id === i.program_id && m.user_id === P.id);
        if (m) { if (i.role === "driver") m.role = "driver"; } else db.program_members.push({ id: uid(), program_id: i.program_id, user_id: P.id, role: i.role, created_at: now(), updated_at: now() });
        if (i.group_id && !db.group_coaches.some(c => c.group_id === i.group_id && c.user_id === P.id)) db.group_coaches.push({ id: uid(), group_id: i.group_id, user_id: P.id, created_at: now(), updated_at: now() });
        if (!P.full_name && i.full_name) P.full_name = i.full_name;
        if (!P.phone && i.phone) P.phone = i.phone;
        (db.program_roles || []).filter(r => r.program_id === i.program_id && !r.user_id && (r.email || "").toLowerCase() === P.email).forEach(r => r.user_id = P.id);
        i.accepted_at = now(); n++;
      }
      save(); return n;
    },
    async load() { return visible(db, me()); },
    cached() { return visible(db, me()); },
    pending: () => 0,
    mirror() {},
    async insert(table, row) {
      row = { id: uid(), created_at: now(), updated_at: now(), ...row };
      if ("created_by" in row || ["programs", "groups", "sessions", "library_items", "plan_words", "program_roles"].includes(table)) row.created_by = row.created_by || me();
      if (table === "invites") row.email = String(row.email).trim().toLowerCase();
      db[table].push(row); finish(table, row);
      save(); emit("data"); return row;
    },
    async update(table, id, patch) {
      const r = db[table].find(x => x.id === id); if (!r) return;
      Object.assign(r, patch, { updated_at: now() }); save(); emit("data"); return r;
    },
    async remove(table, id) {
      const r = db[table].find(x => x.id === id);
      db[table] = db[table].filter(x => x.id !== id);
      if (table === "program_members" && r) { const gs = db.groups.filter(g => g.program_id === r.program_id).map(g => g.id); db.group_coaches = db.group_coaches.filter(c => !(c.user_id === r.user_id && gs.includes(c.group_id))); }
      if (table === "groups") ["players", "sessions", "player_notes", "player_marks", "group_coaches"].forEach(t => db[t] = db[t].filter(x => x.group_id !== id));
      if (table === "players") { db.player_notes = db.player_notes.filter(n => n.player_id !== id); db.player_marks = db.player_marks.filter(n => n.player_id !== id); }
      save(); emit("data");
    },
    async upload(path, file) {
      const d = await idb; if (d) await new Promise((res, rej) => { const t = d.transaction("f", "readwrite"); t.objectStore("f").put(file, path); t.oncomplete = res; t.onerror = () => rej(t.error); });
      return { path, name: file.name, type: file.type, size: file.size };
    },
    async fileUrl(path) {
      if (urls[path]) return urls[path];
      if (/^(img\/|https?:|data:)/.test(path)) return path;
      const d = await idb; if (!d) return "";
      const blob = await new Promise(res => { const r = d.transaction("f").objectStore("f").get(path); r.onsuccess = () => res(r.result); r.onerror = () => res(null); });
      return blob ? (urls[path] = URL.createObjectURL(blob)) : "";
    },
    async chatList(pid) { return jget(chatKey, window.HubSeedChat ? window.HubSeedChat(db) : []).filter(m => m.program_id === pid); },
    async chatSend(msg) {
      const all = jget(chatKey, window.HubSeedChat ? window.HubSeedChat(db) : []);
      const m = { id: uid(), created_at: now(), user_id: me(), ...msg }; all.push(m); jset(chatKey, all); emit({ chat: m }); return m;
    },
    async chatRemove(id) { jset(chatKey, jget(chatKey, window.HubSeedChat ? window.HubSeedChat(db) : []).filter(m => m.id !== id)); },
    chatSubscribe() { return () => {}; },
    // emoji reactions: kept on this device in demo mode
    async reactList(pid) { return jget(rxKey, []).filter(r => r.program_id === pid); },
    async reactAdd(pid, mid, emoji) { const all = jget(rxKey, []); if (!all.some(r => r.message_id === mid && r.user_id === me() && r.emoji === emoji)) all.push({ id: uid(), program_id: pid, message_id: mid, user_id: me(), emoji, created_at: now() }); jset(rxKey, all); },
    async reactRemove(pid, mid, emoji) { jset(rxKey, jget(rxKey, []).filter(r => !(r.message_id === mid && r.user_id === me() && r.emoji === emoji))); },
    reactSubscribe() { return () => {}; },
    // messages from others since a time, across programmes: for the unread badge
    async chatRecent(pids, since) { return jget(chatKey, window.HubSeedChat ? window.HubSeedChat(db) : []).filter(m => pids.includes(m.program_id) && m.created_at > since && m.user_id !== me()); },
    inboxSubscribe() { return () => {}; },
    async pushSave() {}, async pushDrop() {},
    async aiPlan() { const e = new Error("The AI helper needs the live app. Showing suggestions from the Khelum library."); e.code = "off"; throw e; },
    reset() { localStorage.removeItem(KEY); localStorage.removeItem(chatKey); localStorage.removeItem(rxKey); localStorage.removeItem(WHO); },
  };
}

// ---------------- live backend (Supabase) ----------------
function liveBackend() {
  const sb = window.supabase.createClient(CFG.SUPABASE_URL, CFG.SUPABASE_ANON_KEY, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true, flowType: "implicit" } });
  // the sign-in email can carry a link as well as a code: the link brings people back here already signed in
  const CACHE = "hub.cache", OUT = "hub.outbox";
  let cache = jget(CACHE, null) || emptyDb();
  let outbox = jget(OUT, []);
  let flushing = null;
  const urls = {};
  const keep = () => { jset(CACHE, cache); jset(OUT, outbox); };
  const netErr = e => !navigator.onLine || /fetch|network|timeout|load failed/i.test(String(e && (e.message || e)));
  const applyLocal = (op) => {
    const t = cache[op.table] = cache[op.table] || [];
    if (op.op === "insert") { if (!t.some(r => r.id === op.row.id)) t.push(op.row); }
    else if (op.op === "update") { const r = t.find(x => x.id === op.id); if (r) Object.assign(r, op.patch); }
    else if (op.op === "delete") cache[op.table] = t.filter(x => x.id !== op.id);
  };
  async function run(op) {
    const q = sb.from(op.table);
    const strip = r => Object.fromEntries(Object.entries(r).filter(([k]) => !["created_at", "updated_at"].includes(k)));
    const { error } = op.op === "insert" ? await q.insert(strip(op.row))
      : op.op === "update" ? await q.update(op.patch).eq("id", op.id)
      : await q.delete().eq("id", op.id);
    if (error) throw error;
  }
  async function flush() {
    if (flushing) return flushing;
    flushing = (async () => {
      while (outbox.length && navigator.onLine) {
        const op = outbox[0];
        try { await run(op); outbox.shift(); keep(); }
        catch (e) {
          if (netErr(e)) break;
          outbox.shift(); keep(); emit({ error: `Not saved: ${e.message || e}` });
        }
      }
      emit("sync");
    })().finally(() => { flushing = null; });
    return flushing;
  }
  async function push(op) {
    applyLocal(op); outbox.push(op); keep(); emit("data");
    await flush();
  }
  window.addEventListener("online", () => flush().then(() => api.load().then(() => emit("data"))));
  let me = null;
  const api = {
    mode: "live",
    sb,
    async user() {
      const { data } = await sb.auth.getSession();
      const u = data && data.session && data.session.user;
      me = u ? { id: u.id, email: u.email } : (navigator.onLine ? null : jget("hub.me", null));
      if (u) jset("hub.me", me);
      return me;
    },
    async sendCode(email) {
      const { error } = await sb.auth.signInWithOtp({ email: email.trim().toLowerCase(), options: { shouldCreateUser: true, emailRedirectTo: location.origin + location.pathname } });
      if (error) throw error;
    },
    async signInPassword(email, password) {
      const { error } = await sb.auth.signInWithPassword({ email: email.trim().toLowerCase(), password });
      if (error) throw new Error(/invalid login/i.test(error.message) ? "Email or password is not right." : error.message);
      await this.acceptInvites();
    },
    async setPassword(password) { const { error } = await sb.auth.updateUser({ password }); if (error) throw error; },
    async verifyCode(email, code) {
      const { error } = await sb.auth.verifyOtp({ email: email.trim().toLowerCase(), token: code.trim(), type: "email" });
      if (error) throw error;
      await this.acceptInvites();
    },
    async signOut() {
      await sb.auth.signOut().catch(() => {});
      ["hub.me", CACHE, OUT].forEach(k => localStorage.removeItem(k)); cache = emptyDb(); outbox = [];
    },
    async acceptInvites() { const { data, error } = await sb.rpc("accept_invites"); if (error) throw error; return data; },
    cached: () => JSON.parse(JSON.stringify(cache)),
    pending: () => outbox.length,
    // show a row the database creates by itself (for example a trigger) before the next refresh
    mirror(table, row) { (cache[table] = cache[table] || []).push(row); keep(); },
    async load() {
      if (!navigator.onLine) return this.cached();
      await flush();
      try {
        // Supabase returns at most 1000 rows per request by default, so read each table in pages
        const all = async t => { let out = []; for (let i = 0; ; i += 1000) { const { data, error } = await sb.from(t).select("*").order("id").range(i, i + 999); if (error) { if (OPTIONAL.includes(t) && !netErr(error)) return []; throw error; } out = out.concat(data); if (data.length < 1000) return out; } };
        const res = await Promise.all(TABLES.map(all));
        const fresh = Object.fromEntries(TABLES.map((t, i) => [t, res[i]]));
        // keep changes still waiting to be sent on top of what the server returned
        cache = fresh; outbox.forEach(applyLocal); keep();
      } catch (e) { if (!netErr(e)) emit({ error: e.message || String(e) }); }
      return this.cached();
    },
    async insert(table, row) {
      row = { id: uid(), ...row, created_at: now(), updated_at: now() };
      if (["programs", "groups", "sessions", "library_items", "plan_words", "program_roles"].includes(table)) row.created_by = row.created_by || (me && me.id);
      if (table === "invites") row.email = String(row.email).trim().toLowerCase();
      await push({ op: "insert", table, row }); return row;
    },
    async update(table, id, patch) { await push({ op: "update", table, id, patch: { ...patch } }); },
    async remove(table, id) { await push({ op: "delete", table, id }); },
    async upload(path, file) {
      if (!navigator.onLine) throw new Error("You are offline. Files can be added once you are back online.");
      const { error } = await sb.storage.from("media").upload(path, file, { contentType: file.type || "application/octet-stream", upsert: false });
      if (error) throw error;
      return { path, name: file.name, type: file.type, size: file.size };
    },
    async fileUrl(path) {
      if (/^(img\/|https?:|data:)/.test(path)) return path;
      const c = urls[path]; if (c && c.until > Date.now()) return c.url;
      const { data, error } = await sb.storage.from("media").createSignedUrl(path, 3600);
      if (error) return "";
      urls[path] = { url: data.signedUrl, until: Date.now() + 50 * 60e3 }; return data.signedUrl;
    },
    async chatList(pid) {
      const { data, error } = await sb.from("messages").select("*").eq("program_id", pid).order("created_at", { ascending: false }).limit(200);
      if (error) throw error; return data.reverse();
    },
    async chatSend(msg) {
      const row = { id: uid(), ...msg, user_id: me.id };
      const { error } = await sb.from("messages").insert(row); if (error) throw error;
      return { ...row, created_at: now() };
    },
    async chatRemove(id) { const { error } = await sb.from("messages").delete().eq("id", id); if (error) throw error; },
    chatSubscribe(pid, cb) {
      const ch = sb.channel("chat-" + pid).on("postgres_changes", { event: "INSERT", schema: "public", table: "messages", filter: "program_id=eq." + pid }, p => cb(p.new)).subscribe();
      return () => sb.removeChannel(ch);
    },
    // emoji reactions; [] when the table is not there yet (schema.sql not re-run)
    async reactList(pid) {
      const { data, error } = await sb.from("message_reactions").select("id,message_id,user_id,emoji").eq("program_id", pid).limit(5000);
      if (error) { console.warn("reactions", error.message); return []; } return data;
    },
    async reactAdd(pid, mid, emoji) {
      const { error } = await sb.from("message_reactions").insert({ id: uid(), program_id: pid, message_id: mid, user_id: me.id, emoji });
      if (error && error.code !== "23505") throw new Error(/message_reactions/.test(error.message) ? "Reactions need the latest database set-up: ask your admin to re-run schema.sql." : error.message);
    },
    async reactRemove(pid, mid, emoji) {
      const { error } = await sb.from("message_reactions").delete().eq("message_id", mid).eq("user_id", me.id).eq("emoji", emoji); if (error) throw error;
    },
    // any change: the caller reloads the list. Deletes can't be filtered by programme, so those come for every programme with only an id
    reactSubscribe(pid, cb) {
      const ch = sb.channel("react-" + pid)
        .on("postgres_changes", { event: "INSERT", schema: "public", table: "message_reactions", filter: "program_id=eq." + pid }, () => cb())
        .on("postgres_changes", { event: "DELETE", schema: "public", table: "message_reactions" }, p => cb(p.old && p.old.id))
        .subscribe();
      return () => sb.removeChannel(ch);
    },
    async chatRecent(pids, since) {
      if (!pids.length || !navigator.onLine) return [];
      const { data, error } = await sb.from("messages").select("id,program_id,user_id,body,file,created_at").in("program_id", pids).gt("created_at", since).neq("user_id", me.id).order("created_at", { ascending: false }).limit(500);
      if (error) throw error; return data;
    },
    // one channel for everything that should reach this person while the app is open: new chat messages and stars or moons
    inboxSubscribe(cb) {
      const ch = sb.channel("inbox-" + (me && me.id))
        .on("postgres_changes", { event: "INSERT", schema: "public", table: "messages" }, p => cb({ chat: p.new }))
        .on("postgres_changes", { event: "INSERT", schema: "public", table: "player_marks" }, p => cb({ mark: p.new }))
        .subscribe();
      return () => sb.removeChannel(ch);
    },
    // phone alerts (Web Push): the notify Edge Function sends to every subscription saved here
    async pushSave(sub) {
      const { error } = await sb.from("push_subs").upsert({ user_id: me.id, endpoint: sub.endpoint, p256dh: sub.keys.p256dh, auth: sub.keys.auth, agent: navigator.userAgent.slice(0, 160) }, { onConflict: "endpoint" });
      if (error) throw error;
    },
    async pushDrop(endpoint) { await sb.from("push_subs").delete().eq("endpoint", endpoint); },
  };
  // AI session helper: the plan-helper Edge Function holds the Anthropic key, never this app (see supabase/SETUP.md)
  api.aiPlan = async body => {
    if (!navigator.onLine) { const e = new Error("You are offline. Showing suggestions from the Khelum library."); e.code = "off"; throw e; }
    const { data, error } = await sb.functions.invoke("plan-helper", { body });
    if (error) {
      const res = error.context, status = res && res.status;
      let msg = ""; try { msg = (await res.json()).error || ""; } catch {}
      const e = new Error(msg || error.message || "The AI helper did not answer.");
      // not deployed yet, or no key saved: fall back quietly to library suggestions
      e.code = status === 404 || msg === "not_configured" ? "off" : "fail";
      if (e.code === "off") e.message = "The AI helper is not switched on yet. Showing suggestions from the Khelum library.";
      throw e;
    }
    if (data.result && data.web) data.result._web = data.web; // looked online: used, none, failed or off
    return data.result;
  };
  sb.auth.onAuthStateChange((ev) => { if (ev === "SIGNED_OUT") emit("signedout"); if (ev === "SIGNED_IN") emit("signedin"); });
  setInterval(() => { if (outbox.length) flush(); }, 30e3);
  return api;
}

const live = !!(CFG.SUPABASE_URL && CFG.SUPABASE_ANON_KEY && window.supabase);
const api = live ? liveBackend() : demoBackend();
api.on = f => (listeners.add(f), () => listeners.delete(f));
api.landing = LANDING;
api.uid = uid;
api.safeName = safeName;
api.visible = visible;
window.HubAPI = api;
})();
