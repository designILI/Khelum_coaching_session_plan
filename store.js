// Local-first storage and sync for the Khelum planner.
// Everything is saved on the device at once; when a sync link is set and the
// device is online, changes are sent to the Khelum Google Sheet (server/Code.gs)
// and the coach's records from other devices come back.
{
const KEY = "khelum.db";
const uid = () => (crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36) + Math.random().toString(36).slice(2)).replace(/-/g, "").slice(0, 16);
const now = () => new Date().toISOString();
const DEFAULT_SYNC = { url: "", teamKey: "", headKey: "", lastSync: "", lastError: "" };

function blank() { return { v: 2, profile: null, groups: [], sessions: [], sync: { ...DEFAULT_SYNC }, dirty: {}, team: null }; }

function load() {
  let db;
  try { db = JSON.parse(localStorage.getItem(KEY) || "null"); } catch { db = null; }
  if (!db || db.v !== 2) {
    db = blank();
    // carry over plans saved by the first version of the planner
    try {
      const old = JSON.parse(localStorage.getItem("khelum.plans") || "[]");
      const prefs = JSON.parse(localStorage.getItem("khelum.prefs") || "{}");
      if (prefs.coach) db.profile = { id: uid(), name: prefs.coach, role: "coach", centre: prefs.group || "", phone: "", createdAt: now(), updatedAt: now() };
      for (const p of old) if (p && p.warm) db.sessions.push({ id: "s" + uid(), coachId: db.profile?.id || "", groupId: null, date: p.date || "", status: p.notes ? "done" : "planned", plan: p, attendance: {}, notes: p.notes || "", updatedAt: now(), deleted: false });
    } catch {}
  }
  db.sync = { ...DEFAULT_SYNC, ...(db.sync || {}) };
  db.dirty = db.dirty || {};
  return db;
}

const S = window.KStore = {
  db: load(),
  uid, now,
  listeners: [],
  onChange(fn) { this.listeners.push(fn); },
  emit() { this.listeners.forEach(f => { try { f(); } catch (e) { console.error(e); } }); },
  persist() { try { localStorage.setItem(KEY, JSON.stringify(this.db)); } catch (e) { console.warn("Could not save", e); } },

  // mark a record changed: saved now, synced later
  touch(kind, rec) {
    rec.updatedAt = now();
    if (kind !== "profile") rec.coachId = rec.coachId || this.db.profile?.id || "";
    const k = kind + ":" + rec.id; this.db.dirty[k] = (this.db.dirty[k] || 0) + 1;
    this.persist(); this.emit(); this.schedule();
  },
  saveProfile(p) { this.db.profile = Object.assign(this.db.profile || { id: uid(), createdAt: now() }, p); this.touch("profile", this.db.profile); },
  saveGroup(g) {
    if (!g.id) { g.id = "g" + uid(); this.db.groups.push(g); }
    this.touch("group", g); return g;
  },
  removeGroup(g) { g.deleted = true; this.touch("group", g); },
  groups() { return this.db.groups.filter(g => !g.deleted); },
  group(id) { return this.db.groups.find(g => g.id === id); },
  sessions() { return this.db.sessions.filter(s => !s.deleted); },
  session(id) { return this.db.sessions.find(s => s.id === id); },
  saveSession(s) {
    if (!this.db.sessions.includes(s)) this.db.sessions.push(s);
    this.touch("session", s); return s;
  },
  removeSession(s) { s.deleted = true; this.touch("session", s); },
  pending() { return Object.keys(this.db.dirty).length; },

  // ---------- sync ----------
  canSync() { return !!(this.db.sync.url && this.db.profile); },
  timer: 0, busy: false,
  schedule(ms = 2500) { clearTimeout(this.timer); if (this.canSync()) this.timer = setTimeout(() => this.syncNow(), ms); },

  async call(body) {
    // text/plain keeps this a "simple" request, which Google Apps Script accepts from any site
    const r = await fetch(this.db.sync.url, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(body) });
    if (!r.ok) throw new Error("Server answered " + r.status);
    const j = await r.json();
    if (!j.ok) throw new Error(j.error || "Sync refused");
    return j;
  },

  merge(kind, list, incoming) {
    for (const rec of incoming || []) {
      const cur = list.find(x => x.id === rec.id);
      if (!cur) list.push(rec);
      else if (!this.db.dirty[kind + ":" + rec.id] && (rec.updatedAt || "") > (cur.updatedAt || "")) Object.assign(cur, rec);
    }
  },

  async syncNow() {
    if (!this.canSync() || this.busy) return;
    if (!navigator.onLine) { this.emit(); return; }
    this.busy = true; this.emit();
    const db = this.db, sent = { ...db.dirty };
    const pick = kind => Object.keys(sent).filter(k => k.startsWith(kind + ":")).map(k => k.slice(kind.length + 1));
    try {
      const j = await this.call({
        action: "sync", key: db.sync.teamKey, since: db.sync.lastSync,
        coach: db.profile,
        groups: db.groups.filter(g => pick("group").includes(g.id)),
        sessions: db.sessions.filter(s => pick("session").includes(s.id)),
      });
      for (const k of Object.keys(sent)) if (db.dirty[k] === sent[k]) delete db.dirty[k];
      this.merge("group", db.groups, j.groups);
      this.merge("session", db.sessions, j.sessions);
      db.sync.lastSync = j.serverTime || now(); db.sync.lastError = "";
    } catch (e) {
      db.sync.lastError = String(e.message || e);
    } finally {
      this.busy = false; this.persist(); this.emit();
    }
  },

  // head coach: everything from every coach
  async fetchTeam() {
    const j = await this.call({ action: "team", key: this.db.sync.headKey || this.db.sync.teamKey });
    this.db.team = { coaches: j.coaches || [], groups: j.groups || [], sessions: j.sessions || [], at: now() };
    this.persist();
    return this.db.team;
  },

  // restore a coach's data on a new phone
  async restore(coachId) {
    const j = await this.call({ action: "restore", key: this.db.sync.teamKey, coachId });
    if (!j.coach) throw new Error("No coach with that code");
    this.db.profile = j.coach;
    this.merge("group", this.db.groups, j.groups);
    this.merge("session", this.db.sessions, j.sessions);
    this.db.sync.lastSync = j.serverTime || now();
    this.persist(); this.emit();
  },

  backup() { const { team, ...rest } = this.db; return JSON.stringify(rest); },
  importBackup(txt) {
    const d = JSON.parse(txt);
    if (!d || d.v !== 2) throw new Error("Not a Khelum backup");
    this.db = { ...blank(), ...d, team: null };
    for (const g of this.db.groups) this.db.dirty["group:" + g.id] = 1;
    for (const s of this.db.sessions) this.db.dirty["session:" + s.id] = 1;
    if (this.db.profile) this.db.dirty["profile:" + this.db.profile.id] = 1;
    this.persist(); this.emit(); this.schedule(500);
  },
};

addEventListener("online", () => S.schedule(500));
addEventListener("offline", () => S.emit());
setInterval(() => { if (S.pending() || Date.now() - Date.parse(S.db.sync.lastSync || 0) > 120000) S.schedule(0); }, 60000);
}
