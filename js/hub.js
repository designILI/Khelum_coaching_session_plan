// Khelum Huddle app: screens and actions. Data comes from js/api.js (window.HubAPI).
(() => {
const API = window.HubAPI, K = window.KHELUM, BUILT = window.KHELUM_ACTIVITIES || [];
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const view = $("#view");

// ---------- words ----------
// age bands a grid can mix freely; stored in groups.age_group as a comma list ("U8,U10"), empty = any age
const AGES = ["U6", "U8", "U10", "U12", "U14", "U16", "U18", "Adults"];
const AGE_LABEL = { U6: "U6", U8: "U8", U10: "U10", U12: "U12", U13: "U13", U14: "U14", U15: "U15", U16: "U16", U17: "U17", U18: "U18", Adults: "Adults" };
const agesOf = g => String((g && g.age_group) || "").split(",").map(x => x.trim()).filter(Boolean);
const ageText = g => agesOf(g).map(a => AGE_LABEL[a] || a).join(", ") || "All ages";
const gridTags = g => `<span class="meta">${[ageText(g), g.grade, GENDERS[g.gender], cap(g.level)].filter(Boolean).map(esc).join(" · ")}</span>`;
const LEVELS = ["beginner", "foundation", "advanced"];
const GENDERS = { boys: "Boys", girls: "Girls", mixed: "Mixed" };
const PGENDER = { male: "Boy", female: "Girl", other: "Other" };
const KINDS = { onboarding: "Onboarding", training: "Training", gameday: "Game day" };
const STATUS = { unplanned: "Not planned", planned: "Planned", done: "Done", cancelled: "Cancelled" };
const ROLE = { admin: "Admin", driver: "Driver", coach: "Grid coach" };
const ROLE_LOOK = { admin: ["star", "var(--grape)"], driver: ["flag", "var(--cone)"], coach: ["cone", "var(--pitch)"], none: ["user", "var(--mute)"] };
const cap = s => s ? s[0].toUpperCase() + s.slice(1) : "";

// ---------- icons: simple line drawings, 24 x 24 ----------
const ICONS = {
  copy: '<rect x="8" y="8" width="12" height="12" rx="2.5"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>',
  more: '<circle cx="5.5" cy="12" r="1.7" fill="currentColor"/><circle cx="12" cy="12" r="1.7" fill="currentColor"/><circle cx="18.5" cy="12" r="1.7" fill="currentColor"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.6 2.6 3.8 5.6 3.8 9s-1.2 6.4-3.8 9c-2.6-2.6-3.8-5.6-3.8-9S9.4 5.6 12 3z"/>',
  bell: '<path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15z"/><path d="M10 20.5a2 2 0 0 0 4 0"/>',
  moon: '<path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/>',
  home: '<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z"/>',
  users: '<circle cx="9" cy="8" r="3.2"/><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6"/><circle cx="17" cy="9" r="2.5"/><path d="M16 14.2c2.9.2 5 2.6 5 5.8"/>',
  book: '<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 21V5M8 7h7M8 11h7"/>',
  chat: '<path d="M4 5h16v11H9l-5 4z"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.4 3.6-8 8-8s8 3.6 8 8"/>',
  plus: '<path d="M12 5v14M5 12h14"/>', minus: '<path d="M5 12h14"/>',
  mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3M8 21h8"/>',
  spark: '<path d="M11 3l1.9 5.1L18 10l-5.1 1.9L11 17l-1.9-5.1L4 10l5.1-1.9z"/><path d="M18.5 14.5l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8z"/>',
  edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M14 6l4 4"/>',
  trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',
  share: '<circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="6" r="2.5"/><circle cx="18" cy="18" r="2.5"/><path d="M8.2 10.8l7.6-3.6M8.2 13.2l7.6 3.6"/>',
  check: '<path d="M4 12.5l5 5L20 6.5"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>',
  cal: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  upload: '<path d="M12 16V4M7 9l5-5 5 5M4 16v4h16v-4"/>',
  camera: '<path d="M4 8h3l2-3h6l2 3h3v12H4z"/><circle cx="12" cy="13.5" r="3.5"/>',
  swap: '<path d="M4 9h15l-4-4M20 15H5l4 4"/>',
  up: '<path d="M12 19V5M6 11l6-6 6 6"/>', down: '<path d="M12 5v14M6 13l6 6 6-6"/>',
  search: '<circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.3-4.3"/>',
  prev: '<path d="M19 12H5M11 6l-6 6 6 6"/>', next: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5"/>',
  shield: '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/>',
  attack: '<circle cx="8" cy="16" r="5"/><path d="M13 11l7-7M14 4h6v6"/>',
  ball: '<circle cx="12" cy="12" r="9"/><path d="M12 7.5l4 2.9-1.5 4.6h-5L8 10.4z"/><path d="M12 3v4.5M16 10.4l4.3-1.4M14.5 15l2.7 3.7M9.5 15l-2.7 3.7M8 10.4L3.7 9"/>',
  flag: '<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>',
  bulb: '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-4 10.5c.7.7 1 1.5 1 2.5h6c0-1 .3-1.8 1-2.5A6 6 0 0 0 12 3z"/>',
  ask: '<path d="M4 4h16v12H10l-5 4v-4H4z"/><path d="M10 8.5a2 2 0 1 1 2.8 1.8c-.5.3-.8.7-.8 1.2M12 13.5h.01"/>',
  list: '<path d="M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01"/>',
  heart: '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>',
  star: '<path d="M12 3l2.7 5.6 6.1.8-4.5 4.3 1.1 6.1L12 17l-5.4 2.8 1.1-6.1-4.5-4.3 6.1-.8z"/>',
  trophy: '<path d="M8 4h8v5a4 4 0 0 1-8 0zM8 6H4v1a3 3 0 0 0 4 3M16 6h4v1a3 3 0 0 1-4 3M12 13v4M8 21h8M9.5 17h5v4"/>',
  hello: '<circle cx="12" cy="12" r="9"/><path d="M8.5 14a4 4 0 0 0 7 0M9 9.5h.01M15 9.5h.01"/>',
  cone: '<path d="M10 4h4l4.5 14h-13z"/><path d="M8 11h8M3 20h18"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  file: '<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4"/>',
  refresh: '<path d="M20 11a8 8 0 1 0-2.3 5.7M20 5v6h-6"/>',
  lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',
  present: '<circle cx="9" cy="8" r="3.2"/><path d="M3 20c0-3.3 2.7-6 6-6 1.6 0 3 .6 4.1 1.6"/><path d="M15 17l2 2 4-4"/>',
  out: '<path d="M15 4h4v16h-4M10 8l-4 4 4 4M6 12h10"/>',
  clip: '<path d="M20 11l-8.5 8.5a5 5 0 0 1-7-7L13 4a3.5 3.5 0 0 1 5 5l-8.5 8.5a2 2 0 0 1-3-3L14 7"/>',
  send: '<path d="M4 12l16-8-6 16-3-7z"/>',
  stop: '<rect x="7" y="7" width="10" height="10" rx="2"/>',
  pin: '<path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.3"/>',
  phone: '<path d="M5 4h3.5l1.8 4.6-2.3 1.5a11 11 0 0 0 5.9 5.9l1.5-2.3L20 15.5V19a1 1 0 0 1-1 1A15 15 0 0 1 4 5a1 1 0 0 1 1-1z"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3.5 6.5l8.5 6 8.5-6"/>',
  ear: '<path d="M7 9a5 5 0 0 1 10 0c0 3-3 4-3 7a3 3 0 0 1-5.5 1.6"/><path d="M10 9.5a2 2 0 0 1 4 0"/>',
};
const ico = (n, c = "") => `<svg class="i ${c}" viewBox="0 0 24 24" aria-hidden="true">${ICONS[n] || ""}</svg>`;
// a heading with a round colour badge; text must already be escaped
const hd = (icon, text, c = "var(--pitch)", tagn = "h2", cls = "hd") => `<${tagn} class="${cls}"><span class="badge" style="--c:${c}">${ico(icon)}</span>${text}</${tagn}>`;
const KIND_ICO = { onboarding: ["hello", "var(--sky)"], training: ["cone", "var(--pitch)"], gameday: ["trophy", "var(--cone)"] };
const STATUS_ICO = { unplanned: "clock", planned: "list", done: "check", cancelled: "x" };
const LIFE_ICO = { Teamwork: "users", Focus: "target", Respect: "heart", Communication: "chat", Leadership: "flag", "Emotional Control": "hello" };

// ---------- dates (local time) ----------
const DN = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"], MN = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const ds = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const pd = s => { const [y, m, d] = String(s).split("-").map(Number); return new Date(y, (m || 1) - 1, d || 1); };
const today = () => ds(new Date());
const addDays = (s, n) => { const d = pd(s); d.setDate(d.getDate() + n); return ds(d); };
const monday = s => addDays(s, -((pd(s).getDay() + 6) % 7));
const nice = s => { if (!s) return ""; const d = pd(s); return `${DN[d.getDay()]} ${d.getDate()} ${MN[d.getMonth()]}`; };
const niceY = s => { if (!s) return ""; const d = pd(s); return `${d.getDate()} ${MN[d.getMonth()]} ${d.getFullYear()}`; };
const when = s => s === today() ? "Today" : s === addDays(today(), 1) ? "Tomorrow" : s === addDays(today(), -1) ? "Yesterday" : nice(s);
const hm = iso => { const d = new Date(iso); return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`; };
const stamp = iso => { const d = new Date(iso); return `${when(ds(d))}, ${hm(iso)}`; };
const sizeOf = n => n > 1048576 ? `${(n / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(n / 1024))} KB`;

// ---------- state ----------
let ME = null, DB = null, ROUTE = [], chatOff = null, reactOff = null;
const prof = id => (DB.profiles.find(p => p.id === id) || { full_name: "Someone", email: "" });
const nameOf = id => prof(id).full_name || prof(id).email || "Someone";
const initials = id => (nameOf(id).split(/\s+/).map(w => w[0]).join("").slice(0, 2) || "?").toUpperCase();
const myProfile = () => DB.profiles.find(p => p.id === ME.id) || { id: ME.id, email: ME.email, full_name: "", is_admin: false };
const isAdmin = () => !!myProfile().is_admin;
const roleIn = pid => isAdmin() ? "admin" : ((DB.program_members.find(m => m.program_id === pid && m.user_id === ME.id) || {}).role || null);
const isDriver = pid => isAdmin() || roleIn(pid) === "driver";
const myPrograms = all => DB.programs.filter(p => (isAdmin() || roleIn(p.id)) && (all || !p.archived)).sort((a, b) => (b.start_date || "").localeCompare(a.start_date || ""));
const group = id => DB.groups.find(g => g.id === id);
const program = id => DB.programs.find(p => p.id === id);
const liveGroup = gid => { const g = group(gid), pr = g && program(g.program_id); return !!pr && !pr.archived; };
const progStatus = p => p.archived ? "archived" : p.start_date && p.start_date > today() ? "upcoming" : p.end_date && p.end_date < today() ? "past" : "running";
const PSTAT = { running: ["Running now", "var(--pitch)", "sun"], upcoming: ["Coming up", "var(--sky)", "cal"], past: ["Finished", "var(--amber)", "flag"], archived: ["Archived", "#8a93a3", "file"] };
const statusTag = p => { const [l, c, i] = PSTAT[progStatus(p)]; return `<span class="rolebadge sm" style="--c:${c}">${ico(i)}${l}</span>`; };
const coachesOf = gid => DB.group_coaches.filter(c => c.group_id === gid).map(c => c.user_id);
const iCoach = gid => coachesOf(gid).includes(ME.id);
const canEdit = gid => { const g = group(gid); return !!g && (isDriver(g.program_id) || iCoach(gid)); };
const myGroups = () => DB.groups.filter(g => iCoach(g.id) && liveGroup(g.id));
const playersOf = gid => DB.players.filter(p => p.group_id === gid && p.active !== false).sort((a, b) => a.full_name.localeCompare(b.full_name));
const sessionsOf = gid => DB.sessions.filter(s => s.group_id === gid).sort((a, b) => (a.date + a.start_time).localeCompare(b.date + b.start_time));
const numberOf = s => { const list = sessionsOf(s.group_id).filter(x => x.status !== "cancelled"); return { n: list.findIndex(x => x.id === s.id) + 1, of: list.length }; };
const present = s => Object.values(s.attendance || {}).filter(Boolean).length;

// ---------- library: built-in drills + items people uploaded ----------
const custom = it => ({ id: "lib:" + it.id, title: it.title, kind: it.kind || "Technical", categories: it.categories || [], ages: it.ages || [], minutes: it.minutes || 15,
  equipment: it.equipment || [], instructions: it.instructions || [], coaching: it.coaching || [], progression: [], images: [], files: it.files || [], custom: true, row: it });
const allActs = () => [...BUILT, ...FXACTS, ...DB.library_items.map(custom)];
const act = id => allActs().find(a => a.id === id);

// ---------- session planner ----------
// the drill library is tagged U8, U10, U12, U13: plan for the youngest band in the grid
const planAge = a => {
  const order = ["U6", "U8", "U10", "U12", "U13", "U14", "U15", "U16", "U17", "U18", "Adults"];
  const list = String(a || "").split(",").map(x => x.trim()).filter(x => order.includes(x)).sort((x, y) => order.indexOf(x) - order.indexOf(y));
  const y = list[0] || "U10";
  return ["U6", "U8"].includes(y) ? "U8" : ["U10", "U12"].includes(y) ? y : "U13";
};
const young = a => ["U8", "U10"].includes(planAge(a));
const TOPICS = Object.keys(K.topics);
function topicBits(p) {
  const t = K.topics[p.topic] || K.topics.Teamwork;
  p.questions = (young(p.age) ? t.young : t.older).slice(0, planAge(p.age) === "U8" ? 2 : 3);
  p.takeaway = t.takeaway;
}
const rnd = k => { let h = 2166136261; for (const c of k) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return (h >>> 0) / 4294967296; };
function candidates(slot, p, seed) {
  const yg = young(p.age), inTheme = a => a.categories.includes(p.theme), age = planAge(p.age);
  return allActs().filter(a => a.ages.includes(age)).map(a => {
    let s = seed ? rnd(seed + a.id) : Math.random();
    if (slot === "warm") {
      if (!(a.kind === "Warm-up" || a.kind === "Fun Game")) return null;
      s += (a.kind === "Warm-up" ? 2 : 0) + (inTheme(a) ? 3 : 0);
    } else {
      if (a.kind === "Warm-up" && !inTheme(a)) return null;
      s += (inTheme(a) ? 6 : 0) + (a.kind === "Technical" ? (yg ? 0 : 2) : (yg ? 2 : 0));
    }
    return { a, s };
  }).filter(Boolean).sort((x, y) => y.s - x.s).map(x => x.a);
}
function newPlan(s, full) {
  const g = group(s.group_id) || {};
  const old = s.plan || {};
  const p = { topic: old.topic || "Teamwork", theme: old.theme || "Ball Mastery", length: old.length || 60, age: g.age_group || "U10", warm: [], core: [] };
  p.refMin = planAge(p.age) === "U8" ? 5 : 10; p.closeMin = 5; topicBits(p);
  if (full) {
    const warmMin = p.length <= 45 ? 10 : 15, coreMin = p.length - warmMin - p.refMin - p.closeMin;
    const w = candidates("warm", p)[0]; if (w) p.warm.push({ id: w.id, title: w.title, min: warmMin });
    const n = coreMin >= 30 ? 2 : 1, used = p.warm.map(x => x.id);
    for (let i = 0; i < n; i++) { const c = candidates("core", p).find(a => !used.includes(a.id)); if (c) { used.push(c.id); p.core.push({ id: c.id, title: c.title, min: 0 }); } }
    const each = Math.max(5, Math.round(coreMin / Math.max(1, p.core.length) / 5) * 5);
    p.core.forEach((c, i) => c.min = i === p.core.length - 1 ? Math.max(5, coreMin - each * (p.core.length - 1)) : each);
  }
  delete p.age; return p;
}
const planMinutes = p => [...(p.warm || []), ...(p.core || [])].reduce((t, x) => t + (x.min || 0), 0) + (p.refMin || 0) + (p.closeMin || 0);
const hasPlan = s => !!(s.plan && ((s.plan.warm || []).length + (s.plan.core || []).length)) || (s.attachments || []).length > 0;

// ---------- small UI helpers ----------
// a short message; with an undo function it carries an Undo button for a few seconds instead of asking "Are you sure?" first
// chat deletes wait out the undo window; leaving the page sends them at once
const PENDING_DEL = {};
addEventListener("pagehide", () => Object.values(PENDING_DEL).forEach(t => { clearTimeout(t); t.run(); }));
function undoToast(msg, undo) {
  const t = $("#toast"); t.innerHTML = `<span>${esc(msg)}</span><button type="button" class="undo">Undo</button>`; t.classList.add("on", "act");
  clearTimeout(toast.h); const hide = () => t.classList.remove("on", "act");
  t.querySelector(".undo").onclick = async () => { clearTimeout(toast.h); hide(); try { await undo(); toast("Undone"); } catch (e) { toast(e.message || String(e)); } };
  toast.h = setTimeout(hide, 7000);
}
function toast(msg, long) { const t = $("#toast"); t.classList.remove("act"); t.textContent = msg; t.classList.add("on"); clearTimeout(toast.h); toast.h = setTimeout(() => t.classList.remove("on"), long || msg.length > 50 ? 4500 : 2000); }
function modal(html, mount) {
  const d = $("#dlg"); d.innerHTML = `<div class="dlg">${html}</div>`;
  if (!d.open) d.showModal(); d.scrollTop = 0;
  const f = d.querySelector("input:not([type=hidden]):not([type=checkbox]),select,textarea"); if (f && !matchMedia("(pointer:coarse)").matches) f.focus();
  mount && mount(d); return d;
}
const closeModal = () => { const d = $("#dlg"); if (d.open) d.close(); };
const dhead = (title, sub) => `<div class="dh"><div><h2>${esc(title)}</h2>${sub ? `<p class="mute">${sub}</p>` : ""}</div><button type="button" class="x" data-act="close" aria-label="Close">${ico("x")}</button></div>`;
const chips = (name, opts, sel, multi, icons, extra = "") => `<div class="chips" data-chips="${name}" ${multi ? "data-multi" : ""} ${extra}>${Object.entries(opts).map(([v, l]) => `<button type="button" class="chip" data-v="${esc(v)}" aria-pressed="${multi ? (sel || []).includes(v) : sel === v}">${icons && icons[v] ? ico(icons[v]) : ""}${esc(l)}</button>`).join("")}</div>`;
const chipVal = (root, name) => { const c = $(`[data-chips="${name}"]`, root); const on = $$(".chip[aria-pressed=true]", c).map(b => b.dataset.v); return c.hasAttribute("data-multi") ? on : on[0]; };
const go = h => { if (location.hash === h) render(); else location.hash = h; };
const opts = (o, sel) => Object.entries(o).map(([v, l]) => `<option value="${esc(v)}" ${v === sel ? "selected" : ""}>${esc(l)}</option>`).join("");
const tag = (t, c = "") => `<span class="tag ${c}">${esc(t)}</span>`;
const empty = (msg, btn = "") => `<div class="empty"><p>${msg}</p>${btn}</div>`;
const back = (h, label) => `<a class="back" href="${h}">${ico("prev")}${esc(label)}</a>`;
const confirmAsk = msg => window.confirm(msg);
function download(name, text, type = "text/csv") { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([text], { type })); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); }

// files: images and videos show inline, PDFs open
async function fillFiles(root = document) {
  for (const el of $$("[data-file]", root)) {
    const url = await API.fileUrl(el.dataset.file); if (!url) { el.classList.add("missing"); continue; }
    const tagn = el.tagName;
    if (tagn === "IMG" || tagn === "VIDEO") el.src = url; else el.href = url;
  }
}
function fileView(f, big) {
  const t = f.type || "";
  if (t.startsWith("image/")) return `<a class="fv" data-file="${esc(f.path)}" target="_blank" rel="noopener"><img data-file="${esc(f.path)}" alt="${esc(f.name)}" class="${big ? "big" : ""}"></a>`;
  if (t.startsWith("video/")) return `<video data-file="${esc(f.path)}" controls preload="metadata" playsinline class="${big ? "big" : ""}"></video>`;
  return `<a class="fv doc" data-file="${esc(f.path)}" target="_blank" rel="noopener"><b>PDF</b><span>${esc(f.name)}</span><small>${sizeOf(f.size || 0)}</small></a>`;
}
async function uploadFiles(input, folder, allow) {
  const out = [];
  for (const f of input.files) {
    if (!allow.test(f.type)) { toast(`${f.name}: only ${allow === RX_MEDIA ? "photos, PDFs and videos" : "photos and PDFs"} can be added`); continue; }
    if (f.size > 50 * 1048576) { toast(`${f.name} is over 50 MB`); continue; }
    toast(`Uploading ${f.name}…`, 60000);
    try { out.push(await API.upload(`${folder}/${Date.now()}-${API.safeName(f.name)}`, f)); }
    catch (e) { toast(e.message || String(e), 5000); }
  }
  input.value = ""; if (out.length) toast(out.length === 1 ? "File added" : `${out.length} files added`);
  return out;
}
const RX_PLAN = /^(image\/|application\/pdf)/, RX_MEDIA = /^(image\/|video\/|application\/pdf)/;

// ---------- data ----------
async function refresh(fromServer) {
  DB = fromServer ? await API.load() : API.cached();
}
async function save(table, id, patch) { await API.update(table, id, patch); DB = API.cached(); }
async function add(table, row) { const r = await API.insert(table, row); DB = API.cached(); return r; }
async function del(table, id) { await API.remove(table, id); DB = API.cached(); }

// ================= screens =================
function signInScreen() {
  document.body.dataset.auth = "out"; const w = $("#who"); if (w) w.hidden = true;
  if (API.mode === "demo") {
    const people = API.people();
    const label = p => p.is_admin ? "Admin" : p.email.startsWith("tenzing") ? "Driver, Winter MCFC" : p.email.startsWith("dawa") ? "Invited coach, not joined yet" : "Grid coach";
    view.innerHTML = `<section class="hero">${brand()}
      <div class="card"><h2>Try the demo</h2><p class="mute">Supabase is not set up yet, so Khelum Huddle runs in demo mode: sample data stays on this device. Pick a person to see the app as them.</p>
      <div class="people">${people.map(p => `<button class="person" data-act="demoAs" data-id="${p.id}"><span class="av">${esc(p.name.split(" ").map(w => w[0]).join(""))}</span><span><b>${esc(p.name)}</b><small>${label(p)}</small></span></button>`).join("")}</div>
      <p class="mute small">To go live, follow supabase/SETUP.md and add your project's keys to js/config.js.</p></div></section>`;
    return;
  }
  view.innerHTML = `<section class="hero">${brand()}
    <form class="card" id="signin"><h2>Sign in</h2>${LINKERR ? `<p class="warn">${esc(LINKERR)}</p>` : ""}
      <label class="l" for="em">Email</label><input id="em" type="email" autocomplete="username" required placeholder="you@example.org">
      <div id="pwBox"><label class="l" for="pw">Password</label><input id="pw" type="password" autocomplete="current-password"></div>
      <div id="codeBox" hidden><label class="l" for="code">Code from the email (if it has one)</label><input id="code" inputmode="numeric" autocomplete="one-time-code" maxlength="10" placeholder="123456"></div>
      <div class="acts"><button class="btn go" id="sBtn">Sign in</button><button type="button" class="btn" id="linkBtn">No password? Email me a link</button></div>
      <p class="mute small" id="sMsg"></p></form></section>`;
  const f = $("#signin"), msg = $("#sMsg"), btn = $("#sBtn");
  let mode = "password";
  $("#linkBtn").onclick = async () => {
    const email = $("#em").value.trim(); if (!$("#em").reportValidity()) return;
    $("#linkBtn").disabled = true;
    try {
      await API.sendCode(email); mode = "code";
      $("#pwBox").hidden = true; $("#codeBox").hidden = false; $("#em").readOnly = true; $("#linkBtn").hidden = true;
      msg.textContent = `Email sent to ${email}. Open its sign-in link on this device, or type the code if it has one. It can take a minute; check spam too.`;
    } catch (err) { msg.textContent = /rate limit/i.test(err.message) ? "Too many emails sent in the last hour. Try again later, or sign in with a password." : (err.message || String(err)); }
    $("#linkBtn").disabled = false;
  };
  f.onsubmit = async e => {
    e.preventDefault();
    const email = $("#em").value.trim();
    btn.disabled = true; msg.textContent = "";
    try {
      if (mode === "password") { if (!$("#pw").value) throw new Error("Enter your password, or tap the button to get an email link."); await API.signInPassword(email, $("#pw").value); }
      else await API.verifyCode(email, $("#code").value.trim());
      await start();
    } catch (err) { msg.textContent = err.message || String(err); }
    btn.disabled = false;
  };
}
const partners = () => `<div class="partners"><div><small>Powered by</small><img src="icons/khelum-foundation.png" alt="Khelum Foundation"></div>
  <div><small>Co-powered by</small><img class="kbu" src="icons/kbu-logo.png" alt="KBU, Khangchendzonga Buddhist University"></div></div>`;
const brand = () => `<div class="brand"><img src="icons/huddle-mark.svg" alt=""><h1 class="wm"><i>KHELUM</i><b>HUDDLE</b></h1></div><p class="tagline">Plan sessions. Track players. Talk as a team.</p>${partners()}`;

function nameScreen() {
  const p = myProfile();
  view.innerHTML = `<section class="hero">${brand()}<form class="card" id="nameF"><h2>Welcome</h2><p class="mute">Tell your team who you are.</p>
    <label class="l" for="fn">Your name</label><input id="fn" required autocomplete="name" value="${esc(p.full_name)}">
    <label class="l" for="ph">Phone (optional)</label><input id="ph" type="tel" autocomplete="tel" value="${esc(p.phone)}">
    <div class="acts"><button class="btn go">Continue</button></div></form></section>`;
  $("#nameF").onsubmit = async e => { e.preventDefault(); await save("profiles", ME.id, { full_name: $("#fn").value.trim(), phone: $("#ph").value.trim() }); render(); };
}

function sessionRow(s, showGroup = true, extra = "") {
  const g = group(s.group_id) || {}, { n, of } = numberOf(s), ps = playersOf(s.group_id).length;
  const [ki, kc] = KIND_ICO[s.kind] || KIND_ICO.training;
  const d = pd(s.date), rel = when(s.date), named = /^(Today|Tomorrow|Yesterday)$/.test(rel), time = [named && rel, s.start_time].filter(Boolean).map(esc).join(" · ");
  return `<a class="srow ${s.status}" href="#/s/${s.id}"><span class="dt${s.date === today() ? " today" : ""}" aria-hidden="true"><small>${DN[d.getDay()]}</small><b>${d.getDate()}</b><small>${MN[d.getMonth()]}</small></span><span class="sr">${esc(nice(s.date))}</span>
    <span class="what"><b>${showGroup ? esc(g.name) : `Session ${n} <span class="mute">/ ${of}</span>`}</b><small>${time ? `<b class="when">${time}</b> · ` : ""}<span class="kind" style="--c:${kc}">${ico(ki)}${KINDS[s.kind]}</span>${s.status === "done" ? ` · ${present(s)}/${ps} here` : hasPlan(s) && s.status !== "cancelled" ? " · plan ready" : ""}${extra ? `<span class="who">${ico("user")}${esc(extra)}</span>` : ""}</small></span>
    ${s.status === "unplanned" && s.date > addDays(today(), 2) ? "" : `<span class="st ${s.status}">${ico(STATUS_ICO[s.status])}<span>${STATUS[s.status]}</span></span>`}</a>`;
}

// how long until a session, in words a coach reads at a glance
function countdown(s) {
  const now = new Date(), st = new Date(`${s.date}T${s.start_time || "00:00"}:00`);
  const en = s.end_time ? new Date(`${s.date}T${s.end_time}:00`) : new Date(st.getTime() + 3600e3);
  if (s.date === today() && s.start_time) {
    if (now >= st && now < en) return ["On now", "live"];
    if (now >= en) return ["Finished", "over"];
    const m = Math.round((st - now) / 60000);
    return [m < 60 ? `In ${m} min` : `In ${Math.floor(m / 60)} h${m % 60 ? ` ${m % 60} min` : ""}`, "soon"];
  }
  if (s.date === today()) return ["Today", "soon"];
  const d = Math.round((pd(s.date) - pd(today())) / 864e5);
  return [d === 1 ? "Tomorrow" : `In ${d} days`, ""];
}
// the big card for the next session on Home: when, where, and the two things to do
function nextCard(s) {
  const g = group(s.group_id) || {}, { n, of } = numberOf(s), ps = playersOf(s.group_id).length, plan = hasPlan(s);
  const [ki] = KIND_ICO[s.kind] || KIND_ICO.training, [cd, cls] = countdown(s), here = present(s);
  return `<section class="nextcard${accCls(program(g.program_id))}"${accentVars(program(g.program_id))} aria-label="Next session">
    <div class="nctop"><span class="cd ${cls}">${esc(cd)}</span><span class="kind">${ico(ki)}${KINDS[s.kind]}</span></div>
    <h2><a href="#/s/${s.id}">${esc(g.name || "Session")}</a></h2>
    <p class="nwhen">${esc(nice(s.date))}${s.start_time ? ` · ${esc(s.start_time)}${s.end_time ? "–" + esc(s.end_time) : ""}` : ""}</p>
    <p class="nmeta">Session ${n} of ${of}${g.venue ? ` · ${esc(g.venue)}` : ""} · ${here ? `${here}/${ps} here` : `${ps} players`} · ${plan ? `${ico("check")}Plan ready` : "No plan yet"}</p>
    <div class="acts"><a class="btn ${plan ? "" : "go"}" href="#/s/${s.id}">${ico(plan ? "list" : "edit")}${plan ? "See plan" : "Plan it"}</a><a class="btn ${plan ? "go" : ""}" href="#/s/${s.id}/att">${ico("present")}Attendance</a></div></section>`;
}

function homeScreen() {
  const p = myProfile(), progs = myPrograms(), t = today();
  const mine = DB.sessions.filter(s => iCoach(s.group_id) && liveGroup(s.group_id));
  const byTime = (a, b) => (a.date + (a.start_time || "")).localeCompare(b.date + (b.start_time || ""));
  // the next session to get ready for: one today not yet done or cancelled, else the next one ahead
  const nx = mine.filter(s => s.date >= t && !["done", "cancelled"].includes(s.status)).sort(byTime)[0];
  const todays = mine.filter(s => s.date === t && s !== nx).sort(byTime);
  const next = mine.filter(s => s.date > t && s.status !== "cancelled" && s !== nx).sort(byTime).slice(0, 3);
  const toClose = mine.filter(s => s.date < t && s.date >= addDays(t, -14) && ["unplanned", "planned"].includes(s.status));
  let h = `<div class="hi"><h1>Hello, ${esc((p.full_name || "coach").split(" ")[0])}</h1><p class="mute">${esc(nice(t))}</p></div>`;
  if (!progs.length) {
    h += isAdmin() ? empty("No programmes yet. Start with one, for example a winter camp.", `<button class="btn go" data-act="newProgram">${ico("plus")}New programme</button>`)
      : empty(`You are not in a programme yet. Ask your driver or admin to invite <b>${esc(ME.email)}</b>, then tap below.`, `<button class="btn" data-act="reload">${ico("refresh")}Check again</button>`);
    view.innerHTML = h; return;
  }
  if (isAdmin() || myPrograms(true).length > 1) {
    const all = myPrograms(true), n = k => all.filter(x => progStatus(x) === k).length;
    h += `<a class="pstrip" href="#/progs">${ico("flag")}<b>Programmes</b>${["running", "upcoming", "past", "archived"].filter(n).map(k => `<span style="--c:${PSTAT[k][1]}">${n(k)} ${PSTAT[k][0].toLowerCase()}</span>`).join("") || `<span style="--c:var(--mute)">none yet</span>`}<span class="chev">›</span></a>`;
  }
  // sessions in the coming week still without a plan, and plans started but not saved
  const toPlan = mine.filter(s => s.date >= t && s.date <= addDays(t, 7) && s.status === "unplanned").sort(byTime);
  const drafts = Object.keys(localStorage).filter(k => k.startsWith("hub.draft.")).map(k => DB.sessions.find(s => s.id === k.slice(10))).filter(s => s && canEdit(s.group_id) && s.status !== "cancelled");
  h += glance(homeSessions().filter(s => s.date === t && s.status !== "cancelled").length, toClose.length, careList().length, unreadTotal(), myRoles0().length,
    toPlan.length && [toPlan.length === 1 ? `#/s/${toPlan[0].id}` : "homeJump|h-plan", toPlan.length], drafts.length && [drafts.length === 1 ? `#/plan/${drafts[0].id}/${(savedDraft(drafts[0].id) || {}).step || "review"}` : "#/me", drafts.length]);
  // the last session you finished, in one line
  const last = mine.filter(s => s.date <= t && s.status === "done").sort(byTime).pop();
  const recap = last ? (() => { const all = playersOf(last.group_id).length, st = (DB.player_marks || []).filter(m => m.session_id === last.id && m.kind === "star").length;
    return `<a class="recap" href="#/s/${last.id}">${ico("check")}<span><b>Last time</b> · ${esc((group(last.group_id) || {}).name || "")}, ${esc(when(last.date))}: ${present(last)}/${all} came${st ? ` · ${st} star${st > 1 ? "s" : ""}` : ""}${last.notes ? ` · “${esc(last.notes.slice(0, 60))}${last.notes.length > 60 ? "…" : ""}”` : ""}</span><b class="chev">›</b></a>`; })() : "";
  if (nx) h += nextCard(nx) + recap + `<p class="remind">${ico("bulb")}<span><b>Coach reminder:</b> ${esc(dayPick(CC.coach.during))}</span></p>`;
  h += weekStrip();
  h += careSection();
  const myRoles = myRoles0();
  if (myRoles.length) h += `<div id="h-roles">${hd("flag", "My roles", "var(--berry)", "h2", "sh")}</div><ul class="plist roles card">${myRoles.map(r => roleRow(r, true)).join("")}</ul>`;
  if (myGroups().length || !progs.some(x => isDriver(x.id))) {
    if (todays.length) h += `${hd("sun", "Today", "var(--amber)", "h2", "sh")}${todays.map(s => sessionRow(s)).join("")}`;
    if (toPlan.length > 1) h += `<div id="h-plan">${hd("list", "To plan this week", "var(--grape)", "h2", "sh")}</div>${toPlan.map(s => sessionRow(s)).join("")}`;
    if (toClose.length) h += `<div id="h-fin">${hd("check", "To finish", "var(--cone)", "h2", "sh")}</div><p class="mute small">Past sessions not marked done or cancelled.</p>${toClose.map(s => sessionRow(s)).join("")}`;
    h += `<div class="row shrow">${hd("cal", "Coming up", "var(--sky)", "h2", "sh")}<a class="lnk" href="#/cal">${ico("cal")}Calendar</a></div>${next.length ? next.map(s => sessionRow(s)).join("") : `<p class="mute">Nothing else scheduled.</p>`}`;
    if (!myGroups().length) h += empty("You have no grid yet.", progs.filter(x => roleIn(x.id) === "coach").length ? `<a class="btn go" href="#/groups">${ico("plus")}Create your team</a>` : "");
  }
  const led = progs.filter(x => isDriver(x.id) && progStatus(x) !== "past"); // finished ones live on the Programmes page
  led.forEach((pr, i) => { h += trackPanel(pr, led.length > 1, i === 0); });
  view.innerHTML = h;
}

const myRoles0 = () => (DB.program_roles || []).filter(r => r.user_id === ME.id && !r.done).sort((a, b) => (a.due || "9").localeCompare(b.due || "9"));
// one line under "Hello": what needs you today, each a tap away; nothing to show means a calm "All clear"
function glance(today_, fin, care, unread, roles, plan, drafts) {
  const c = [today_ && [`#/cal/${homeScope()}/day/${today()}`, "sun", "var(--amber)", `${today_} today`],
    plan && [plan[0], "list", "var(--grape)", `${plan[1]} to plan`],
    drafts && [drafts[0], "edit", "var(--amber)", `${drafts[1]} unsaved plan${drafts[1] > 1 ? "s" : ""}`],
    fin && ["homeJump|h-fin", "check", "var(--cone)", `${fin} to finish`],
    care && ["homeJump|h-care", "heart", "var(--berry)", `${care} to check on`],
    roles && ["homeJump|h-roles", "flag", "var(--grape)", `${roles} role${roles > 1 ? "s" : ""}`],
    unread && ["#/chat", "chat", "var(--sky)", `${unread} unread`]].filter(Boolean);
  return `<nav class="glance" aria-label="At a glance">${c.length ? c.map(([v, i, col, l]) => v[0] === "#" ? `<a class="gl" href="${v}" style="--c:${col}">${ico(i)}${l}</a>` : `<button class="gl" data-act="${v.split("|")[0]}" data-k="${v.split("|")[1]}" style="--c:${col}">${ico(i)}${l}</button>`).join("") : `<span class="gl calm" style="--c:var(--pitch)">${ico("check")}All clear</span>`}</nav>`;
}
// whose week to show on Home: your own grids, else the programme you drive, else the organisation
const homeScope = () => { if (myGroups().length) return "me"; const d = myPrograms().find(p => isDriver(p.id)); return isAdmin() ? "all" : d ? `p-${d.id}` : "me"; };
const homeSessions = (sc = homeScope()) => { const ok = sc === "me" ? s => iCoach(s.group_id) : sc === "all" ? () => true : s => (group(s.group_id) || {}).program_id === sc.slice(2); return DB.sessions.filter(s => liveGroup(s.group_id) && ok(s)); };
function weekStrip(sc = homeScope()) {
  const t = today(), m = monday(t);
  const ss = homeSessions(sc).filter(s => s.date >= m && s.date <= addDays(m, 6));
  if (!ss.length && sc === "me" && !myGroups().length) return "";
  let cells = "";
  for (let i = 0; i < 7; i++) {
    const d = addDays(m, i), x = pd(d), list = ss.filter(s => s.date === d);
    cells += `<a class="wd${d === t ? " today" : ""}${d < t ? " past" : ""}" href="#/cal/${sc}/day/${d}" aria-label="${esc(nice(d))}, ${list.length || "no"} session${list.length === 1 ? "" : "s"}"><small>${DN[x.getDay()][0]}</small><b>${x.getDate()}</b><span class="dots">${list.slice(0, 3).map(s => `<i class="${s.status}"></i>`).join("")}${list.length > 3 ? `<em>+${list.length - 3}</em>` : ""}</span></a>`;
  }
  return `<section class="wstrip" aria-label="This week"><div class="row"><h2 class="sh3">This week · ${(n => `${n} session${n === 1 ? "" : "s"}`)(ss.filter(s => s.status !== "cancelled").length)}</h2><a class="lnk" href="#/cal/${sc}/week/${t}">${ico("cal")}Calendar</a></div><div class="wdays">${cells}</div></section>`;
}
let RANGE = "week";
function trackPanel(pr, folded, open) {
  const t = today(), gs = DB.groups.filter(g => g.program_id === pr.id);
  const from = RANGE === "week" ? monday(t) : RANGE === "month" ? t.slice(0, 8) + "01" : (pr.start_date || "2000-01-01");
  const inR = s => s.date >= from && s.date <= t;
  const rows = gs.map(g => {
    const ss = sessionsOf(g.id), past = ss.filter(s => inR(s) && s.status !== "cancelled"), done = past.filter(s => s.status === "done");
    const roll = playersOf(g.id).length, here = done.reduce((a, s) => a + present(s), 0);
    const up = ss.filter(s => s.date > t && s.date <= addDays(t, 7) && s.status !== "cancelled");
    return { g, due: past.length, done: done.length, att: done.length && roll ? Math.round(100 * here / (roll * done.length)) : null, up: up.length, ready: up.filter(hasPlan).length, last: done.length ? done[done.length - 1].date : null };
  });
  const sum = k => rows.reduce((a, r) => a + r[k], 0), att = rows.filter(r => r.att != null);
  const todayAll = DB.sessions.filter(s => s.date === t && gs.some(g => g.id === s.group_id)).sort((a, b) => a.start_time.localeCompare(b.start_time));
  const top = hd("flag", esc(pr.name), "var(--grape)");
  const bar = `<div class="rbar"><label class="kindsel">${ico("cal")}<span class="sr">Show</span><select data-home="range" aria-label="Period">${Object.entries({ week: "This week", month: "This month", all: "Whole programme" }).map(([k, v]) => `<option value="${k}"${k === RANGE ? " selected" : ""}>${v}</option>`).join("")}</select></label>
    <span class="tlinks"><a class="lnk tcal" href="#/cal/p-${pr.id}">${ico("cal")}Calendar</a><a class="lnk tman" href="#/p/${pr.id}">${ico("edit")}Manage</a></span></div>`;
  return `${folded ? `<details class="panel track tfold" ${open ? "open" : ""}><summary>${top}<span class="chev">${ico("down")}</span></summary>` : `<section class="panel track"><div class="row">${top}</div>`}
    ${bar}
    <div class="kpis"><div class="kpi"><b>${sum("done")}<small>/${sum("due")}</small></b><span>sessions done</span></div>
      <div class="kpi"><b>${att.length ? Math.round(att.reduce((a, r) => a + r.att, 0) / att.length) + "%" : "–"}</b><span>attendance</span></div>
      <div class="kpi"><b>${sum("ready")}<small>/${sum("up")}</small></b><span>plans ready, next 7 days</span></div></div>
    ${todayAll.length ? `<h3 class="sh3">Today</h3>${todayAll.map(s => sessionRow(s)).join("")}` : ""}
    ${fold("users", `By grid`, `<div class="scroll"><table class="t"><thead><tr><th>Grid</th><th>Coach</th><th class="n">Done</th><th class="n">Attend.</th><th>Last done</th></tr></thead><tbody>
    ${rows.map(r => `<tr data-href="#/g/${r.g.id}"><td><a href="#/g/${r.g.id}">${esc(r.g.name)}</a></td><td>${coachesOf(r.g.id).map(nameOf).map(esc).join(", ") || `<span class="warn">none</span>`}</td><td class="n">${r.done}/${r.due}</td><td class="n">${r.att == null ? "–" : r.att + "%"}</td><td>${r.last ? esc(nice(r.last)) : "–"}</td></tr>`).join("") || `<tr><td colspan="5" class="mute">No grids yet.</td></tr>`}
    </tbody></table></div>`, false, "var(--pitch)", `<span class="cnt">${rows.length}</span>${rows.some(r => !coachesOf(r.g.id).length) ? `<span class="warn small">${rows.filter(r => !coachesOf(r.g.id).length).length} without coach</span>` : ""}`)}
    ${folded ? "</details>" : "</section>"}`;
}

function groupsScreen() {
  const progs = myPrograms();
  let h = `<div class="row">${hd("users", "Grids", "var(--pitch)", "h1")}<span class="hbtns"><a class="btn" href="#/cal">${ico("cal")}Calendar</a>${isAdmin() || myPrograms(true).length > 1 ? `<a class="btn" href="#/progs">${ico("flag")}Programmes</a>` : ""}</span></div>`;
  if (!progs.length) h += empty(isAdmin() ? "Create a programme first." : `You are not in a programme yet. Ask your driver or admin to invite ${esc(ME.email)}.`);
  const gv = gridView(), seen = progs.reduce((a, pr) => a + DB.groups.filter(g => g.program_id === pr.id && (isDriver(pr.id) || iCoach(g.id))).length, 0);
  if (seen > 1) h += gridViewBar(gv);
  for (const pr of progs) {
    const role = roleIn(pr.id), all = calGroups(`p-${pr.id}`).length ? calGroups(`p-${pr.id}`) : DB.groups.filter(g => g.program_id === pr.id);
    const col = {}; all.forEach(g => { col[g.id] = gridColor(g); });
    const gs = gridOrder(all.filter(g => isDriver(pr.id) || iCoach(g.id)), gv.sort), kids = gs.reduce((a, g) => a + playersOf(g.id).length, 0), noCoach = gs.filter(g => !coachesOf(g.id).length).length;
    const lg = detailsOf(pr).logo;
    h += `<section class="prog"><div class="row"><div class="hd">${lg ? `<img class="plogo xs" data-file="${esc(lg.path)}" alt="">` : ""}<div><h2>${esc(pr.name)}</h2><p class="mute small">${ROLE[role]}${pr.start_date ? ` · ${esc(niceY(pr.start_date))} – ${esc(niceY(pr.end_date))}` : ""}</p></div></div>
      ${addMenu([["newGroup", "+ New grid"], isDriver(pr.id) && [`#/cal/p-${pr.id}`, "Programme calendar"], [`#/p/${pr.id}`, isDriver(pr.id) ? "✎ Manage programme" : "Programme details"]], { pid: pr.id }, `Add to ${pr.name}`)}</div>
      ${gs.length ? `<p class="gsum"><b>${gs.length}</b> grid${gs.length > 1 ? "s" : ""} · <b>${kids}</b> players${noCoach ? ` · <span class="warn">${noCoach} without a coach</span>` : ""}</p>` : ""}
      <div class="${gv.look === "list" ? "glines" : "gcards"}">${gs.map(g => gv.look === "list" ? gline(g, col[g.id]) : gcard(g, col[g.id])).join("") || `<p class="mute">No grids yet.</p>`}</div></section>`;
  }
  const total = progs.reduce((a, pr) => a + DB.groups.filter(g => g.program_id === pr.id && (isDriver(pr.id) || iCoach(g.id))).length, 0);
  if (total > 6) h = h.replace('</div>', `</div><input type="search" id="gq" class="lsearch" placeholder="Find a grid or coach" value="${esc(GQ)}" aria-label="Find a grid or coach"><p class="mute" id="gqn" hidden></p>`);
  view.innerHTML = h;
  const q = $("#gq");
  if (q) { const f = () => { GQ = q.value; const v = GQ.trim().toLowerCase(); let k = 0;
      $$(".gcard").forEach(c => { const on = !v || c.textContent.toLowerCase().includes(v); c.hidden = !on; if (on) k++; });
      $$(".prog").forEach(p => { p.hidden = !!v && !$$(".gcard", p).some(c => !c.hidden); });
      const nn = $("#gqn"); nn.hidden = !v; nn.textContent = k ? `${k} grid${k > 1 ? "s" : ""} found` : "No grid matches."; };
    q.addEventListener("input", f); if (GQ) f(); }
}
// one small "Add" pill that opens a short list, instead of a row of buttons.
// Each option is [value, label]; a value starting with # opens that page, otherwise it runs that action with the menu's data-*.
// A value may also be "tel:…" or "mailto:…" (opens the phone or mail app) or "action|key" (runs the action with data-k=key).
const menuData = data => Object.entries(data).map(([k, v]) => ` data-${k}="${esc(v)}"`).join("");
const menuOpts = opts => opts.filter(Boolean).map(([v, l]) => `<option value="${esc(v)}">${l}</option>`).join("");
function addMenu(opts, data, label, icon = "plus", text = "Add", cls = "") {
  return `<label class="kindsel addmenu ${cls}">${ico(icon)}<select data-menu${menuData(data)} aria-label="${esc(label)}"><option value="" selected>${esc(text)}</option>${menuOpts(opts)}</select></label>`;
}
// a ⋯ on one row (a person, a role, a programme) holding what you can do with it, so rows carry no button clutter
function moreMenu(opts, data, label) {
  opts = opts.filter(Boolean); if (!opts.length) return "";
  return `<label class="mkmenu more">${ico("more")}<select data-menu${menuData(data)} aria-label="${esc(label)}"><option value="" selected>${esc(label)}</option>${menuOpts(opts)}</select></label>`;
}
const callOpts = (name, email, phone) => [phone && [`tel:${phone.replace(/\s+/g, "")}`, `Call ${esc(name)}`], email && [`mailto:${email}`, `Email ${esc(name)}`]];
// a grid at a glance: colour (the same as in the calendar), players, coach, attendance, and the next session with Plan and Attendance one tap away
function gcard(g, col) {
  const n = playersOf(g.id).length, ss = sessionsOf(g.id), t = today();
  const nx = ss.find(s => s.date >= t && s.status !== "cancelled"), done = ss.filter(s => s.status === "done");
  const att = done.length && n ? Math.round(100 * done.reduce((a, s) => a + present(s), 0) / (n * done.length)) : null;
  const cs = coachesOf(g.id), plan = nx && hasPlan(nx);
  const warn = !cs.length ? "No coach yet" : !nx ? "No session coming up" : "";
  return `<div class="gcard g2" style="--gc:${col || "var(--pitch)"}"><a class="gmain" href="#/g/${g.id}"><h3>${esc(g.name)}</h3>
    <p>${gridTags(g)}</p>
    <p class="gstat"><span>${ico("users")}${n}/${g.max_players}</span><span>${ico("user")}${cs.length ? cs.map(nameOf).map(x => esc(x.split(" ")[0])).join(", ") : `<em class="warn">none</em>`}</span>${att != null ? `<span class="gatt" title="Attendance so far">${att}%<i style="--w:${att}%"></i></span>` : ""}</p>
    <p class="gnext">${nx ? `${ico("cal")}<b>${esc(when(nx.date))}${nx.start_time ? " " + esc(nx.start_time) : ""}</b> · ${KINDS[nx.kind]} <span class="st ${plan ? "planned" : "unplanned"}">${plan ? "Plan ready" : "No plan"}</span>` : `<span class="mute">${ico("cal")}No upcoming sessions</span>`}</p>
    ${warn ? `<p class="gwarn">${ico("info")}${warn}</p>` : ""}</a>
    ${nx && canEdit(g.id) ? `<div class="gacts"><a href="#/s/${nx.id}">${ico(plan ? "list" : "edit")}${plan ? "See plan" : "Plan it"}</a><a href="#/s/${nx.id}/att">${ico("present")}Attendance</a></div>` : ""}</div>`;
}

let GQ = "";
// how the Grids page orders and shows grids, kept per person on this phone
const GSORTS = { next: "Next up", az: "A–Z", look: "Needs a look" };
const gridView = () => { try { return { sort: "next", look: "cards", ...JSON.parse(localStorage.getItem("hub.gview." + ME.id) || "{}") }; } catch { return { sort: "next", look: "cards" }; } };
const gridNext = g => sessionsOf(g.id).find(s => s.date >= today() && s.status !== "cancelled");
// what needs a look first: no coach, then nothing coming up, then the next session without a plan
const gridNeed = g => { const nx = gridNext(g); return !coachesOf(g.id).length ? 3 : !nx ? 2 : !hasPlan(nx) ? 1 : 0; };
function gridOrder(gs, how) {
  const by = how === "az" ? (a, b) => a.name.localeCompare(b.name)
    : how === "look" ? (a, b) => gridNeed(b) - gridNeed(a) || a.name.localeCompare(b.name)
    : (a, b) => { const x = gridNext(a), y = gridNext(b); return (x ? x.date + (x.start_time || "") : "9").localeCompare(y ? y.date + (y.start_time || "") : "9") || a.name.localeCompare(b.name); };
  return gs.slice().sort(by);
}
const gridViewBar = gv => `<div class="gview"><div class="calkey" aria-label="Order grids">${Object.entries(GSORTS).map(([k, l]) => `<button type="button" class="ck${gv.sort === k ? " on" : ""}" data-act="gView" data-k="sort" data-v="${k}" aria-pressed="${gv.sort === k}">${l}</button>`).join("")}</div>
    <div class="calkey" aria-label="Show as">${[["cards", "Cards"], ["list", "List"]].map(([k, l]) => `<button type="button" class="ck${gv.look === k ? " on" : ""}" data-act="gView" data-k="look" data-v="${k}" aria-pressed="${gv.look === k}">${l}</button>`).join("")}</div></div>`;
// one line per grid, for when there are many
function gline(g, col) {
  const nx = gridNext(g), plan = nx && hasPlan(nx), need = gridNeed(g), cs = coachesOf(g.id);
  return `<a class="gcard gline" href="#/g/${g.id}" style="--gc:${col || "var(--pitch)"}"><i></i><span class="gl1"><b>${esc(g.name)}</b><small>${playersOf(g.id).length} players · ${cs.length ? cs.map(u => esc(nameOf(u).split(" ")[0])).join(", ") : `<em class="warn">no coach</em>`}</small></span>
    <span class="gl2">${nx ? `<small>${esc(when(nx.date))}${nx.start_time ? " " + esc(nx.start_time) : ""}</small><span class="st ${plan ? "planned" : "unplanned"}">${plan ? "Plan ready" : "No plan"}</span>` : `<small class="mute">Nothing coming up</small>`}</span>${need >= 2 ? `<em class="gldot" title="Needs a look"></em>` : ""}</a>`;
}
function groupForm(g, pid) {
  g = g || { name: "", age_group: "", grade: "", gender: "mixed", max_players: 20, level: "beginner", venue: "" };
  return `<form id="gf">${dhead(g.id ? "Edit grid" : "New grid", esc(program(pid || g.program_id)?.name || ""))}
    <label class="l" for="gn">Grid name</label><input id="gn" required maxlength="60" value="${esc(g.name)}" placeholder="e.g. Snow Leopards">
    <label class="l">Ages <span class="mute small">(choose one or more, or none for any age)</span></label>${chips("age", Object.fromEntries(AGES.map(a => [a, AGE_LABEL[a]])), agesOf(g), true)}
    <label class="l" for="ggr">Grade or class <span class="mute small">(optional)</span></label><input id="ggr" maxlength="60" value="${esc(g.grade || "")}" placeholder="e.g. Class 4–5">
    <label class="l">Players</label>${chips("gender", GENDERS, g.gender)}
    <label class="l">Level</label>${chips("level", Object.fromEntries(LEVELS.map(l => [l, cap(l)])), g.level)}
    <div class="row2"><div><label class="l" for="gm">Max players</label><input id="gm" type="number" min="1" max="200" required value="${g.max_players}"></div>
    <div><label class="l" for="gv">Venue</label><input id="gv" maxlength="80" value="${esc(g.venue)}" placeholder="Ground"></div></div>
    <div class="acts"><button class="btn go">${g.id ? "Save" : "Create grid"}</button></div></form>`;
}
function readGroup(d) { return { name: $("#gn", d).value.trim(), age_group: chipVal(d, "age").join(","), grade: $("#ggr", d).value.trim(), gender: chipVal(d, "gender"), level: chipVal(d, "level"), max_players: +$("#gm", d).value, venue: $("#gv", d).value.trim() }; }

// ---------- programme ----------
// ---------- maps: an embedded Google map of the venue, plus directions ----------
const MAPS = "https://www.google.com/maps";
// a pin from a Google Maps link or "27.33, 88.61"; short links are kept to open, the map then finds the venue by name
function parseLoc(text) {
  const t = String(text || "").trim(); if (!t) return null;
  const m = t.match(/@(-?\d+\.\d+),(-?\d+\.\d+)/) || t.match(/!3d(-?\d+\.\d+)!4d(-?\d+\.\d+)/) || t.match(/[?&](?:q|query|ll|destination)=(-?\d+\.\d+)(?:,|%2C)\s*(-?\d+\.\d+)/i) || t.match(/^(-?\d{1,2}\.\d+)\s*,\s*(-?\d{1,3}\.\d+)$/);
  const ok = m && Math.abs(+m[1]) <= 90 && Math.abs(+m[2]) <= 180;
  return { text: t.slice(0, 500), lat: ok ? +(+m[1]).toFixed(6) : null, lng: ok ? +(+m[2]).toFixed(6) : null, link: /^https:\/\//i.test(t) ? t.slice(0, 500) : "" };
}
const mapQuery = d => d.map && d.map.lat != null ? `${d.map.lat},${d.map.lng}` : (d.venue || "");
const mapDir = q => `${MAPS}/dir/?api=1&destination=${encodeURIComponent(q)}`;
const mapOpen = (d, q) => d.map && d.map.link ? d.map.link : `${MAPS}/search/?api=1&query=${encodeURIComponent(q)}`;
// ---------- all programmes: running, coming up, finished, archived ----------
function progCard(pr) {
  const gs = DB.groups.filter(g => g.program_id === pr.id), gids = gs.map(g => g.id), d = detailsOf(pr);
  const ses = DB.sessions.filter(x => gids.includes(x.group_id) && x.status !== "cancelled"), done = ses.filter(x => x.status === "done").length;
  const drivers = DB.program_members.filter(m => m.program_id === pr.id && m.role === "driver").map(m => nameOf(m.user_id));
  const dInv = DB.invites.filter(i => i.program_id === pr.id && i.role === "driver" && !i.accepted_at).map(i => (i.full_name || i.email) + " (invited)");
  const coaches = DB.program_members.filter(m => m.program_id === pr.id && m.role === "coach").length, kids = DB.players.filter(x => gids.includes(x.group_id) && x.active !== false).length;
  return `<div class="pcard${accCls(pr)}" style="--c:${PSTAT[progStatus(pr)][1]};${accStyle(pr)}"><div class="row0">${d.logo ? `<img class="plogo sm" data-file="${esc(d.logo.path)}" alt="">` : `<span class="plogo sm none${accCls(pr)}">${ico("flag")}</span>`}
    <div class="grow">${statusTag(pr)}<h3><a href="#/p/${pr.id}">${esc(pr.name)}</a></h3><p class="small mute">${ico("cal")} ${pr.start_date ? `${esc(niceY(pr.start_date))} – ${esc(niceY(pr.end_date))}` : "No dates"}${d.venue ? ` · ${esc(d.venue)}` : ""}</p></div></div>
    <p class="small">${ico("users")}<span>${gs.length} grids · ${coaches} coaches · ${kids} players · ${done}/${ses.length} sessions done</span></p>
    <p class="small">${ico("flag")} Driver: ${[...drivers, ...dInv].map(esc).join(", ") || `<span class="warn">none yet</span>`}</p>
    <div class="pfoot"><a class="btn sm go" href="#/p/${pr.id}">${ico("next")}Open</a>${mapQuery(d) ? `<a class="lnk" href="${esc(mapOpen(d, mapQuery(d)))}" target="_blank" rel="noopener">${ico("pin")}Map</a>` : ""}
    ${moreMenu([isDriver(pr.id) && ["editProgram", "Edit details"], isAdmin() && (pr.archived ? ["unarchive", "Restore to Home"] : ["archive", "Archive…"])], { pid: pr.id }, `More for ${pr.name}`)}</div></div>`;
}
function programsScreen() {
  const all = myPrograms(true);
  let h = `${back("#/home", "Home")}<div class="row">${hd("flag", "Programmes", "var(--grape)", "h1")}${isAdmin() ? `<button class="btn go" data-act="newProgram">${ico("plus")}New programme</button>` : ""}</div>
    `;
  if (!all.length) h += empty(isAdmin() ? "No programmes yet." : "You are not in a programme yet.");
  for (const k of ["running", "upcoming", "past"]) {
    const list = all.filter(p => progStatus(p) === k).sort((a, b) => (k === "upcoming" ? 1 : -1) * (a.start_date || "").localeCompare(b.start_date || ""));
    if (list.length) h += `${hd(PSTAT[k][2], `${PSTAT[k][0]} <span class="mute">${list.length}</span>`, PSTAT[k][1], "h2", "sh")}${k === "past" && isAdmin() ? `<p class="mute small">${ico("info")} Archive to tidy Home. Nothing is deleted.</p>` : ""}${list.map(progCard).join("")}`;
  }
  const arch = all.filter(p => p.archived);
  if (arch.length) h += `<details class="archived"><summary>${hd("file", `Archived <span class="mute">${arch.length}</span>`, PSTAT.archived[1], "h2", "sh")}</summary>${arch.map(progCard).join("")}</details>`;
  view.innerHTML = h;
}

const ROLE_INFO = { admin: "Sets up programmes and assigns their driver. Sees everything.", driver: "Leads one programme: details, goals, grids, calendar, coaches and roles.", coach: "Runs their own grids: players, attendance, session plans and notes." };
const GUIDE = { goals: ["Goals", "target", "var(--pitch)", "e.g. Every child plays at least 30 minutes a week"], principles: ["Coaching principles", "bulb", "var(--sky)", "e.g. Ask, don't tell: players find the answer"], musts: ["Non-negotiables", "shield", "var(--cone)", "e.g. Start on time, every time"] };
const ROLE_IDEAS = [["Grid coach", "Plans every session a day before and takes attendance"], ["Kit lead", "Bibs, balls and cones ready before every session"], ["First aid and safety", "First-aid kit at every session; reports any injury the same day"], ["Parent contact", "Sends families a short update every week"], ["Photos and stories", "Shares three photos and one player story each week"], ["Game day lead", "Fixtures, transport and team sheets sorted two days before"]];
const detailsOf = pr => (pr && pr.details) || {};
// ---- programme accent: a colour taken from the logo, so a partner club's camp feels like theirs; Khelum navy stays the frame ----
const HEX = /^#[0-9a-f]{6}$/i;
const accentOf = pr => { const a = detailsOf(pr).accent; return HEX.test(a || "") ? a : null; };
const lum = h => { const c = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255).map(x => x <= .03928 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4); return .2126 * c[0] + .7152 * c[1] + .0722 * c[2]; };
const contrast = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + .05) / (y + .05); };
const shadeHex = (h, k) => "#" + [1, 3, 5].map(i => Math.round(parseInt(h.slice(i, i + 2), 16) * k).toString(16).padStart(2, "0")).join("");
// CSS variables for a programme's accent: text in white or ink, whichever reads; too-light colours are deepened until white text passes 4.5:1
const accentVars = pr => { const v = accStyle(pr); return v ? ` style="${v}"` : ""; };
function accStyle(pr) {
  let a = accentOf(pr); if (!a) return "";
  const go = contrast(a, "#f7a734") < 1.6 ? ";--accGo:#17233a;--accGoInk:#ffffff" : ""; // amber main button would vanish on a yellow/orange accent
  if (contrast(a, "#17233a") >= 4.5 && contrast(a, "#17233a") >= contrast(a, "#ffffff")) return `--acc:${a};--accInk:#17233a${go}`;
  for (let i = 0; i < 12 && contrast(a, "#ffffff") < 4.5; i++) a = shadeHex(a, .88);
  return `--acc:${a};--accInk:#ffffff${go}`;
}
const accCls = pr => accentOf(pr) ? " acc" : "";
// the logo's main colour: the most common strong hue, ignoring white, black, grey and see-through pixels
async function logoColour(blob) {
  try {
    const bm = await createImageBitmap(blob), c = document.createElement("canvas"); c.width = c.height = 48;
    const x = c.getContext("2d"); x.drawImage(bm, 0, 0, 48, 48); const px = x.getImageData(0, 0, 48, 48).data, bins = {};
    for (let i = 0; i < px.length; i += 4) {
      const [r, g, b, al] = [px[i], px[i + 1], px[i + 2], px[i + 3]]; if (al < 128) continue;
      const mx = Math.max(r, g, b) / 255, mn = Math.min(r, g, b) / 255, l = (mx + mn) / 2, d = mx - mn;
      if (d < .2 || l > .9 || l < .1) continue;
      const sat = d / (1 - Math.abs(2 * l - 1)); let h = mx === r / 255 ? ((g - b) / 255 / d) % 6 : mx === g / 255 ? (b - r) / 255 / d + 2 : (r - g) / 255 / d + 4;
      const k = Math.round((h * 60 + 360) % 360 / 20), bin = bins[k] || (bins[k] = { w: 0, r: 0, g: 0, b: 0 });
      bin.w += sat; bin.r += r * sat; bin.g += g * sat; bin.b += b * sat;
    }
    const top = Object.values(bins).sort((p, q) => q.w - p.w)[0]; if (!top || top.w < 20) return null;
    return "#" + [top.r, top.g, top.b].map(v => Math.round(v / top.w).toString(16).padStart(2, "0")).join("");
  } catch { return null; }
}
const rolesOf = pid => (DB.program_roles || []).filter(r => r.program_id === pid).sort((a, b) => (a.done - b.done) || (a.due || "9").localeCompare(b.due || "9"));
const roleWho = r => r.user_id ? nameOf(r.user_id) : r.email ? ((DB.invites.find(i => i.email === r.email) || {}).full_name || r.email) : "Not assigned";
const roleState = r => r.done ? "done" : !r.due ? "" : r.due < today() ? "late" : r.due <= addDays(today(), 3) ? "soon" : "";
const ROLE_BADGE = { done: ["check", "Done"], late: ["clock", "Late"], soon: ["clock", "Soon"] };
const canTick = r => isDriver(r.program_id) || r.user_id === ME.id;
function roleRow(r, showProg) {
  const st = roleState(r), b = ROLE_BADGE[st];
  return `<li class="role ${st}"><input type="checkbox" data-act="roleDone" data-id="${r.id}" ${r.done ? "checked" : ""} ${canTick(r) ? "" : "disabled"} aria-label="${esc(r.title)} done">
    <span class="grow"><b>${esc(r.title)}</b><small>${showProg ? "" : `<span>${ico("user")} ${esc(roleWho(r))}</span>`}${r.due ? `<span>${ico("cal")} by ${esc(nice(r.due))}</span>` : ""}${showProg ? `<span>${esc((program(r.program_id) || {}).name || "")}</span>` : ""}</small>${r.expect ? `<span class="expect">${esc(r.expect)}</span>` : ""}</span>
    ${b ? `<span class="rb ${st}">${ico(b[0])}${b[1]}</span>` : ""}${isDriver(r.program_id) && !showProg ? moreMenu([["roleForm", "Edit role"], ["roleToggle", r.done ? "Open it again" : "Mark done"], ...(r.user_id && r.user_id !== ME.id ? callOpts(nameOf(r.user_id).split(" ")[0], prof(r.user_id).email, prof(r.user_id).phone) : []), ["roleDel", "Delete role"]], { pid: r.program_id, id: r.id }, `More for ${r.title}`) : ""}</li>`;
}
const contact = (email, phone) => phone || email ? `<span class="ct">${phone ? `<a href="tel:${esc(phone.replace(/\s+/g, ""))}">${ico("phone")}${esc(phone)}</a>` : ""}${email ? `<a href="mailto:${esc(email)}">${ico("mail")}${esc(email)}</a>` : ""}</span>` : "";

// programme page in four tabs, so nothing is on one long screen
const PTABS = [["overview", "Overview", "info"], ["grids", "Grids", "users"], ["people", "People", "user"], ["roles", "Roles", "flag"]];
const mapChip = d => mapQuery(d) ? `<a class="mapchip" href="${esc(mapOpen(d, mapQuery(d)))}" target="_blank" rel="noopener">${ico("pin")}<span><b>${esc(d.venue || "Venue")}</b><small>Open in Google Maps</small></span>${ico("next")}</a>` : "";
const fold = (icon, title, body, open, c = "var(--pitch)", extra = "") => `<details class="fold" style="--c:${c}" ${open ? "open" : ""}><summary><span class="badge">${ico(icon)}</span><b>${title}</b>${extra}<span class="chev">${ico("down")}</span></summary><div class="fb">${body}</div></details>`;
// the programme in a few numbers: how far through it is, sessions done, attendance, plans ready, players
function progGlance(pr, gs) {
  const t = today(), ids = new Set(gs.map(g => g.id)), ss = DB.sessions.filter(s => ids.has(s.group_id) && s.status !== "cancelled");
  const due = ss.filter(s => s.date <= t), done = due.filter(s => s.status === "done"), up = ss.filter(s => s.date >= t && s.date <= addDays(t, 7));
  const roll = done.reduce((a, s) => a + playersOf(s.group_id).length, 0), here = done.reduce((a, s) => a + present(s), 0);
  const kids = gs.reduce((a, g) => a + playersOf(g.id).length, 0), sc = isDriver(pr.id) ? `p-${pr.id}` : "me";
  let span = "";
  if (pr.start_date && pr.end_date) {
    const days = Math.max(1, Math.round((pd(pr.end_date) - pd(pr.start_date)) / 864e5) + 1), gone = Math.min(days, Math.max(0, Math.round((pd(t) - pd(pr.start_date)) / 864e5) + 1));
    const wk = Math.max(1, Math.ceil(gone / 7)), wks = Math.ceil(days / 7), left = days - gone;
    span = t < pr.start_date ? `Starts ${esc(when(pr.start_date))} · ${wks} weeks` : t > pr.end_date ? `Finished ${esc(niceY(pr.end_date))}` : `Week ${wk} of ${wks} · ${left} day${left === 1 ? "" : "s"} left`;
    span = `<div class="pspan"><p>${ico("flag")}${span}</p><div class="pbar"><i style="width:${Math.round(100 * gone / days)}%"></i></div></div>`;
  }
  const att = roll ? Math.round(100 * here / roll) : null, drv = isDriver(pr.id), todo = up.filter(s => !hasPlan(s)).sort((a, b) => (a.date + (a.start_time || "")).localeCompare(b.date + (b.start_time || "")));
  // a short update for WhatsApp or the chat: numbers only, never a child's name
  const share = [`⚽ ${pr.name}`, span.replace(/<[^>]+>/g, "").trim(), `Sessions done: ${done.length} of ${due.length}`, att != null ? `Attendance: ${att}%` : "", `Plans ready for the next 7 days: ${up.filter(hasPlan).length} of ${up.length}`, `${kids} players in ${gs.length} grid${gs.length > 1 ? "s" : ""}`].filter(Boolean).join("\n");
  return `<section class="panel pglance" aria-label="At a glance"><div class="row">${hd("target", "At a glance", "var(--sky)")}<button class="btn sm" data-act="progShare" data-t="${esc(share)}">${ico("share")}Share update</button></div>${span}
    <div class="kpis k4"><a class="kpi" href="#/cal/${sc}/month/${t}"><b>${done.length}<small>/${due.length}</small></b><span>sessions done</span></a>
      <div class="kpi"><b>${roll ? Math.round(100 * here / roll) + "%" : "–"}</b><span>attendance</span></div>
      <a class="kpi" href="#/cal/${sc}/week/${t}"><b>${up.filter(hasPlan).length}<small>/${up.length}</small></b><span>plans ready, 7 days</span></a>
      <a class="kpi" href="#/p/${pr.id}/grids"><b>${kids}</b><span>players in ${gs.length} grid${gs.length > 1 ? "s" : ""}</span></a></div>
    ${drv && todo.length ? `<h3 class="sh3">${ico("list")} Still to plan</h3><ul class="ptodo">${todo.slice(0, 5).map(s => { const g = group(s.group_id) || {}, cs = coachesOf(g.id);
      return `<li style="--gc:${gridColor(g)}"><i></i><a href="#/s/${s.id}"><b>${esc(g.name || "")}</b><small>${esc(when(s.date))}${s.start_time ? " " + esc(s.start_time) : ""} · ${cs.length ? cs.map(u => esc(nameOf(u).split(" ")[0])).join(", ") : "no coach"}</small></a>${cs.length ? `<button class="btn sm" data-act="progNudge" data-sid="${s.id}" data-pid="${pr.id}">${ico("chat")}Remind</button>` : ""}</li>`; }).join("")}</ul>${todo.length > 5 ? `<p class="mute small">and ${todo.length - 5} more in the <a href="#/cal/p-${pr.id}/week/${t}">calendar</a></p>` : ""}` : ""}</section>`;
}
function programScreen(pid, tab = "overview") {
  const pr = program(pid); if (!pr) return notFound();
  if (!PTABS.some(t => t[0] === tab)) tab = "overview";
  const drv = isDriver(pid), d = detailsOf(pr), members = DB.program_members.filter(m => m.program_id === pid);
  const gs = DB.groups.filter(g => g.program_id === pid && (drv || iCoach(g.id)));
  const inv = DB.invites.filter(i => i.program_id === pid && !i.accepted_at), roles = rolesOf(pid);
  const late = roles.filter(r => roleState(r) === "late").length;
  const count = { grids: gs.length, people: members.length + (drv ? inv.length : 0), roles: roles.filter(r => !r.done).length };
  let h = `${back("#/progs", "Programmes")}<div class="phead${accCls(pr)}"${accentVars(pr)}>${d.logo ? `<img class="plogo sm" data-file="${esc(d.logo.path)}" alt="${esc(pr.name)} logo">` : `<span class="plogo sm none">${ico("flag")}</span>`}
    <div class="grow"><p class="badges">${(roleIn(pid) || "none") !== myRole() ? roleBadge(roleIn(pid) || "none", "sm") : ""}${statusTag(pr)}</p><h1>${esc(pr.name)}</h1>
    <p class="small">${ico("cal")} ${pr.start_date ? `${esc(niceY(pr.start_date))} – ${esc(niceY(pr.end_date))}` : "No dates set"}</p>${d.schedule ? `<p class="small">${ico("clock")} ${esc(d.schedule)}</p>` : ""}</div>
    ${drv ? `<button class="btn ib" data-act="editProgram" data-pid="${pid}" aria-label="Edit programme details">${ico("edit")}</button>` : ""}</div>${mapChip(d)}
    <nav class="seg3 seg4${accCls(pr)}"${accentVars(pr)}>${PTABS.map(([k, l, i]) => `<a href="#/p/${pid}/${k}" aria-current="${tab === k}">${ico(i)}<span>${l}${count[k] ? ` <small>${count[k]}</small>` : ""}${k === "roles" && late ? `<i class="dot" title="${late} late"></i>` : ""}</span></a>`).join("")}</nav>`;
  if (pr.archived) h += `<div class="banner">${ico("file")}<p>This programme is archived: it is hidden from Home, Grids and Chat. Nothing was deleted.</p>${isAdmin() ? `<button class="btn sm" data-act="unarchive" data-pid="${pid}">${ico("refresh")}Restore</button>` : ""}</div>`;

  if (tab === "overview") {
    // a driver sets the programme up in five steps, one at a time
    if (drv && !pr.archived) {
      const steps = [["Details: logo, venue, time", "edit", !!(d.venue || d.schedule || d.logo), `data-act="editProgram" data-pid="${pid}"`],
        ["Goals and coaching principles", "star", !!((d.goals || []).length || (d.principles || []).length), `data-act="pList" data-pid="${pid}" data-k="${(d.goals || []).length ? "principles" : "goals"}"`],
        ["Grids", "users", gs.length > 0, `href="#/p/${pid}/grids"`],
        ["Coaches", "user", members.some(m => m.role === "coach") || inv.some(i => i.role === "coach"), `href="#/p/${pid}/people"`],
        ["Roles and deadlines", "flag", roles.length > 0, `href="#/p/${pid}/roles"`]];
      const left = steps.filter(x => !x[2]).length, next = steps.findIndex(x => !x[2]);
      if (left) h += `<section class="panel setup"><div class="row">${hd("list", "Set up", "var(--grape)")}<span class="mute small">${5 - left} of 5 done</span></div><div class="pbar"><i style="width:${(5 - left) * 20}%"></i></div>
        <ol class="steps5">${steps.map(([l, ic, ok, a], i) => `<li class="${ok ? "ok" : i === next ? "next" : ""}"><${a.startsWith("href") ? "a" : "button"} ${a}><span class="n">${ok ? ico("check") : i + 1}</span><span class="grow">${l}</span>${i === next ? `<b class="go">Start${ico("next")}</b>` : ""}</${a.startsWith("href") ? "a" : "button"}></li>`).join("")}</ol></section>`;
    }
    if (!pr.archived && gs.length) h += progGlance(pr, gs) + (drv ? weekStrip(`p-${pid}`) : "");
    const mine = roles.filter(r => r.user_id === ME.id && !r.done);
    if (mine.length) h += `<section class="panel">${hd("flag", "My roles here", "var(--berry)")}<ul class="plist roles">${mine.map(r => roleRow(r, false)).join("")}</ul></section>`;
    if (pr.description) h += `<p class="about">${esc(pr.description)}</p>`;
    const firstFull = Object.keys(GUIDE).find(k => (d[k] || []).length);
    h += `<div class="row howwe"><h2 class="sh">${ico("star")} How we coach</h2>${drv ? addMenu([...Object.entries(GUIDE).map(([k, [l]]) => [`pList|${k}`, `${(d[k] || []).length ? "Edit" : "Add"} ${l.toLowerCase()}`]), ["pPreset", firstFull ? "Use a coaching model…" : "Start from a coaching model…"]], { pid }, "Edit how we coach", "edit", "Edit") : ""}</div>` + Object.entries(GUIDE).map(([k, [label, icon, c]]) => {
      const list = d[k] || [];
      return fold(icon, label, list.length ? `<ol>${list.map(x => `<li>${esc(x)}</li>`).join("")}</ol>` : `<p class="mute small">Not set yet.${drv ? " Use Edit above to add them." : ""}</p>`, k === firstFull, c, `<span class="cnt">${list.length || ""}</span>`);
    }).join("");
  } else if (tab === "grids") {
    const kids = DB.players.filter(x => gs.some(g => g.id === x.group_id) && x.active !== false).length;
    h += `<div class="rbar"><p>${gs.length} ${gs.length === 1 ? "grid" : "grids"} · ${kids} players</p><button class="btn sm go" data-act="newGroup" data-pid="${pid}">${ico("plus")}New grid</button></div>${(gv => `${gs.length > 1 ? gridViewBar(gv) : ""}<div class="${gv.look === "list" ? "glines" : "gcards"}">${gridOrder(gs, gv.sort).map(g => gv.look === "list" ? gline(g, gridColor(g)) : gcard(g, gridColor(g))).join("") || empty("No grids yet. A grid is a group of players with their coach, for example U10 girls.")}</div>`)(gridView())}`;
  } else if (tab === "people") {
    const nD = members.filter(m => m.role === "driver").length, nC = members.length - nD;
    h += `<div class="rbar"><p>${nD} ${nD === 1 ? "driver" : "drivers"} · ${nC} ${nC === 1 ? "coach" : "coaches"}${drv && inv.length ? ` · ${inv.length} invited` : ""}</p>${drv ? addMenu([["invite", "Invite a person"], ["peopleCsv", "Upload a CSV list"]], { pid }, "Add people") : ""}</div>`;
    for (const role of ["driver", "coach"]) {
      const list = members.filter(m => m.role === role).sort((a, b) => nameOf(a.user_id).localeCompare(nameOf(b.user_id)));
      h += fold(ROLE_LOOK[role][0], role === "driver" ? "Drivers" : "Grid coaches", `<ul class="plist">${list.map(m => {
        const theirs = DB.groups.filter(g => g.program_id === pid && coachesOf(g.id).includes(m.user_id)).map(g => g.name), P = prof(m.user_id);
        const canRelease = drv && m.user_id !== ME.id && (isAdmin() || m.role === "coach");
        const sub = [theirs.length ? theirs.map(esc).join(", ") : role === "coach" ? "No grid yet" : "", P.phone ? esc(P.phone) : ""].filter(Boolean).join(" · ");
        return `<li class="prow"><span class="av">${esc(initials(m.user_id))}</span><span class="grow"><b>${esc(nameOf(m.user_id))}${m.user_id === ME.id ? ` <span class="mute small">(you)</span>` : ""}</b>${sub ? `<small>${sub}</small>` : ""}</span>
          ${moreMenu([...(m.user_id === ME.id ? [] : callOpts(nameOf(m.user_id).split(" ")[0], P.email, P.phone)), canRelease && ["release", "Release from programme…"]], { id: m.id }, `More for ${nameOf(m.user_id)}`)}</li>`;
      }).join("") || `<li class="mute">Nobody yet.</li>`}</ul>`, true, ROLE_LOOK[role][1], `<span class="cnt">${list.length}</span>`);
    }
    if (inv.length && drv) h += fold("mail", "Invited, not signed in yet", `<ul class="plist">${inv.map(i => `<li class="prow"><span class="av ghost">${ico("mail")}</span><span class="grow"><b>${esc(i.full_name || i.email)}</b><small>${ROLE[i.role]}${i.group_id && group(i.group_id) ? " · " + esc(group(i.group_id).name) : ""} · ${esc(i.email)}</small></span>${moreMenu([...callOpts((i.full_name || "them").split(" ")[0], i.email, i.phone), (isAdmin() || i.role === "coach") && ["uninvite", "Cancel invite"]], { id: i.id }, `More for ${i.full_name || i.email}`)}</li>`).join("")}</ul>
      <p class="mute small">They join when they sign in with this email.</p>`, false, "var(--amber)", `<span class="cnt">${inv.length}</span>`);
    h += fold("info", "Who does what", `<ul class="who">${Object.entries(ROLE_INFO).map(([k, v]) => `<li>${roleBadge(k, "sm")} ${esc(v)}</li>`).join("")}</ul>`, false, "var(--sky)");
  } else {
    const open = roles.filter(r => !r.done), done = roles.filter(r => r.done);
    h += `<div class="rbar"><p>${open.length} open${late ? ` · <b class="warn">${late} late</b>` : ""}${done.length ? ` · ${done.length} done` : ""}</p>${drv ? `<button class="btn sm go" data-act="roleForm" data-pid="${pid}">${ico("plus")}New role</button>` : ""}</div>
      ${open.length ? `<ul class="plist roles card">${open.map(r => roleRow(r)).join("")}</ul>` : empty(drv ? "Give people a role, a deadline and one line on what you expect." : "No open roles.")}
      ${done.length ? fold("check", "Done", `<ul class="plist roles">${done.map(r => roleRow(r)).join("")}</ul>`, false, "var(--pitch)", `<span class="cnt">${done.length}</span>`) : ""}`;
  }
  view.innerHTML = h;
}
function programForm(p) {
  p = p || { name: "", description: "", start_date: today(), end_date: addDays(today(), 56), details: {} };
  const d = p.details || {};
  return `<form id="pf">${dhead(p.id ? "Programme details" : "New programme", "A camp, league or term, with its own grids, coaches and chat.")}
    <label class="l" for="pn">${ico("flag")} Name</label><input id="pn" required maxlength="80" value="${esc(p.name)}" placeholder="e.g. Winter MCFC Program TNA">
    <label class="l">${ico("camera")} Logo</label><div class="logorow">${d.logo ? `<img class="plogo sm" data-file="${esc(d.logo.path)}" alt="">` : `<span class="plogo sm none">${ico("flag")}</span>`}<label class="btn sm"><input type="file" id="plogo" class="sr" accept="image/*">${ico("upload")}<span id="plogon">${d.logo ? "Change" : "Add logo"}</span></label></div>
    <label class="l" for="pacc">${ico("spark")} Accent colour</label><div class="accrow"><input type="color" id="pacc" value="${esc(d.accent || "#023852")}" data-none="${HEX.test(d.accent || "") ? "" : "1"}"><span id="paccn" class="grow small">${HEX.test(d.accent || "") ? "Programme colour" : "Khelum navy"}</span>
      <button type="button" class="btn sm" id="paccLogo">${ico("camera")}From logo</button><button type="button" class="btn sm" id="paccReset">Navy</button></div>
    <p class="mute small">Used on this programme's pages, so it feels like your club. Taken from the logo when you add one; you can change it.</p>
    <div class="row2"><div><label class="l" for="ps">${ico("cal")} Starts</label><input id="ps" type="date" value="${esc(p.start_date || "")}"></div><div><label class="l" for="pe">Ends</label><input id="pe" type="date" min="${esc(p.start_date || "")}" value="${esc(p.end_date || "")}" aria-describedby="pdErr"></div></div>
    <p class="warn small" id="pdErr" role="alert" hidden></p>
    <label class="l" for="pv">${ico("pin")} Venue</label><input id="pv" maxlength="120" value="${esc(d.venue || "")}" placeholder="e.g. Paljor Stadium, Gangtok">
    <label class="l" for="pm">${ico("pin")} Map location <span class="mute small">(optional)</span></label>
    <div class="addrow"><input id="pm" maxlength="500" value="${esc((d.map || {}).text || "")}" placeholder="Paste a Google Maps link, or 27.3389, 88.6065"><button type="button" class="btn ib" data-act="hereLoc" aria-label="Use where I am now" title="Use where I am now">${ico("target")}</button></div>
    <p class="mute small">Without this, the map looks up the venue by name. Tap ${ico("target")} while standing at the ground to drop a pin there.</p>
    <label class="l" for="pt">${ico("clock")} Days and time</label><input id="pt" maxlength="120" value="${esc(d.schedule || "")}" placeholder="e.g. Mon, Wed, Fri · 4–5 pm">
    <label class="l" for="pdsc">${ico("info")} About</label><textarea id="pdsc" maxlength="400" placeholder="Who it is for, what it is about">${esc(p.description)}</textarea>
    ${p.id ? "" : `<h3 class="sh3">${ico("user")} Driver <span class="mute small">(optional, can be added later)</span></h3><p class="mute small">${esc(ROLE_INFO.driver)}</p>
      <label class="l" for="dn">Full name</label><input id="dn" maxlength="80" autocomplete="off">
      <div class="row2"><div><label class="l" for="de">Email</label><input id="de" type="email" autocomplete="off"></div><div><label class="l" for="dp">Phone</label><input id="dp" type="tel" maxlength="20" autocomplete="off"></div></div>`}
    <div class="acts"><button class="btn go">${ico("check")}${p.id ? "Save" : "Create"}</button>${p.id && isAdmin() ? `<button type="button" class="btn danger" data-act="delProgram" data-pid="${p.id}">${ico("trash")}Delete programme</button>` : ""}</div></form>`;
}
function bindProgramForm(d, onSave) {
  const acc = $("#pacc", d), accN = $("#paccn", d), setAcc = v => { acc.value = v || "#023852"; acc.dataset.none = v ? "" : "1"; accN.textContent = v ? "Programme colour" : "Khelum navy"; };
  const fromLogo = async quiet => {
    const f = $("#plogo", d).files[0], path = d.querySelector(".logorow img[data-file]")?.dataset.file;
    let blob = f; if (!blob && path) { try { blob = await (await fetch(await API.fileUrl(path))).blob(); } catch { blob = null; } }
    if (!blob) return quiet || toast("Add a logo first");
    const c = await logoColour(blob); if (c) setAcc(c); else if (!quiet) toast("No clear colour in this logo. Pick one, or keep navy.");
  };
  acc.oninput = () => setAcc(acc.value); $("#paccLogo", d).onclick = () => fromLogo(false); $("#paccReset", d).onclick = () => setAcc(null);
  $("#plogo", d).onchange = () => { const f = $("#plogo", d).files[0]; if (f) { $("#plogon", d).textContent = f.name.slice(0, 24); fromLogo(true); } };
  // the end date can't come before the start: the picker greys earlier days, and a typed date is caught here
  const ps = $("#ps", d), pe = $("#pe", d), err = $("#pdErr", d);
  const datesOk = () => {
    pe.min = ps.value; const bad = ps.value && pe.value && pe.value < ps.value;
    err.hidden = !bad; err.textContent = bad ? `The end date is before the start. Pick ${niceY(ps.value)} or later.` : "";
    pe.setAttribute("aria-invalid", bad ? "true" : "false"); pe.setCustomValidity(bad ? "End date is before the start" : ""); return !bad;
  };
  ps.addEventListener("input", datesOk); pe.addEventListener("input", datesOk); ps.addEventListener("change", datesOk); pe.addEventListener("change", datesOk);
  $("#pf", d).onsubmit = async e => {
    e.preventDefault(); if (!datesOk()) { pe.focus(); return; }
    const b = $("#pf button.go", d); b.disabled = true;
    try { await onSave({ name: $("#pn", d).value.trim(), description: $("#pdsc", d).value.trim(), start_date: $("#ps", d).value || null, end_date: $("#pe", d).value || null },
      { venue: $("#pv", d).value.trim(), schedule: $("#pt", d).value.trim(), map: parseLoc($("#pm", d).value), accent: acc.dataset.none ? null : acc.value }, $("#plogo", d)); }
    catch (err) { toast(err.message || String(err), true); b.disabled = false; }
  };
}
async function saveLogo(pid, input) {
  if (!input.files[0]) return null;
  const up = await uploadFiles(input, `programs/${pid}/logo`, /^image\//); return up[0] || null;
}
const EMAIL_RX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
// people from a CSV: full_name, email, phone, role, grid
function peopleFromCSV(text) {
  const rows = parseCSV(text); if (!rows.length) return [];
  const h = rows[0].map(c => c.toLowerCase()), header = h.some(c => /mail|name/.test(c)), at = re => h.findIndex(c => re.test(c));
  const iN = header ? at(/name/) : 0, iE = header ? at(/mail/) : 1, iP = header ? at(/phone|mobile|contact|number/) : 2, iR = header ? at(/role/) : 3, iG = header ? at(/grid|group|team/) : 4;
  return rows.slice(header ? 1 : 0).map(r => ({ full_name: (r[iN] || "").replace(/\s+/g, " ").trim(), email: (r[iE] || "").trim().toLowerCase(), phone: iP >= 0 ? r[iP] || "" : "", role: /driv/i.test(iR >= 0 ? r[iR] || "" : "") ? "driver" : "coach", grid: iG >= 0 ? (r[iG] || "").trim() : "" })).filter(x => x.full_name || x.email);
}
const PEOPLE_TEMPLATE = "full_name,email,phone,role,grid\nTenzing Bhutia,tenzing@example.org,+91 98000 00001,driver,\nPema Lepcha,pema@example.org,+91 98000 00002,coach,Snow Leopards\nKarma Sherpa,karma@example.org,+91 98000 00003,coach,Red Pandas\n";
const PA2 = {
  hereLoc() {
    if (!navigator.geolocation) return toast("This phone cannot share its location. Paste a map link instead.");
    toast("Finding where you are…", 15000);
    navigator.geolocation.getCurrentPosition(pos => { const i = $("#pm"); if (i) i.value = `${pos.coords.latitude.toFixed(6)}, ${pos.coords.longitude.toFixed(6)}`; toast("Pin set to where you are"); },
      () => toast("Location not allowed. Paste a map link instead."), { enableHighAccuracy: true, timeout: 15000 });
  },
  async archive(el) {
    const pr = program(el.dataset.pid);
    await save("programs", pr.id, { archived: true }); render();
    undoToast(`${pr.name} archived. It is hidden for everyone; nothing is deleted.`, async () => { await save("programs", pr.id, { archived: false }); render(); });
  },
  async unarchive(el) { const pr = program(el.dataset.pid); await save("programs", pr.id, { archived: false }); toast(`${pr.name} restored`); render(); },
  newProgram() {
    modal(programForm(), d => bindProgramForm(d, async (row, det, logoIn) => {
      const r = await add("programs", { ...row, details: det });
      const logo = await saveLogo(r.id, logoIn); if (logo) await save("programs", r.id, { details: { ...det, logo } });
      const de = $("#de", d).value.trim().toLowerCase();
      if (de) { if (!EMAIL_RX.test(de)) toast("Driver email looks wrong. Add the driver from People."); else await add("invites", { email: de, program_id: r.id, role: "driver", group_id: null, full_name: $("#dn", d).value.trim(), phone: $("#dp", d).value.trim() }); }
      closeModal(); toast(de ? "Programme created and driver added" : "Programme created. Now add a driver and coaches."); go(`#/p/${r.id}`);
    }));
  },
  editProgram(el) {
    const p = program(el.dataset.pid);
    modal(programForm(p), d => { fillFiles(d); bindProgramForm(d, async (row, det, logoIn) => {
      const logo = await saveLogo(p.id, logoIn), cur = detailsOf(program(p.id));
      await save("programs", p.id, { ...row, details: { ...cur, ...det, ...(logo ? { logo } : {}) } }); closeModal(); render();
    }); });
  },
  pList(el) {
    const p = program(el.dataset.pid), k = el.dataset.k, [label, icon, , ph] = GUIDE[k];
    modal(`<form id="glf">${dhead(label, "One per line. Keep each one short.")}<textarea id="glt" rows="7" placeholder="${esc(ph)}">${esc((detailsOf(p)[k] || []).join("\n"))}</textarea>
      <div class="acts"><button class="btn go">${ico("check")}Save</button></div></form>`, d => $("#glf", d).onsubmit = async e => {
      e.preventDefault(); const list = $("#glt", d).value.split(/\n/).map(x => x.replace(/^\s*([-•*]|\d+[.)])\s*/, "").trim()).filter(Boolean).map(x => x.slice(0, 160)).slice(0, 12);
      await save("programs", p.id, { details: { ...detailsOf(program(p.id)), [k]: list } }); closeModal(); render();
    });
  },
  roleForm(el) {
    const pid = el.dataset.pid, r = el.dataset.id ? DB.program_roles.find(x => x.id === el.dataset.id) : null;
    const people = [...DB.program_members.filter(m => m.program_id === pid).map(m => [`u:${m.user_id}`, `${nameOf(m.user_id)} (${ROLE[m.role]})`]),
      ...DB.invites.filter(i => i.program_id === pid && !i.accepted_at).map(i => [`e:${i.email}`, `${i.full_name || i.email} (invited)`])];
    const sel = r ? (r.user_id ? `u:${r.user_id}` : r.email ? `e:${r.email}` : "") : "";
    modal(`<form id="rof">${dhead(r ? "Edit role" : "New role", "A role, who has it, by when, and what you expect.")}
      ${r ? "" : `<div class="sugs">${ROLE_IDEAS.map(([t, x]) => `<button type="button" class="sug" data-idea="${esc(t)}" data-x="${esc(x)}">${ico("plus")}${esc(t)}</button>`).join("")}</div>`}
      <label class="l" for="rot">${ico("flag")} Role</label><input id="rot" required maxlength="60" value="${esc(r ? r.title : "")}" placeholder="e.g. Kit lead">
      <label class="l" for="row">${ico("user")} Who</label><select id="row"><option value="">Not assigned yet</option>${people.map(([v, l]) => `<option value="${esc(v)}" ${v === sel ? "selected" : ""}>${esc(l)}</option>`).join("")}</select>
      <label class="l" for="rod">${ico("cal")} Deadline</label><input id="rod" type="date" value="${esc(r ? r.due || "" : addDays(today(), 7))}">
      <label class="l" for="rox">${ico("target")} What we expect, in one line</label><input id="rox" maxlength="120" value="${esc(r ? r.expect : "")}" placeholder="e.g. Bibs, balls and cones ready before every session">
      <div class="acts"><button class="btn go">${ico("check")}Save</button>${r ? `<button type="button" class="btn danger" data-act="roleDel" data-id="${r.id}">${ico("trash")}Delete</button>` : ""}</div></form>`, d => {
      $$("[data-idea]", d).forEach(b => b.onclick = () => { $("#rot", d).value = b.dataset.idea; $("#rox", d).value = b.dataset.x; });
      $("#rof", d).onsubmit = async e => {
        e.preventDefault(); const w = $("#row", d).value;
        const row = { title: $("#rot", d).value.trim(), expect: $("#rox", d).value.trim(), due: $("#rod", d).value || null, user_id: w.startsWith("u:") ? w.slice(2) : null, email: w.startsWith("e:") ? w.slice(2) : "" };
        if (r) await save("program_roles", r.id, row); else await add("program_roles", { ...row, program_id: pid, done: false });
        closeModal(); render();
      };
    });
  },
  async roleToggle(el) { const r = DB.program_roles.find(x => x.id === el.dataset.id), was = r.done; await save("program_roles", r.id, { done: !was }); render(); toast(was ? `${r.title} is open again` : `${r.title} marked done`); },
  async roleDel(el) { const r = DB.program_roles.find(x => x.id === el.dataset.id); await del("program_roles", r.id); closeModal(); render(); undoToast(`${r.title} deleted`, async () => { await add("program_roles", r); render(); }); },
  invite(el) {
    const pid = el.dataset.pid, gs = DB.groups.filter(g => g.program_id === pid);
    modal(`<form id="if">${dhead("Add a person", esc(program(pid).name))}
      <label class="l">${ico("flag")} Role</label>${isAdmin() ? chips("role", { coach: "Grid coach", driver: "Driver" }, "coach", false, { coach: "cone", driver: "flag" }) : `<p><b>Grid coach</b></p>`}<p class="mute small" id="rinfo">${esc(ROLE_INFO.coach)}</p>
      <label class="l" for="in">${ico("user")} Full name</label><input id="in" required maxlength="80" autocomplete="off">
      <label class="l" for="ie">${ico("mail")} Email</label><input id="ie" type="email" required autocomplete="off" placeholder="coach@example.org">
      <label class="l" for="ip">${ico("phone")} Phone</label><input id="ip" type="tel" maxlength="20" autocomplete="off" placeholder="+91 98000 00000">
      <label class="l" for="ig">${ico("users")} Grid (optional)</label><select id="ig"><option value="">No grid yet</option>${gs.map(g => `<option value="${g.id}">${esc(g.name)}</option>`).join("")}</select>
      <p class="mute small">They sign in to Khelum Huddle with this email and join right away. Send them the app link from the Me tab.</p>
      <div class="acts"><button class="btn go">${ico("plus")}Add</button></div></form>`, d => {
      $$("[data-chips=role] .chip", d).forEach(c => c.addEventListener("click", () => { $("#rinfo", d).textContent = ROLE_INFO[c.dataset.v]; }));
      $("#if", d).onsubmit = async e => {
        e.preventDefault();
        const email = $("#ie", d).value.trim().toLowerCase(), role = isAdmin() ? chipVal(d, "role") : "coach", gid = $("#ig", d).value || null;
        const known = DB.profiles.find(p => (p.email || "").toLowerCase() === email);
        const member = known && DB.program_members.find(m => m.program_id === pid && m.user_id === known.id);
        if (member && role === "coach") { if (gid && !coachesOf(gid).includes(known.id)) await add("group_coaches", { group_id: gid, user_id: known.id }); }
        else await add("invites", { email, program_id: pid, role, group_id: gid, full_name: $("#in", d).value.trim(), phone: $("#ip", d).value.trim() });
        if (API.mode === "demo") await refresh(true);
        closeModal(); toast(`${$("#in", d).value.trim() || email} added`); render();
      };
    });
  },
  peopleTemplate() { download("khelum-people-template.csv", PEOPLE_TEMPLATE); },
  peopleCsv(el) {
    const pid = el.dataset.pid, gs = DB.groups.filter(g => g.program_id === pid);
    modal(`${dhead("Add people from CSV", esc(program(pid).name))}
      <p class="mute small">First row: <code>full_name,email,phone,role,grid</code>. Role is coach or driver${isAdmin() ? "" : " (only an admin can add drivers)"}. Grid is the grid's name and can be left empty. <button class="lnk" data-act="peopleTemplate">Download a sample</button></p>
      <label class="upl wide"><input type="file" id="pcf" accept=".csv,text/csv,text/plain">${ico("upload")}<span>Choose CSV file</span></label><div id="pcp"></div>`, d => {
      $("#pcf", d).onchange = async () => {
        const f = $("#pcf", d).files[0]; if (!f) return;
        const have = new Set([...DB.program_members.filter(m => m.program_id === pid).map(m => (prof(m.user_id).email || "").toLowerCase()), ...DB.invites.filter(i => i.program_id === pid && !i.accepted_at).map(i => i.email)]);
        const seen = new Set(), list = peopleFromCSV(await f.text()).map(x => {
          const g = gs.find(g => g.name.toLowerCase() === x.grid.toLowerCase());
          const why = !EMAIL_RX.test(x.email) ? "no valid email" : have.has(x.email) ? "already added" : seen.has(x.email) ? "twice in file" : x.role === "driver" && !isAdmin() ? "admin adds drivers" : "";
          seen.add(x.email); return { ...x, gid: g ? g.id : null, gname: g ? g.name : x.grid ? `${x.grid}?` : "", why };
        });
        const ok = list.filter(x => !x.why);
        $("#pcp", d).innerHTML = !list.length ? `<p class="warn">No people found in this file.</p>` : `<p><b>${ok.length}</b> to add${list.length - ok.length ? `, ${list.length - ok.length} skipped` : ""}.</p>
          <div class="scroll short"><table class="t"><thead><tr><th>Name</th><th>Email</th><th>Phone</th><th>Role</th><th>Grid</th><th></th></tr></thead><tbody>${list.map(x => `<tr class="${x.why ? "mute" : ""}"><td>${esc(x.full_name)}</td><td>${esc(x.email)}</td><td>${esc(x.phone)}</td><td>${ROLE[x.role]}</td><td>${esc(x.gname)}</td><td>${esc(x.why)}</td></tr>`).join("")}</tbody></table></div>
          ${list.some(x => x.gname.endsWith("?")) ? `<p class="mute small">Grids marked ? were not found; those people are added without a grid.</p>` : ""}
          ${ok.length ? `<div class="acts"><button class="btn go" id="pcgo">${ico("plus")}Add ${ok.length} ${ok.length === 1 ? "person" : "people"}</button></div>` : ""}`;
        const b = $("#pcgo", d); if (b) b.onclick = async () => { b.disabled = true; for (const x of ok) await API.insert("invites", { email: x.email, program_id: pid, role: x.role, group_id: x.gid, full_name: x.full_name, phone: x.phone }); await refresh(API.mode === "demo"); closeModal(); toast(`${ok.length} added`); render(); };
      };
    });
  },
};

// ---------- group ----------
// a long list shows three rows, the rest fold away
const firstFew = (list, k = 3) => list.slice(0, k).map(s => sessionRow(s, false)).join("") +
  (list.length > k ? `<details class="more"><summary>${list.length - k} more</summary>${list.slice(k).map(s => sessionRow(s, false)).join("")}</details>` : "");
function groupScreen(gid, tab = "sessions") {
  const g = group(gid); if (!g) return notFound();
  const pr = program(g.program_id) || {}, ed = canEdit(gid);
  const n = playersOf(gid).length, drvG = isDriver(g.program_id);
  const gmore = moreMenu([ed && ["editGroup", "Edit grid details"], ["#/p/" + g.program_id, "Open the programme"], ["#/chat/" + g.program_id, "Programme chat"], drvG && ["delGroup", "Delete grid…"]], { gid }, `More for ${g.name}`);
  const cs0 = coachesOf(gid), calUrl = `#/cal/${iCoach(gid) ? "me" : `p-${g.program_id}`}/month/${today()}/${gid}`;
  let h = `${back("#/groups", pr.name || "Grids")}<div class="ghead" style="--gc:${gridColor(g)}"><div class="row0"><h1 class="grow">${esc(g.name)}</h1>${gmore}</div>
    <p>${gridTags(g)} · ${n}/${g.max_players} players</p><p class="gcoach">${ico("user")}${cs0.length ? cs0.map(u => esc(nameOf(u))).join(", ") : "No coach yet"}</p></div>
    <nav class="seg3">${[["sessions", "Sessions", "cal"], ["players", "Players", "users"], ["info", "Info", "info"]].map(([k, l, i]) => `<a href="#/g/${gid}/${k}" aria-current="${tab === k}">${ico(i)}${l}</a>`).join("")}</nav>`;
  if (tab === "players") {
    const done0 = sessionsOf(gid).filter(s => s.status === "done"), rate = p => done0.length ? done0.filter(s => (s.attendance || {})[p.id]).length / done0.length : 1;
    const careN = p => { const c = careOf(p.id); return c ? (c.need ? 100 : 0) + c.moons : 0; };
    const ps = playersOf(gid).slice().sort(PSORT === "att" ? (a, b) => rate(a) - rate(b) || a.full_name.localeCompare(b.full_name) : PSORT === "care" && ed ? (a, b) => careN(b) - careN(a) || a.full_name.localeCompare(b.full_name) : (a, b) => a.full_name.localeCompare(b.full_name));
    const sorts = { az: "A–Z", att: "Lowest attendance", ...(ed ? { care: "Check on first" } : {}) };
    h += `${ps.length ? `<div class="rbar"><p class="mute small">${n} of ${g.max_players} places filled</p>${ed ? addMenu([["addPlayer", "+ One player"], ["csv", "⇪ A list from a CSV file"]], { gid }, "Add players") : ""}</div>` : ""}
      ${n > g.max_players ? `<p class="warn">${n} players, over the maximum of ${g.max_players}.</p>` : ""}
      ${ps.length > 1 ? `<div class="psbar">${ps.length > 8 ? `<input type="search" id="pq" placeholder="Find a player" aria-label="Find a player">` : ""}<div class="calkey" aria-label="Sort players">${Object.entries(sorts).map(([k, l]) => `<button type="button" class="ck${(PSORT in sorts ? PSORT : "az") === k ? " on" : ""}" data-act="pSort" data-k="${k}" aria-pressed="${(PSORT in sorts ? PSORT : "az") === k}">${l}</button>`).join("")}</div></div>` : ""}
      ${ps.length ? `<ul class="plist" id="plist">${ps.map(p => {
        const done = sessionsOf(gid).filter(s => s.status === "done"), came = done.filter(s => (s.attendance || {})[p.id]).length;
        const notes = DB.player_notes.filter(x => x.player_id === p.id).length, c = ed ? careOf(p.id) : null;
        return `<li data-name="${esc(p.full_name.toLowerCase())}"><a class="grow pl" href="#/pl/${p.id}"><span class="av ${p.gender}">${esc(p.full_name.split(" ").map(w => w[0]).join("").slice(0, 2))}</span><span class="grow"><b>${esc(p.full_name)}</b><small>${PGENDER[p.gender]} · came ${came}/${done.length}${done.length ? ` (${Math.round(100 * came / done.length)}%)` : ""}${notes ? ` · ${notes} note${notes > 1 ? "s" : ""}` : ""}</small>${done.length ? `<span class="last4" aria-label="Last ${Math.min(4, done.length)} sessions: ${done.slice(-4).map(s => (s.attendance || {})[p.id] ? "here" : "away").join(", ")}">${done.slice(-4).map(s => `<i class="${(s.attendance || {})[p.id] ? "on" : ""}" title="${esc(nice(s.date))}"></i>`).join("")}</span>` : ""}</span>${c ? `<span class="mkmini">${c.stars.length ? `<span class="star">${ico("star")}${c.stars.length}</span>` : ""}${c.moons ? `<span class="moon ${c.need || ""}">${ico("moon")}${c.moons}</span>` : ""}</span>` : ""}<span class="chev">›</span></a></li>`;
      }).join("")}</ul>` : empty("No players yet. Upload a CSV file with each player's full name and gender, or add them one by one.", ed ? `<div class="acts"><button class="btn go" data-act="addPlayer" data-gid="${gid}">${ico("plus")}Add a player</button><button class="btn" data-act="csv" data-gid="${gid}">${ico("upload")}Upload a CSV list</button></div>` : "")}`;
  } else if (tab === "info") {
    const cs = coachesOf(gid), drv = isDriver(g.program_id);
    const pool = DB.program_members.filter(m => m.program_id === g.program_id && !cs.includes(m.user_id));
    h += `<section class="panel"><div class="row">${hd("info", "Details", "var(--sky)")}${ed ? `<button class="lnk" data-act="editGroup" data-gid="${gid}">${ico("edit")}Edit</button>` : ""}</div><dl class="dl"><dt>Programme</dt><dd>${esc(pr.name)}</dd><dt>Ages</dt><dd>${esc(ageText(g))}</dd>${g.grade ? `<dt>Grade</dt><dd>${esc(g.grade)}</dd>` : ""}<dt>Players</dt><dd>${GENDERS[g.gender]}, up to ${g.max_players}</dd><dt>Level</dt><dd>${cap(g.level)}</dd><dt>Venue</dt><dd>${g.venue ? `<a href="${esc(mapDir([g.venue, detailsOf(pr).venue].filter(Boolean).join(", ")))}" target="_blank" rel="noopener">${ico("pin")}${esc(g.venue)}</a>` : "–"}</dd></dl></section>
      <section class="panel">${hd("user", "Coaches", "var(--grape)")}<ul class="plist">${cs.map(u => { const P = prof(u), first = nameOf(u).split(" ")[0];
        return `<li class="prow"><span class="av">${esc(initials(u))}</span><span class="grow"><b>${esc(nameOf(u))}${u === ME.id ? ` <span class="mute small">(you)</span>` : ""}</b><small>${esc(P.phone || P.email || "")}</small></span>${moreMenu([...(u === ME.id ? [] : callOpts(first, P.email, P.phone)), drv && ["unassign", "Remove from this grid"]], { gid, uid: u }, `More for ${nameOf(u)}`)}</li>`; }).join("") || `<li class="mute">No coach yet.</li>`}</ul>
      ${drv && pool.length ? `<div class="fxsel mt"><label class="fxrow"><span>${ico("plus")}Coach</span><select data-coach="${gid}"><option value="" selected>Choose…</option>${pool.map(m => `<option value="${m.user_id}">${esc(nameOf(m.user_id))} (${ROLE[m.role]})</option>`).join("")}</select></label></div>` : ""}
      ${drv ? `<p class="mute small">To add someone new, invite them from the <a href="#/p/${g.program_id}/people">programme page</a>.</p>` : ""}</section>`;
  } else {
    const ss = sessionsOf(gid), t = today();
    const up = ss.filter(s => s.date >= t), past = ss.filter(s => s.date < t).reverse();
    const done = ss.filter(s => s.status === "done").length, all = ss.filter(s => s.status !== "cancelled").length;
    const add = isDriver(g.program_id) ? addMenu([["calendar", "▦ Build a calendar"], ["addSession", "+ One session"]], { gid }, "Add sessions") : ed ? `<button class="btn" data-act="addSession" data-gid="${gid}">${ico("plus")}One session</button>` : "";
    const nx = ss.find(s => s.date >= t && !["done", "cancelled"].includes(s.status)), wk = ss.filter(s => s.date >= t && s.date <= addDays(t, 7) && s.status !== "cancelled");
    const dn = ss.filter(s => s.status === "done"), roll = n * dn.length, here = dn.reduce((a, s) => a + present(s), 0);
    if (nx) h += nextCard(nx);
    if (ss.length) h += `<div class="kpis"><a class="kpi" href="${calUrl}"><b>${done}<small>/${all}</small></b><span>sessions done</span></a><div class="kpi"><b>${roll ? Math.round(100 * here / roll) + "%" : "–"}</b><span>attendance</span></div><a class="kpi" href="${calUrl.replace("/month/", "/week/")}"><b>${wk.filter(hasPlan).length}<small>/${wk.length}</small></b><span>plans ready, 7 days</span></a></div>`;
    // turnout for the last eight finished sessions, one bar each
    const lastDone = dn.slice(-8);
    if (lastDone.length >= 2 && n) h += `<div class="turn" aria-label="Players at the last ${lastDone.length} sessions">${lastDone.map(s => { const k = present(s); return `<a href="#/s/${s.id}" title="${esc(nice(s.date))}: ${k} of ${n}"><i style="height:${Math.max(6, Math.round(100 * k / n))}%"></i><small>${k}</small></a>`; }).join("")}</div><p class="turnl mute small">Players at the last ${lastDone.length} sessions</p>`;
    const needPlan = up.filter(s => s.status === "unplanned");
    h += `<div class="rbar"><a class="lnk" href="${calUrl}">${ico("cal")}See in calendar</a>${add}</div>
      ${!ss.length ? empty(isDriver(g.program_id) ? "No sessions yet. Build the calendar: dates, days, time and number of sessions." : "No sessions yet. Your driver builds the calendar, or add a session yourself.") : ""}
      ${up.length ? `${hd("cal", "Upcoming", "var(--sky)", "h2", "sh")}${ed && needPlan.length && needPlan.length < up.length ? `<div class="calkey gupf">${[["all", "All"], ["plan", `Needs a plan (${needPlan.length})`]].map(([k, l]) => `<button type="button" class="ck${GUP === k ? " on" : ""}" data-act="gUp" data-k="${k}" aria-pressed="${GUP === k}">${l}</button>`).join("")}</div>` : ""}${firstFew(GUP === "plan" && ed && needPlan.length ? needPlan : up)}` : ""}
      ${past.length ? `${hd("clock", "Past", "var(--mute)", "h2", "sh")}${firstFew(past)}` : ""}`;
  }
  view.innerHTML = h;
  const pq = $("#pq");
  if (pq) pq.addEventListener("input", () => { const v = pq.value.trim().toLowerCase(); $$("#plist > li").forEach(li => { li.hidden = !!v && !li.dataset.name.includes(v); }); });
}
let PSORT = "az", ATTF = "all", RC = null, GUP = "all", RUN = null;
// "Run the session": one activity at a time with a countdown, so the coach can leave the phone on the bench
function runSegs(p) { return [...(p.warm || []).map(x => ["Warm-up", x.title, x.min]), ...(p.core || []).map(x => ["Core", x.title, x.min]),
  p.refMin ? ["Reflection", p.topic ? `Talk about ${p.topic}` : "Players reflect", p.refMin] : null, p.closeMin ? ["Takeaway", p.takeaway || "Wrap up", p.closeMin] : null].filter(Boolean); }
function runDraw() { const R = RUN, sg = R.segs[R.i], nx = R.segs[R.i + 1];
  modal(`${dhead("Run the session", `${R.i + 1} of ${R.segs.length}`)}<div class="rcbar"><i style="width:${(100 * R.i / R.segs.length).toFixed(1)}%"></i></div>
    <p class="runk">${esc(sg[0])}</p><p class="rcname">${esc(sg[1])}</p><p class="runt" id="runt" aria-live="off"></p>
    <p class="mute center small">${nx ? `Next: <b>${esc(nx[1])}</b> · ${nx[2]} min` : "Last one. Well done, coach!"}</p>
    <div class="rcbtns"><button class="btn" data-act="runMove" data-d="-1" ${R.i ? "" : "disabled"}>${ico("prev")}Back</button><button class="btn go" data-act="runMove" data-d="1">${nx ? `Next${ico("next")}` : `${ico("check")}Finish`}</button></div>`);
  runTick(); }
function runTick() { const R = RUN, el = $("#runt"); if (!R || !el) return; const left = R.segs[R.i][2] * 60 - Math.floor((Date.now() - R.at) / 1000);
  el.textContent = left > 0 ? `${Math.floor(left / 60)}:${String(left % 60).padStart(2, "0")}` : "Time's up";
  el.classList.toggle("up", left <= 0); if (left === 0 && navigator.vibrate) navigator.vibrate([200, 100, 200]); }
function runStop() { if (!RUN) return; clearInterval(RUN.t); if (RUN.lock) RUN.lock.release().catch(() => {}); RUN = null; }
function rcDraw() { const s = DB.sessions.find(x => x.id === RC.sid), ps = playersOf(s.group_id), x = ps[RC.i], on = !!(s.attendance || {})[x.id];
  modal(`${dhead("Roll call", `${RC.i + 1} of ${ps.length}`)}<div class="rcbar"><i style="width:${(100 * RC.i / ps.length).toFixed(1)}%"></i></div>
    <p class="rcname">${esc(x.full_name)}</p><p class="mute center small">${on ? "Ticked as here" : "Not ticked yet"}</p>
    <div class="rcbtns"><button class="btn rcaway" data-act="rcMark" data-v="away">${ico("x")}Away</button><button class="btn go" data-act="rcMark" data-v="here">${ico("check")}Here</button></div>
    ${RC.i ? `<button class="lnk rcback" data-act="rcBack">${ico("prev")}Back to ${esc(ps[RC.i - 1].full_name.split(" ")[0])}</button>` : ""}`); }
// show all, only those here, or only those away; plus the name search
function attFilter() { const v = ($("#aq") || {}).value; const q = (v || "").trim().toLowerCase();
  $$("#alist > li").forEach(li => { const on = $("input", li).checked; li.hidden = (!!q && !li.dataset.name.includes(q)) || (ATTF === "here" && !on) || (ATTF === "away" && on); }); }

function calendarForm(g) {
  const pr = program(g.program_id) || {}, ss = sessionsOf(g.id);
  const start = ss.length ? addDays(ss[ss.length - 1].date, 1) : (pr.start_date && pr.start_date > today() ? pr.start_date : today());
  return `<form id="cf">${dhead("Build calendar", `${esc(g.name)}${ss.length ? ` · adds after the ${ss.length} sessions already there` : ""}`)}
    <div class="row2"><div><label class="l" for="cs">First date</label><input id="cs" type="date" required value="${start}"></div><div><label class="l" for="cn">Number of sessions</label><input id="cn" type="number" min="1" max="200" required value="18"></div></div>
    <label class="l">Days</label>${chips("days", { 1: "Mon", 2: "Tue", 3: "Wed", 4: "Thu", 5: "Fri", 6: "Sat", 0: "Sun" }, ["1", "3", "5"], true)}
    <div class="row2"><div><label class="l" for="ct">Starts at</label><input id="ct" type="time" required value="16:00"></div><div><label class="l" for="ce">Ends at</label><input id="ce" type="time" required value="17:00"></div></div>
    <label class="check"><input type="checkbox" id="con" ${ss.length ? "" : "checked"}> First session is onboarding</label>
    <p class="note" id="cprev"></p>
    <div class="acts"><button class="btn go">Add sessions</button></div></form>`;
}
function calDates(start, days, total) {
  const out = []; let d = start, guard = 0;
  while (out.length < total && guard++ < 2000) { if (days.includes(pd(d).getDay())) out.push(d); d = addDays(d, 1); }
  return out;
}

// ---------- session ----------
// the line above the attendance list: how many came, and one control for everyone
const attBar = (sid, here, all) => `<div class="rbar attbar">${all > 1 ? `<button class="btn sm rc" data-act="rollCall" data-sid="${sid}">${ico("present")}Roll call</button>` : ""}<p class="mute small">${here ? `${here} here · ${all - here} away${here === all ? ". Untick anyone missing." : ""}` : "Tick each player who came."}</p>${here ? addMenu([here < all && ["allHere", "Mark everyone here"], ["noneHere", "Clear all ticks"]], { sid }, "Everyone", "users", "Everyone", "alt") : `<button class="btn sm go" data-act="allHere" data-sid="${sid}">${ico("check")}Mark all here</button>`}</div>`;
function sessionScreen(sid) {
  const s = DB.sessions.find(x => x.id === sid); if (!s) return notFound();
  const g = group(s.group_id) || {}, ed = canEdit(s.group_id), { n, of } = numberOf(s), ps = playersOf(s.group_id);
  const p = s.plan, att = s.attendance || {};
  let h = `${back(`#/g/${g.id}`, g.name || "Grid")}
    <div class="shead ${s.status} ${s.kind}${accCls(program(g.program_id))}"${accentVars(program(g.program_id))}><p class="mute small">${s.status === "cancelled" ? "Cancelled" : `Session ${n} of ${of}`} · ${esc(ageText(g))}${g.grade ? " · " + esc(g.grade) : ""} · ${GENDERS[g.gender] || ""}</p>
    <h1>${esc(nice(s.date))}${s.start_time ? ` · ${esc(s.start_time)}${s.end_time ? "–" + esc(s.end_time) : ""}` : ""}</h1>
    <div class="smeta">${ed ? `<label class="kindsel">${ico((KIND_ICO[s.kind] || KIND_ICO.training)[0])}<select data-sess="kind" data-sid="${sid}" aria-label="Type of session">${Object.entries(KINDS).map(([k, v]) => `<option value="${k}" ${k === s.kind ? "selected" : ""}>${esc(v)}</option>`).join("")}</select></label>` : `<span class="kindsel ro">${ico((KIND_ICO[s.kind] || KIND_ICO.training)[0])}${esc(KINDS[s.kind] || "")}</span>`}
      <span class="st ${s.status}">${ico(STATUS_ICO[s.status])}${STATUS[s.status]}</span>${s.date >= today() && !["done", "cancelled"].includes(s.status) ? (([c, k]) => `<span class="cd ${k}">${esc(c)}</span>`)(countdown(s)) : ""}</div>
    <p class="swho">${g.venue ? `<a href="${esc(mapDir([g.venue, detailsOf(program(g.program_id) || {}).venue].filter(Boolean).join(", ")))}" target="_blank" rel="noopener">${ico("pin")}${esc(g.venue)}</a>` : ""}<span>${ico("user")}${coachesOf(g.id).map(u => esc(nameOf(u).split(" ")[0])).join(", ") || "No coach yet"}</span></p>
    ${moreMenu([ed && ["editTime", "Change date or time"], ["sharePlan", "Share the plan"], s.status !== "cancelled" && s.date >= today() && ["sesIcs", "Add to phone calendar"], ["#/g/" + g.id, `Back to ${esc(g.name || "the grid")}`],
      ed && (s.status === "cancelled" ? [`status|${hasPlan(s) ? "planned" : "unplanned"}`, "Bring the session back"] : s.status !== "done" && ["status|cancelled", "Cancel this session"]), ed && ["delSession", "Delete session"]], { sid }, "Session options")}</div>`;

  // earlier and later sessions of this grid, one tap (or a swipe) away
  const all = sessionsOf(g.id), at = all.findIndex(x => x.id === sid), prv = all[at - 1], nxt = all[at + 1];
  h += `<nav class="snav" aria-label="Other sessions">${prv ? `<a href="#/s/${prv.id}" data-snav="prev">${ico("prev")}<span><small>Earlier</small>${esc(nice(prv.date))}</span></a>` : "<span></span>"}${nxt ? `<a href="#/s/${nxt.id}" data-snav="next"><span><small>Later</small>${esc(nice(nxt.date))}</span>${ico("next")}</a>` : "<span></span>"}</nav>`;
  // plan: the coach chooses how to build it; the plan itself is edited in the step-by-step planner
  const has = !!(p && hasActs(p));
  const lastPlan = all.slice(0, Math.max(0, at)).reverse().find(x => x.plan && hasActs(x.plan));
  // where the coach is in this session, and the next thing to do
  if (ed && s.status !== "cancelled") {
    const steps = [["plan", "Plan", "list", hasPlan(s)], ["att", "Attendance", "present", present(s) > 0], ["fin", "Done", "check", s.status === "done"]];
    const cur = (steps.find(x => !x[3]) || [])[0];
    h += `<ol class="flow" aria-label="Session steps">${steps.map(([k, l, i, ok], n) => `<li class="${ok ? "ok" : k === cur ? "now" : ""}"><button data-act="jump" data-to="#${k}" ${k === cur ? 'aria-current="step"' : ""}><span class="fn">${ok ? ico("check") : n + 1}</span>${l}</button></li>`).join("")}</ol>`;
  }
  const dr = ed && savedDraft(sid);
  if (dr) h += `<div class="banner draftb">${ico("edit")}<div><p><b>You have an unsaved plan.</b> Pick up where you left off${dr.at ? ` (last edited ${(w => /^[TY]/.test(w) ? w.toLowerCase() : "on " + esc(w))(when(ds(new Date(dr.at))))})` : ""}.</p><div class="rbar"><a class="btn go sm" href="#/plan/${sid}/${esc(dr.step || "review")}">Continue</a><button class="btn sm" data-act="pDiscard" data-sid="${sid}">Discard</button></div></div></div>`;
  h += `<section class="panel" id="plan"><div class="row">${hd("list", "Plan", "var(--grape)")}${has ? `<span class="mute small">${ico("clock")} ${planMinutes(p)} min</span>` : ""}</div>`;
  if (!has) {
    h += ed ? `<a class="tile main" style="--c:var(--cone)" href="#/fix/${sid}/area"><span class="badge">${ico("target")}</span><span><b>Fix a problem</b><small>4 taps → a plan for your group</small></span><span class="chev">›</span></a>
      <p class="or">or</p><div class="tiles three mini">
        <a class="tile" style="--c:var(--grape)" href="#/ai/${sid}"><span class="badge">${ico("spark")}</span><b>Helper</b></a>
        <button class="tile" style="--c:var(--pitch)" data-act="pNew" data-sid="${sid}"><span class="badge">${ico("list")}</span><b>Step by step</b></button>
        <label class="tile" style="--c:var(--sky)"><input type="file" class="sr" accept="image/*,application/pdf" multiple data-act="planFiles" data-sid="${sid}"><span class="badge">${ico("camera")}</span><b>Photo</b></label></div>
      ${lastPlan ? `<button class="btn wide reuse" data-act="reusePlan" data-sid="${sid}" data-from="${lastPlan.id}">${ico("refresh")}Use last session's plan <small>(${esc(nice(lastPlan.date))} · ${planMinutes(lastPlan.plan)} min)</small></button>` : ""}` : `<p class="mute">No plan yet.</p>`;
  } else {
    const nextOpen = all.slice(at + 1).find(x => x.status === "unplanned");
    h += (s.date === today() && s.status !== "cancelled" ? `<button class="btn wide reuse runb" data-act="runStart" data-sid="${sid}">${ico("clock")}Run the session <small>activity by activity, with a timer</small></button>` : "")
      + planView(p) + (ed && nextOpen ? `<button class="btn wide reuse" data-act="copyNext" data-sid="${sid}" data-to="${nextOpen.id}">${ico("refresh")}Use this plan next time <small>(${esc(when(nextOpen.date))})</small></button>` : "")
      + (ed ? `<div class="rbar mt"><button class="btn go" data-act="pEdit" data-sid="${sid}">${ico("edit")}Edit plan</button>${addMenu([[`#/fix/${sid}/area`, "Fix a problem"], [`#/ai/${sid}`, "Ask the helper"]], { sid }, "Other ways to plan", "spark", "More ways", "alt")}</div>` : "");
  }
  const files = s.attachments || [];
  if (files.length || (ed && has)) h += `<h3 class="sh3">${ico("camera")} Photos and PDFs</h3><div class="files">${files.map((f, i) => `<div class="fbox">${fileView(f)}${ed ? `<button class="x sm" data-act="rmFile" data-sid="${sid}" data-i="${i}" aria-label="Remove ${esc(f.name)}">${ico("x")}</button>` : ""}</div>`).join("")}
    ${ed ? `<label class="upl"><input type="file" accept="image/*,application/pdf" multiple data-act="planFiles" data-sid="${sid}">${ico("camera")}<span>Add</span></label>` : ""}</div>`;
  h += `</section>`;

  // attendance
  const here = ps.filter(x => att[x.id]).length;
  // earlier sessions of this grid where attendance was taken: for "same as last time" and "missed the last two"
  const taken = all.slice(0, Math.max(0, at)).filter(x => present(x) > 0).reverse(), lastAtt = taken[0];
  const missed = x => ed && taken.length >= 2 && taken.slice(0, 2).every(t => !(t.attendance || {})[x.id]);
  const usual = taken.length >= 2 ? Math.round(taken.slice(0, 6).reduce((t, x) => t + ps.filter(p => (x.attendance || {})[p.id]).length, 0) / Math.min(6, taken.length)) : null;
  h += `<section class="panel" id="att"><div class="row">${hd("present", "Attendance")}<span class="big">${here}<small>/${ps.length}</small></span></div>
    ${usual != null && ps.length ? `<p class="usual mute small">Usually ${usual} of ${ps.length} come.</p>` : ""}
    ${ps.length ? `${ed ? attBar(sid, here, ps.length) : ""}
    ${ed && !here && lastAtt ? `<button class="btn wide reuse" data-act="attSame" data-sid="${sid}" data-from="${lastAtt.id}">${ico("refresh")}Same as last time <small>(${present(lastAtt)} on ${esc(nice(lastAtt.date))})</small></button>` : ""}
    ${ps.length > 6 ? `<div class="psbar">${ps.length > 8 ? `<input type="search" id="aq" placeholder="Find a player" aria-label="Find a player">` : ""}<div class="calkey" aria-label="Show players">${[["all", "All"], ["here", "Here"], ["away", "Away"]].map(([k, l]) => `<button type="button" class="ck${ATTF === k ? " on" : ""}" data-act="attF" data-k="${k}" aria-pressed="${ATTF === k}">${l}</button>`).join("")}</div></div>` : ""}
    <ul class="att" id="alist">${ps.map(x => {
      const note = DB.player_notes.find(nt => nt.player_id === x.id && nt.date === s.date);
      return `<li data-name="${esc(x.full_name.toLowerCase())}"><label><input type="checkbox" data-act="mark" data-sid="${sid}" data-pid="${x.id}" ${att[x.id] ? "checked" : ""} ${ed ? "" : "disabled"}><span>${esc(x.full_name)}</span>${missed(x) ? `<em class="miss" title="Away the last two times attendance was taken">Missed 2</em>` : ""}</label>
        ${ed ? (() => { const st = markOn(x.id, sid, "star"), mo = markOn(x.id, sid, "moon");
          return `${st || mo || note ? `<span class="mkon">${st ? `<span class="mk1 star" title="Star">${ico("star")}</span>` : ""}${mo ? `<span class="mk1 moon" title="Moon">${ico("moon")}</span>` : ""}${note ? `<span class="mk1 nt" title="${esc(note.note)}">${ico("edit")}</span>` : ""}</span>` : ""}
          <label class="mkmenu" title="Star, moon or note">${ico("more")}<select data-kid="${x.id}" data-sid="${sid}" aria-label="Star, moon or note for ${esc(x.full_name)}"><option value="" selected>${esc(x.full_name)}</option><option value="star">★ ${st ? "Star given: change" : "Give a star"}</option><option value="moon">☾ ${mo ? "Moon noted: change" : "Not their best day"}</option><option value="note">✎ ${note ? "Edit note" : "Add a note"}</option></select></label>`; })() : ""}</li>`;
    }).join("")}</ul>` : empty(`No players in this grid yet.`, ed ? `<a class="btn" href="#/g/${g.id}/players">${ico("plus")}Add players</a>` : "")}</section>`;

  // notes + finish
  if (ed && s.status !== "cancelled") {
    h += `<section class="panel">${hd("hello", "Huddle", "var(--berry)")}
      <div class="acts0"><button class="btn go" data-act="huddle" data-sid="${sid}">${ico("hello")}Show players</button></div>
      ${fold("bulb", "Coach reminders", `<p class="small"><b>Before</b></p><ul>${CC.coach.before.map(x => `<li>${esc(x)}</li>`).join("")}</ul><p class="small"><b>During</b></p><ul>${CC.coach.during.map(x => `<li>${esc(x)}</li>`).join("")}</ul><p class="small"><b>After</b></p><ul>${CC.coach.after.map(x => `<li>${esc(x)}</li>`).join("")}</ul><a class="btn sm" href="#/guide/safe">${ico("shield")}Keeping children safe</a>`, false, "var(--amber)")}</section>`;
  }
  h += `<section class="panel" id="fin">${hd("edit", "Session notes", "var(--amber)")}${ed ? `<textarea id="snotes" data-sid="${sid}" placeholder="What went well, what to change next time">${esc(s.notes)}</textarea>` : `<p>${esc(s.notes) || "–"}</p>`}
    ${ed ? `<div class="acts">${s.status === "done" || s.status === "cancelled" ? `<button class="btn" data-act="status" data-sid="${sid}" data-v="${hasPlan(s) ? "planned" : "unplanned"}">${ico("refresh")}${s.status === "done" ? "Reopen" : "Bring it back"}</button>` : `<button class="btn go wide" data-act="status" data-sid="${sid}" data-v="done">${ico("check")}Mark session done</button>`}</div>
    <p class="mute small center">Share, cancel or delete from ${ico("more")} at the top.</p>` : ""}</section>`;
  view.innerHTML = h;
  fillFiles(view); attFilter();
  const aq = $("#aq"); if (aq) aq.addEventListener("input", attFilter);
  const ta = $("#snotes"); if (ta) ta.onchange = () => save("sessions", sid, { notes: ta.value });
}
const planOf = s => JSON.parse(JSON.stringify(s.plan || newPlan(s, false)));
async function setPlan(s, p) {
  const patch = { plan: p }; if (s.status === "unplanned") patch.status = "planned";
  await save("sessions", s.id, patch); render();
}

// ---------- session planner: five short steps; the coach decides, suggestions only help ----------
const FOC = window.KHELUM_FOCUS || {};
const FOCI = { attacking: { icon: "attack", c: "var(--cone)" }, defending: { icon: "shield", c: "var(--sky)" }, both: { icon: "swap", c: "var(--grape)" } };
const STEPS = [["focus", "Focus", "target"], ["points", "Points", "bulb"], ["acts", "Activities", "cone"], ["ask", "Questions", "ask"], ["review", "Review", "check"]];
const uniq = a => [...new Set(a.filter(Boolean))];
const hasActs = p => ((p.warm || []).length + (p.core || []).length) > 0;
const mins = list => (list || []).reduce((t, x) => t + (x.min || 0), 0);
// words coaches added: shared with every coach
const words = (kind, f = {}) => (DB.plan_words || []).filter(w => w.kind === kind && (!f.focus || !w.focus || w.focus === f.focus) && (!f.topic || w.topic === f.topic));
const topicsFor = focus => [...(FOC[focus] ? FOC[focus].topics : []), ...words("topic", { focus }).map(w => ({ name: w.text, theme: "", points: [], ask: [], own: w }))];
const topicObj = (focus, name) => topicsFor(focus).find(t => t.name === name) || Object.values(FOC).flatMap(f => f.topics).find(t => t.name === name) || { name, theme: "", points: [], ask: [] };
const pointSugs = p => uniq([...topicObj(p.focus, p.today).points, ...words("point", { topic: p.today }).map(w => w.text)]);
const askSugs = p => uniq([...topicObj(p.focus, p.today).ask, ...words("question", { topic: p.today }).map(w => w.text)]);
const lifeQs = p => { const t = K.topics[p.topic]; return t ? (young(p.age || "") ? t.young : t.older) : []; };
const refSugs = (p, g) => uniq([...((K.topics[p.topic] || {})[young(g.age_group) ? "young" : "older"] || []), ...words("question", { topic: p.topic }).map(w => w.text)]);

// the plan being edited lives here (and in sessionStorage) until the coach saves it
let DRAFT = null;
const draftKey = sid => "hub.draft." + sid;
function toV2(s) {
  const g = group(s.group_id) || {};
  const p = s.plan ? JSON.parse(JSON.stringify(s.plan)) : newPlan(s, false);
  Object.assign(p, { v: 2, focus: p.focus || "", today: p.today || "", goal: p.goal || "", points: p.points || [], warm: p.warm || [], core: p.core || [], questions: p.questions || [], length: p.length || 60 });
  if (p.refMin == null) p.refMin = planAge(g.age_group) === "U8" ? 5 : 10;
  if (p.closeMin == null) p.closeMin = 5;
  return p;
}
function loadDraft(sid) {
  if (DRAFT && DRAFT.sid === sid) return DRAFT;
  const d = savedDraft(sid); if (d) return (DRAFT = d);
  return (DRAFT = { sid, p: toV2(DB.sessions.find(x => x.id === sid)), ai: null });
}
// kept on the phone (not just this tab) so a half-made plan survives closing the app
const savedDraft = sid => { try { const d = JSON.parse(localStorage.getItem(draftKey(sid))); return d && d.p ? d : null; } catch { return null; } };
const keepDraft = () => { try { DRAFT.at = Date.now(); localStorage.setItem(draftKey(DRAFT.sid), JSON.stringify(DRAFT)); } catch {} };
const dropDraft = sid => { try { localStorage.removeItem(draftKey(sid)); sessionStorage.removeItem(draftKey(sid)); } catch {} if (DRAFT && DRAFT.sid === sid) DRAFT = null; };
const fromAI = t => !!(DRAFT && DRAFT.ai && (DRAFT.ai.marks || []).includes(t));
const aiTag = t => fromAI(t) ? ` <span class="ai-mark" title="Suggested by the helper">${ico("spark")}</span>` : "";
// suggestions as one dropdown: pick one and it's added (✦ marks the helper's ideas)
const sugSel = (act, list, label, extra = "") => list.length ? `<select class="addsel" data-sug="${act}" ${extra} aria-label="${esc(label)}"><option value="" selected>+ ${esc(label)}</option>${list.map(x => `<option value="${esc(x)}">${fromAI(x) ? "✦ " : ""}${esc(x)}</option>`).join("")}</select>` : "";
const sugBtn = (act, text, extra = "") => `<button class="sug ${fromAI(text) ? "ai" : ""}" data-act="${act}" data-v="${esc(text)}" ${extra}>${ico(fromAI(text) ? "spark" : "plus")}${esc(text)}</button>`;
const addRow = (kind, ph, extra = "") => `<form class="addrow" data-add="${kind}" ${extra}><input maxlength="120" placeholder="${esc(ph)}" aria-label="${esc(ph)}"><button class="btn go ib" aria-label="Add">${ico("plus")}</button></form>`;
// one ⋯ per planned item instead of up/down/remove buttons; "action:x" passes x as data-d (and data-id)
const piMenu = (label, opts, data) => moreMenu(opts, data, label).replace("<select data-menu", "<select data-pi");
const itemOpts = (k, i, n, extra = []) => [...extra, i > 0 && ["pMove:-1", "Move up"], i < n - 1 && ["pMove:1", "Move down"], ["pDel", "Remove"]];
// minutes as one small list instead of − and +
const minSel = (cur, data, lo = 5, hi = 60) => { const vals = []; for (let m = lo; m <= hi; m += 5) vals.push(m); if (!vals.includes(cur)) vals.push(cur);
  return `<label class="minsel"><select data-pi${menuData(data)} aria-label="Minutes">${vals.sort((a, b) => a - b).map(m => `<option value="pSetMin:${m}" ${m === cur ? "selected" : ""}>${m}′</option>`).join("")}</select></label>`; };
const SLOTS = { warm: ["Warm-up and connection", "w", "sun"], core: ["Core: practise, then play", "c", "cone"] };

function timeBar(p) {
  const w = mins(p.warm), c = mins(p.core), tot = w + c + p.refMin + p.closeMin, L = p.length, max = Math.max(L, tot);
  const seg = (k, m) => m ? `<i class="${k}" style="width:${(100 * m / max).toFixed(1)}%"></i>` : "";
  return `<div class="tbar ${tot > L ? "over" : ""}" role="img" aria-label="${tot} of ${L} minutes planned">${seg("w", w)}${seg("c", c)}${seg("r", p.refMin)}${seg("t", p.closeMin)}</div>
    <div class="row small"><div class="legend"><span style="--k:var(--sky)">Warm-up ${w}′</span><span style="--k:var(--pitch)">Core ${c}′</span><span style="--k:var(--bib)">Reflection ${p.refMin}′</span><span style="--k:var(--cone)">Takeaway ${p.closeMin}′</span></div><b class="${tot > L ? "warn" : ""}">${tot} / ${L} min</b></div>
    ${tot !== L && p.core.length ? `<p class="tfit"><span>${tot > L ? `${tot - L} min over` : `${L - tot} min free`}</span><button class="btn sm" data-act="pFit">${ico("clock")}Fit to ${L} min</button></p>` : ""}`;
}
// a saved plan, read-only (session screen and the review step)
function planView(p) {
  const F = p.focus && FOC[p.focus];
  const acts = (k, n) => { const [label, cls, icon] = SLOTS[k]; return `<div class="blk ${cls}"><div class="bh"><h3>${ico(icon)}${n} · ${label}</h3><span>${mins(p[k])}′</span></div>
    ${(p[k] || []).map(it => `<div class="it">${it.id && act(it.id) ? `<button class="lnk grow" data-act="showAct" data-id="${esc(it.id)}">${esc(it.title)}</button>` : `<b class="grow">${esc(it.title)}</b>`}<span>${it.min}′</span>
      ${itemDiagram(it)}${srcLink(it)}${it.how ? `<p class="how">${esc(it.how)}</p>` : ""}${(it.ask || []).length ? `<ul class="asks">${it.ask.map(q => `<li>${ico("ask")}<span>${esc(q)}</span></li>`).join("")}</ul>` : ""}</div>`).join("") || `<p class="mute small">Nothing here yet.</p>`}</div>`; };
  return `${p.focus || p.today || (p.points || []).length ? `<div class="blk f"><div class="bh"><h3>${ico(F ? FOCI[p.focus].icon : "target")}${esc(p.today || (F ? F.label : "Focus"))}</h3>${F ? tag(F.label, "p") : ""}</div>
      ${p.fix && p.fix.own ? `<p class="small">${ico("ask")} <b>You said:</b> “${esc(p.fix.own)}”</p>` : ""}${p.goal ? `<p class="small">${ico("target")} <b>Players get better at:</b> ${esc(p.goal)}</p>` : ""}
      ${(p.points || []).length ? `<ol class="pts">${p.points.map(x => `<li>${esc(x)}</li>`).join("")}</ol>` : ""}</div>` : ""}
    <p class="small">${p.topic ? tag(p.topic) : ""}${p.theme ? tag(p.theme, "k") : ""}</p>
    ${p.cue ? `<div class="cue"><span>${ico("hello")} Say to players</span><b>“${esc(p.cue)}”</b></div>` : ""}${p.corners ? cornerRow(p.corners) : ""}
    ${acts("warm", 1)}${acts("core", 2)}
    <div class="blk r"><div class="bh"><h3>${ico("ask")}3 · Reflection</h3><span>${p.refMin}′</span></div><ul>${(p.questions || []).map(q => `<li>${esc(q)}</li>`).join("")}</ul></div>
    <div class="blk t"><div class="bh"><h3>${ico("star")}4 · Takeaway</h3><span>${p.closeMin}′</span></div><p class="take">“${esc(p.takeaway)}”</p></div>
    ${p.tip ? `<p class="note small">${ico("bulb")} ${esc(p.tip)}</p>` : ""}`;
}

function planScreen(sid, step = "focus") {
  const s = DB.sessions.find(x => x.id === sid); if (!s) return notFound();
  if (!canEdit(s.group_id)) return go(`#/s/${sid}`);
  const g = group(s.group_id) || {}, d = loadDraft(sid), p = d.p; if (d.step !== step) { d.step = step; if (savedDraft(sid)) keepDraft(); }
  const si = Math.max(0, STEPS.findIndex(x => x[0] === step)), ready = [!!(p.focus && p.today), p.points.length > 0, hasActs(p), true, true];
  const all = sessionsOf(g.id), prior = all.slice(0, Math.max(0, all.findIndex(x => x.id === sid))).reverse().find(x => x.plan && hasActs(x.plan));
  const upc = s.date >= today() && !["done", "cancelled"].includes(s.status);
  let h = `${back(`#/s/${sid}`, `${g.name} · ${nice(s.date)}`)}
    <p class="pctx" style="--gc:${gridColor(g)}"><i></i><b>${esc(g.name || "Grid")}</b>${g.age_group ? `<span>${esc(ageText(g))}</span>` : ""}<span>${ico("user")}${playersOf(g.id).length}</span>${upc ? (([c, k]) => `<span class="cd ${k}">${esc(c)}</span>`)(countdown(s)) : ""}<span class="pstep">Step ${si + 1} of 5</span></p>
    <ol class="steps">${STEPS.map(([k, l, ic], i) => `<li class="${i === si ? "now" : ready[i] && i < si ? "done" : ""}"><a href="#/plan/${sid}/${k}" aria-label="Step ${i + 1}: ${l}" ${i === si ? 'aria-current="step"' : ""}>${ico(ic)}</a>${l}</li>`).join("")}</ol>`;
  if (d.ai && si > 0 && si < 4) h += `<div class="banner">${ico("spark")}<p>${d.ai.source === "ai" ? `The helper made a first draft from what you said. Items marked ${ico("spark")} are its suggestions: keep, change or remove anything.` : "This first draft comes from the Khelum library: keep, change or remove anything."} It's your session.</p></div>`;

  if (step === "focus") {
    if (prior && !p.focus && !hasActs(p)) h += `<button class="btn wide reuse" data-act="pCopyLast" data-sid="${sid}" data-from="${prior.id}">${ico("refresh")}Start from last session's plan <small>(${esc(nice(prior.date))}${prior.plan.today ? " · " + esc(prior.plan.today) : ""})</small></button>`;
    h += `<p class="wq">What will players work on?</p><p class="wsub">Moment of the game, then topic.</p>
      <div class="tiles three">${Object.entries(FOC).map(([k, f]) => `<button class="tile" style="--c:${FOCI[k].c}" data-act="pFocus" data-v="${k}" aria-pressed="${p.focus === k}"><span class="badge">${ico(FOCI[k].icon)}</span><b>${esc(f.label)}</b><small>${esc(f.hint)}</small></button>`).join("")}</div>`;
    const ts = p.focus ? topicsFor(p.focus) : []; if (p.today && !ts.some(t => t.name === p.today)) ts.push({ name: p.today });
    const opt = (v, t, on) => `<option value="${esc(v)}" ${on ? "selected" : ""}>${esc(t)}</option>`;
    const row = (ic, label, sel) => `<label class="fxrow"><span class="badge">${ico(ic)}</span><span class="fxl">${label}</span>${sel}</label>`;
    h += `<div class="fxsel">
      ${p.focus ? row("ball", "Topic", `<select data-pl="today" aria-label="Topic of the day">${p.today ? "" : opt("", "Pick one", true)}${ts.map(t => opt(t.name, t.name, t.name === p.today)).join("")}${opt("__own", "+ Your own topic", false)}</select>`) : ""}
      ${row("heart", "Life skill", `<select data-pl="life" aria-label="Life skill">${p.topic && TOPICS.includes(p.topic) ? "" : opt("", "Pick one", true)}${TOPICS.map(t => opt(t, t, t === p.topic)).join("")}</select>`)}
      ${row("clock", "Length", `<select data-pl="len" aria-label="Length">${[45, 60, 75, 90].map(n => opt(n, `${n} min`, n === +p.length)).join("")}</select>`)}
    </div>${p.focus ? addRow("topic", "Your own topic", 'id="owntopic" hidden') : ""}
      <label class="l" for="pgoal">${ico("target")} Players will get better at <span class="mute small">(optional)</span></label><input id="pgoal" data-draft="goal" maxlength="200" value="${esc(p.goal)}" placeholder="e.g. finding a free teammate">`;
  } else if (step === "points") {
    const sugs = uniq([...(d.ai && d.ai.points || []), ...pointSugs(p)]).filter(x => !p.points.includes(x));
    h += `<p class="wq">Coaching points</p><p class="wsub">Pick 1–3 to look for and praise.</p>
      <ol class="chosen">${p.points.map((t, i) => `<li><span class="n">${i + 1}</span><span class="t">${esc(t)}${aiTag(t)}</span>${piMenu("Point", itemOpts("points", i, p.points.length), { k: "points", i })}</li>`).join("") || `<li class="mute">None yet. Pick one below.</li>`}</ol>
      ${p.points.length > 3 ? `<p class="warn">${ico("info")} That's a lot for one session. Players remember two or three.</p>` : ""}
      ${sugSel("pAddPoint", sugs, "Add a suggested point")}
      ${addRow("point", "Or type your own point")}`;
  } else if (step === "acts") {
    const used = [...p.warm, ...p.core].map(x => x.id).filter(Boolean);
    h += `<p class="wq">Activities</p><p class="wsub">Game → practice → match.</p>${timeBar(p)}
      ${!hasActs(p) ? `<div class="acts"><button class="btn go" data-act="pQuick" data-sid="${sid}">${ico("spark")}Suggest activities for me</button></div>` : ""}`;
    for (const k of ["warm", "core"]) {
      const [label, cls, icon] = SLOTS[k], list = p[k];
      const cands = candidates(k, { theme: topicObj(p.focus, p.today).theme || p.theme, age: g.age_group }, sid).filter(a => !used.includes(a.id)).slice(0, 8);
      h += `<div class="blk ${cls}"><div class="bh"><h3>${ico(icon)}${label}</h3><span class="mute small">${mins(list)}′</span></div>
        ${list.map((it, i) => { const lib = it.id && act(it.id);
          return `<div class="it"><button class="lnk grow" data-act="${lib ? "showAct" : "pOwnAct"}" data-id="${esc(it.id || "")}" data-slot="${k}" data-i="${i}">${esc(it.title)}${aiTag(it.title)}</button>
          ${minSel(it.min, { slot: k, i })}${piMenu(it.title, itemOpts(k, i, list.length, [lib ? ["showAct", "How to run it"] : ["pOwnAct", "Edit"], ["pSwap", "Swap for another"]]), { k, slot: k, i, id: it.id || "" })}
          ${it.how ? `<p class="how">${esc(it.how)}</p>` : ""}</div>`; }).join("") || `<p class="mute small">Nothing yet.</p>`}
        <select class="addsel" data-pi data-slot="${k}" data-sid="${sid}" aria-label="Add an activity"><option value="" selected>+ Add an activity</option>${cands.length ? `<optgroup label="Suggested for this session">${cands.map(a => `<option value="pAddAct:${esc(a.id)}">${esc(a.title)} · ${a.minutes || 10} min</option>`).join("")}</optgroup>` : ""}${(sv => sv.length ? `<optgroup label="Your saved drills">${sv.map(a => `<option value="pAddAct:${esc(a.id)}">★ ${esc(a.title)} · ${a.minutes || 10} min</option>`).join("")}</optgroup>` : "")(savedIds().map(act).filter(a => a && !used.includes(a.id) && !cands.includes(a)).slice(0, 8))}<optgroup label="More"><option value="pBrowse">Browse the library…</option><option value="pOwnAct">Write your own…</option></optgroup></select></div>`;
    }
  } else if (step === "ask") {
    h += `<p class="wq">Questions for players</p><p class="wsub">Ask, don't tell.</p>`;
    for (const k of ["warm", "core"]) p[k].forEach((it, i) => {
      const asks = it.ask || [], sugs = uniq([...askSugs(p)]).filter(q => !asks.includes(q)).slice(0, 8);
      h += `<div class="blk ${SLOTS[k][1]}"><div class="bh"><h3>${ico(SLOTS[k][2])}${esc(it.title)}</h3><span>${it.min}′</span></div>
        <ul class="chosen">${asks.map((q, j) => `<li><span class="t">${esc(q)}${aiTag(q)}</span><button class="btn ib sm" data-act="pDelAsk" data-slot="${k}" data-i="${i}" data-j="${j}" aria-label="Remove">${ico("x")}</button></li>`).join("")}</ul>
        ${sugSel("pAddAsk", sugs, "Add a suggested question", `data-slot="${k}" data-i="${i}"`)}${addRow("question", "Or type your own question", `data-slot="${k}" data-i="${i}"`)}</div>`;
    });
    if (!hasActs(p)) h += `<p class="mute">Add activities first.</p>`;
    const rs = refSugs(p, g).filter(q => !p.questions.includes(q));
    h += `<div class="blk r"><div class="bh"><h3>${ico("ask")}Reflection: ${esc(p.topic || "life skill")}</h3>${minSel(p.refMin, { slot: "refMin" }, 0, 30)}</div>
        <ul class="chosen">${p.questions.map((q, j) => `<li><span class="t">${esc(q)}${aiTag(q)}</span>${piMenu("Question", itemOpts("questions", j, p.questions.length), { k: "questions", i: j })}</li>`).join("")}</ul>
        ${sugSel("pAddRef", rs, "Add a suggested question")}${addRow("question", "Or type your own question", `data-slot="ref"`)}</div>
      <div class="blk t"><div class="bh"><h3>${ico("star")}Takeaway</h3><span>${p.closeMin}′</span></div><input data-draft="takeaway" maxlength="80" value="${esc(p.takeaway)}" aria-label="Takeaway">
        ${K.topics[p.topic] && K.topics[p.topic].takeaway !== p.takeaway ? `<div class="sugs">${sugBtn("pTake", K.topics[p.topic].takeaway)}</div>` : ""}</div>`;
  } else {
    const tot = mins(p.warm) + mins(p.core) + p.refMin + p.closeMin, noAsk = [...p.warm, ...p.core].filter(x => !(x.ask || []).length).length;
    const gaps = [!p.today && ["focus", "Pick a topic of the day"], !p.points.length && ["points", "Add a coaching point"], !hasActs(p) && ["acts", "Add an activity"],
      hasActs(p) && tot !== p.length && ["acts", tot > p.length ? `${tot - p.length} min too long` : `${p.length - tot} min still free`],
      noAsk && ["ask", `${noAsk} ${noAsk === 1 ? "activity has" : "activities have"} no question for players`], !p.takeaway && ["ask", "Add a takeaway"]].filter(Boolean);
    h += `<p class="wq">Your session</p><p class="wsub">Check, then save.</p>
      <div class="pcheck ${gaps.length ? "" : "ok"}">${gaps.length ? `<b>${ico("info")}Worth a look before you save</b><ul>${gaps.map(([st, t]) => `<li><a href="#/plan/${sid}/${st}">${esc(t)}${ico("next")}</a></li>`).join("")}</ul>` : `<b>${ico("check")}Ready to save. Everything is in place.</b>`}</div>
      ${timeBar(p)}${planView(p)}`;
  }
  h += `<div class="wfoot">${si > 0 ? `<a class="btn" href="#/plan/${sid}/${STEPS[si - 1][0]}">${ico("prev")}Back</a>` : `<a class="btn" href="#/s/${sid}">${ico("x")}Cancel</a>`}
    ${si < 4 ? `<button class="btn go" data-act="pNext" data-sid="${sid}" data-i="${si}">Next${ico("next")}</button>` : `<button class="btn go" data-act="pSave" data-sid="${sid}">${ico("check")}Save plan</button>`}</div>`;
  view.innerHTML = h;
  $$("[data-draft]", view).forEach(i => i.oninput = () => { DRAFT.p[i.dataset.draft] = i.value; keepDraft(); });
}
const redraw = () => { keepDraft(); render(); };
// activities for an empty plan, with questions from the topic
function quickActs(s, p) {
  const np = newPlan({ ...s, plan: { topic: p.topic, theme: topicObj(p.focus, p.today).theme || p.theme || "Ball Mastery", length: p.length } }, true);
  const qs = askSugs(p);
  [...np.warm, ...np.core].forEach((x, i) => x.ask = qs.length ? [qs[i % qs.length]] : []);
  return np;
}

// ---------- AI session helper: the coach talks or types; the helper listens, checks back, then drafts ----------
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
const LANGS = { "en-IN": "English", "hi-IN": "हिन्दी", "ne-NP": "नेपाली" };
const EXAMPLES = ["They all chase the ball and never pass", "They dive in and get beaten 1 v 1", "We need more shooting and scoring", "Shy players hardly touch the ball"];
let AIS = null, REC = null;
function aiContext(s) {
  const g = group(s.group_id) || {}, length = (s.plan && s.plan.length) || 60, ref = planAge(g.age_group) === "U8" ? 5 : 10;
  return {
    grid: { ages: ageText(g), grade: g.grade || "", level: g.level || "", players: String(playersOf(g.id).length), length, activity_minutes: length - ref - 5, kind: KINDS[s.kind] },
    topics: Object.fromEntries(Object.keys(FOC).map(f => [f, topicsFor(f).map(t => t.name)])), life_skills: TOPICS,
  };
}
function fixHeard(r) {
  const H = { heard: String(r.heard || ""), focus: FOC[r.focus] ? r.focus : "attacking", topic: String(r.topic || ""), goal: String(r.goal || ""),
    life_skill: TOPICS.includes(r.life_skill) ? r.life_skill : TOPICS[0], points: (r.points || []).map(String).slice(0, 6),
    questions: (r.questions || []).slice(0, 2).map(q => ({ question: String(q.question || ""), options: (q.options || []).map(String).slice(0, 4) })).filter(q => q.question && q.options.length), answers: {} };
  return H;
}
function aiScreen(sid) {
  const s = DB.sessions.find(x => x.id === sid); if (!s) return notFound();
  if (!canEdit(s.group_id)) return go(`#/s/${sid}`);
  const g = group(s.group_id) || {};
  if (!AIS || AIS.sid !== sid) AIS = { sid, step: "talk", text: "", lang: localStorage.getItem("hub.lang") || "en-IN", web: localStorage.getItem("hub.web") !== "0" };
  let h = `${back(`#/s/${sid}`, `${g.name} · ${nice(s.date)}`)}${hd("spark", "Plan with the helper", "var(--grape)", "h1")}`;
  if (AIS.step === "think") { view.innerHTML = h + `<div class="thinking">${ico("spark")}<p>${esc(AIS.msg)}</p></div>`; return; }
  if (AIS.step === "talk") {
    h += `<p class="wsub">What do you want to work on today? What do players find hard? Any game you want to use? Talk or type.</p>
      <div class="talk">${SR ? `<button class="mic" id="mic" data-act="aiMic" aria-label="Start talking">${ico("mic")}</button><span class="mute small" id="micMsg">Tap and talk</span><label class="kindsel alt lang">${ico("globe")}<select data-ailang aria-label="Language you speak">${Object.entries(LANGS).map(([k, v]) => `<option value="${k}" ${k === AIS.lang ? "selected" : ""}>${v}</option>`).join("")}</select></label>` : `<p class="mute small">${ico("mic")} To talk, tap the microphone on your keyboard.</p>`}</div>
      <textarea id="aitext" maxlength="3000" placeholder="e.g. My U10s all chase the ball together and never pass. I want them to spread out and find a free teammate.">${esc(AIS.text)}</textarea>
      <div class="sugs">${EXAMPLES.map(x => `<button class="sug" data-act="aiEx" data-v="${esc(x)}">${ico("plus")}${esc(x)}</button>`).join("")}</div>
      <p class="small mute">${ico("users")} ${esc(g.name)} · ${esc(ageText(g))} · ${esc(cap(g.level))} · ${playersOf(g.id).length} players${SR ? ` · ${ico("info")} Voice typing uses your phone's speech service.` : ""}</p>
      <div class="wfoot"><a class="btn" href="#/s/${sid}">${ico("x")}Cancel</a><button class="btn ai" data-act="aiHear" data-sid="${sid}">${ico("spark")}Next</button></div>`;
    view.innerHTML = h;
    $("#aitext").oninput = e => { AIS.text = e.target.value; };
    return;
  }
  // step "heard": the coach checks and corrects before anything is designed
  const H = AIS.heard, ts = topicsFor(H.focus).map(t => t.name);
  if (H.topic && !ts.includes(H.topic)) ts.unshift(H.topic);
  h += `<div class="heard">${ico("ear")} ${esc(H.heard || "Here is what I understood.")}</div>
    ${AIS.note ? `<p class="mute small">${ico("info")} ${esc(AIS.note)}</p>` : ""}
    <p class="wq mt">Is this right?</p><p class="wsub">Change anything, then the helper designs a first draft.</p>
    <div class="tiles three">${Object.entries(FOC).map(([k, f]) => `<button class="tile" style="--c:${FOCI[k].c}" data-act="aiFocus" data-v="${k}" aria-pressed="${H.focus === k}"><span class="badge">${ico(FOCI[k].icon)}</span><b>${esc(f.label)}</b></button>`).join("")}</div>
    <h3 class="sh3">${ico("ball")} Topic of the day</h3>${chips("aiTopic", Object.fromEntries(ts.map(t => [t, t])), H.topic)}
    <label class="l" for="aigoal">${ico("target")} Players will get better at</label><input id="aigoal" maxlength="200" value="${esc(H.goal)}">
    <h3 class="sh3">${ico("heart")} Life skill</h3>${chips("aiLife", Object.fromEntries(TOPICS.map(t => [t, t])), H.life_skill, false, LIFE_ICO)}
    ${H.questions.map((q, i) => `<h3 class="sh3">${ico("ask")} ${esc(q.question)}</h3>${chips("aiAns", Object.fromEntries(q.options.map(o => [o, o])), H.answers[i], false, null, `data-q="${i}"`)}`).join("")}
    ${AIS.source === "ai" && WEB_ON() ? `<button class="webopt" data-act="aiWeb" aria-pressed="${AIS.web !== false}"><span class="badge">${ico("globe")}</span><span><b>Look online too</b><small>Free coaching sites: iCoachKids, England Football, US Soccer, JFA</small></span><span class="tick">${ico("check")}</span></button>` : ""}
    <div class="wfoot"><button class="btn" data-act="aiBack">${ico("prev")}Back</button><button class="btn ai" data-act="aiDesign" data-sid="${sid}">${ico("spark")}Design it</button></div>`;
  view.innerHTML = h;
  $("#aigoal").oninput = e => { H.goal = e.target.value; };
}
// the library's suggestion when the AI is off: same shape as the AI's draft
function localDesign(s, H) {
  const g = group(s.group_id) || {}, t = topicObj(H.focus, H.topic);
  const p = { ...toV2({ ...s, plan: null }), focus: H.focus, today: H.topic, topic: H.life_skill };
  const np = quickActs(s, p), newbies = /new/i.test(Object.values(H.answers).join(" ")) || g.level === "beginner";
  const a = x => ({ library_id: x.id, title: x.title, minutes: x.min, how: "", ask: x.ask || [] });
  return { summary: "", points: (t.points.length ? t.points : H.points).slice(0, newbies ? 2 : 3), warm: np.warm.map(a), core: np.core.map(a),
    reflection: np.questions, takeaway: np.takeaway, coach_tip: "" };
}
function draftFrom(s, H, r, source) {
  const p = toV2({ ...s, plan: s.plan ? { length: s.plan.length } : null });
  Object.assign(p, { focus: H.focus, today: H.topic, goal: H.goal, topic: H.life_skill, theme: topicObj(H.focus, H.topic).theme || p.theme, intent: AIS.text, ai: source === "ai" });
  const t = K.topics[p.topic]; if (t) { p.questions = (young(group(s.group_id).age_group) ? t.young : t.older).slice(0, 3); p.takeaway = t.takeaway; }
  const one = x => { const lib = x.library_id && act(x.library_id), u = !lib && /^https:\/\/[^\s"<>]+$/.test(String(x.source_url || "")) ? String(x.source_url) : "";
    return { id: lib ? lib.id : "", title: lib ? lib.title : String(x.title || "Activity"), min: Math.max(5, Math.min(60, Math.round((+x.minutes || 10) / 5) * 5)), how: String(x.how || ""), ask: (x.ask || []).map(String).slice(0, 3),
      ...(u ? { src: { url: u, title: String(x.source_title || "").slice(0, 80) } } : {}) }; };
  p.points = (r.points || []).map(String).slice(0, 4);
  p.warm = (r.warm || []).slice(0, 2).map(one); p.core = (r.core || []).slice(0, 3).map(one);
  if ((r.reflection || []).length) p.questions = r.reflection.map(String).slice(0, 3);
  if (r.takeaway) p.takeaway = String(r.takeaway);
  p.tip = String(r.coach_tip || "");
  const marks = source === "ai" ? uniq([...p.points, ...p.warm.map(x => x.title), ...p.core.map(x => x.title), ...p.warm.concat(p.core).flatMap(x => x.ask), ...p.questions, p.takeaway]) : [];
  return { sid: s.id, p, ai: { source, marks, points: source === "ai" ? H.points : [] } };
}
// ---------- Fix a problem: the app asks, the coach answers, the plan fits the group ----------
// Data: data/problems.js (what coaches see and what to try) and data/stages.js (what each age needs).
const CC = window.KHELUM_CONCEPTS || { corners: [], lifeCorners: {}, bodyByStage: {}, moments: { two: [], four: [] }, coach: { before: [], during: [], after: [] }, safe: [], players: [], shape: {} };
// the four corners for a plan: skills from the aim, body from the age, mind and team from the life skill
const cornersFor = (aim, stage, life) => { const l = CC.lifeCorners[life] || CC.lifeCorners.Teamwork || ["", ""];
  return { tech: aim, phys: CC.bodyByStage[stage] || "", psych: l[0], soc: l[1] }; };
const cornerRow = c => `<div class="corners">${CC.corners.filter(x => c[x.id]).map(x => `<div style="--c:${x.c}"><span class="badge">${ico(x.icon)}</span><p><b>${esc(x.kid)}</b>${esc(c[x.id])}</p></div>`).join("")}</div>`;
const momentsFor = stage => ["U6", "U8", "U10"].includes(stage) ? CC.moments.two : CC.moments.four;
const dayPick = (list, salt = 0) => list.length ? list[(Math.floor(Date.now() / 864e5) + salt) % list.length] : "";
// the big-text card a coach shows players in the huddle
function huddleCard(cue, title, stars) {
  modal(`<div class="huddle"><p class="hk">${esc(title || "Today's challenge")}</p><p class="hcue">“${esc(cue)}”</p>
    ${stars && stars.length ? `<div class="hstars"><p class="hk">${ico("star")}Today's stars</p>${stars.map(({ m, p }) => `<span><b>${esc(p.full_name.split(" ")[0])}</b>${(m.tags || []).length ? `<small>${esc(m.tags.map(t => STAR_TAGS[t] || t).join(" · "))}</small>` : ""}</span>`).join("")}</div>` : ""}
    <ul>${CC.players.map(x => { const c = CC.corners.find(k => k.id === x.corner) || {}; return `<li style="--c:${c.c}">${ico(c.icon || "star")}<span>${esc(x.text)}</span></li>`; }).join("")}</ul>
    <button class="btn go" data-act="closeDlg">${ico("check")}Let's play</button></div>`);
}
const PB = window.KHELUM_PROBLEMS || { areas: [], problems: [], acts: {} }, ST = window.KHELUM_STAGES || { bands: [], method: [], presets: [] };
const LIBAGE = { U6: "U8", U8: "U8", U10: "U10", U12: "U12", U14: "U13", U16: "U13" };
const problemOf = id => PB.problems.find(p => p.id === id);
const areaOf = id => PB.areas.find(a => a.id === id);
const band = id => ST.bands.find(b => b.id === id) || ST.bands[2];
// the youngest age in the grid decides the stage
const stageOf = ageGroup => { const y = agesOf({ age_group: ageGroup }).map(a => ({ U6: "U6", U8: "U8", U10: "U10", U12: "U12", U13: "U12", U14: "U14", U15: "U14" })[a] || (/U1[6-9]|Adult/.test(a) ? "U16" : "")).filter(Boolean);
  const order = ST.bands.map(b => b.id); return y.sort((a, b) => order.indexOf(a) - order.indexOf(b))[0] || "U10"; };
// the problem library's activities, also listed in the drill library
const FXACTS = Object.entries(PB.acts).map(([id, x]) => { const fixes = PB.problems.filter(p => p.acts.includes(id));
  return { id: "fx:" + id, title: x.title, kind: x.type === "warm" ? "Warm-up" : "Technical", categories: [...new Set(fixes.flatMap(p => p.themes))], ages: [...new Set(x.ages.map(a => LIBAGE[a]))], stages: x.ages,
    minutes: 10, equipment: x.kit ? [x.kit] : [], instructions: [x.setup, ...x.how], coaching: [], easier: x.easier, progression: x.harder ? [x.harder] : [], images: [], fixes: fixes.map(p => p.id), src: x }; });
const focusOfTopic = t => Object.keys(FOC).find(k => FOC[k].topics.some(x => x.name === t)) || "both";
const LEVEL_FX = { beginner: "new", foundation: "mixed", advanced: "exp" };

let FX = null;
function fxStart(key) {
  const s = key !== "lib" && DB.sessions.find(x => x.id === key), g = s ? group(s.group_id) || {} : (myGroups()[0] || {});
  const kids = s && present(s) ? present(s) : g.id ? playersOf(g.id).length : 0;
  FX = { key, area: "", pid: "", alt: 0, stage: stageOf(g.age_group), level: LEVEL_FX[g.level] || "mixed", kids: kids || 12,
    coaches: g.id ? Math.min(3, Math.max(1, coachesOf(g.id).length)) : 1, length: (s && s.plan && s.plan.length) || (stageOf(g.age_group) === "U6" ? 45 : 60), space: "half", balls: "each" };
  return FX;
}
// split n players into k nearly equal groups: "6, 6 and 5"
const splitN = (n, k) => { const b = Math.floor(n / k), x = n % k; return Array.from({ length: k }, (_, i) => b + (i < x ? 1 : 0)); };
const andList = l => l.length < 2 ? String(l[0] || "") : l.slice(0, -1).join(", ") + " and " + l[l.length - 1];
function groupsFor(n, [lo, hi]) {
  let k = Math.max(1, Math.ceil(n / hi)); while (k > 1 && n / k < lo) k--;
  const l = splitN(n, k); return k === 1 ? `All ${n} players together` : `${k} groups of ${l.every(x => x === l[0]) ? l[0] : andList(l)}`;
}
function pitchesFor(n, side) {
  side = Math.max(2, Math.min(side, Math.floor(n / 2) || 2));
  const p = Math.max(1, Math.floor(n / (2 * side)) || 1, Math.ceil(n / (2 * side + 2))), teams = splitN(n, 2 * p), games = [];
  for (let i = 0; i < p; i++) games.push(`${teams[2 * i]}v${teams[2 * i + 1]}`);
  return { p, side, text: p === 1 ? `One game: ${games[0]}` : `${p} games side by side: ${andList(games)}` };
}
const fxActs = (pr, stage, type) => pr.acts.map(id => ({ id, ...PB.acts[id] })).filter(a => a.ages.includes(stage) && (!type || a.type === type));
// build the plan from the coach's answers
function fixPlan(f) {
  const pr = problemOf(f.pid), b = band(f.stage), yg = ["U6", "U8"].includes(f.stage), n = Math.max(2, f.kids);
  const refMin = yg ? 5 : 10, closeMin = 5, actMin = Math.max(20, f.length - refMin - closeMin);
  const m = b.split.map(x => Math.max(5, Math.round(actMin * x / 5) * 5)); m[2] = Math.max(5, actMin - m[0] - m[1]);
  const warms = fxActs(pr, f.stage, "warm"), anyWarm = Object.entries(PB.acts).map(([id, a]) => ({ id, ...a })).filter(a => a.type === "warm" && a.ages.includes(f.stage));
  const prac = fxActs(pr, f.stage, "practice"), libAlt = BUILT.filter(a => a.ages.includes(LIBAGE[f.stage]) && a.kind !== "Warm-up" && a.categories.some(c => pr.themes.includes(c)));
  const pool = [...prac.map(a => ({ fx: a })), ...libAlt.map(a => ({ lib: a }))], pick = pool.length ? pool[f.alt % pool.length] : null;
  const warm = warms[0] || (yg ? anyWarm[0] : null), game = pitchesFor(n, b.side), lvl = { new: "easier", exp: "harder" }[f.level];
  const step = (a, size) => [a.setup, ...a.how, `Groups: ${groupsFor(n, a.group[1] <= 16 ? [Math.min(a.group[0], 2 * b.side), Math.min(a.group[1], 2 * b.side)] : a.group)}.`, lvl ? `${lvl === "easier" ? "Make it easier" : "Make it harder"}: ${a[lvl]}` : `Easier: ${a.easier} Harder: ${a.harder}`].join("\n");
  const asks = pr.ask.slice(0, b.asks), items = [];
  items.push(warm ? { slot: "warm", id: "fx:" + warm.id, title: warm.title, min: m[0], how: step(warm), ask: [], kit: warm.kit }
    : { slot: "warm", id: "", title: "Free play", min: m[0], how: `${game.text}, no rules except fair play. Start as players arrive.\nWatch: does the problem show up? That's what you'll work on.`, ask: [] });
  if (pick && pick.fx) items.push({ slot: "core", id: "fx:" + pick.fx.id, title: pick.fx.title, min: m[1], how: step(pick.fx), ask: asks.slice(0, 1), kit: pick.fx.kit });
  else if (pick) items.push({ slot: "core", id: pick.lib.id, title: pick.lib.title, min: m[1], how: `From the Khelum library. Groups: ${groupsFor(n, [4, 8])}.`, ask: asks.slice(0, 1), kit: (pick.lib.equipment || []).join(", ") });
  items.push({ slot: "core", id: "", title: `${game.side}v${game.side} game with a rule`, min: m[2], how: `${game.text}${b.keepers ? "" : ", no keepers"}.\nRule: ${pr.rule}\nCoach while they play; freeze only if you must.`, ask: asks.slice(1) });
  // tips that fit this group
  const tips = [];
  if (f.length > b.maxMin) tips.push(`${b.label}: sessions of about ${b.maxMin} minutes work best. Shorten it if they tire.`);
  if (n / f.coaches > 12) tips.push(`${n} players and ${f.coaches === 1 ? "one coach" : f.coaches + " coaches"}: set up all the areas before they arrive, and ask confident older players to start each game.`);
  if (game.p > f.coaches) tips.push("More games than coaches: let players referee themselves and move between games.");
  if (f.balls === "few") tips.push("Short of balls: one ball per pair in practice, and keep a spare ball by each game.");
  if (f.balls === "pairs" && yg) tips.push("Young players learn fastest with a ball each: borrow or share between grids if you can.");
  if (f.space === "small" && game.p > 1) tips.push("Small space: make the games narrow and short, or rotate two games while the rest do a ball challenge.");
  if (f.level === "mixed") tips.push("Mixed group: same game, different challenges. Give confident players a limit (two touches, weaker foot).");
  tips.push(`Talk for under ${b.talkSec} seconds at a time, then let them play.`);
  tips.push(CC.shape.gameShare ? `Most of the time in games: ${CC.shape.gameShare.toLowerCase()}` : "");
  return { pr, b, items, tips: tips.filter(Boolean), points: pr.points.slice(0, f.level === "new" ? 2 : 3), refMin, closeMin, alts: pool.length, corners: cornersFor(pr.aim, f.stage, pr.life) };
}

const FX_STEPS = [["area", "Area"], ["see", "Problem"], ["group", "Group"], ["plan", "Plan"]];
// group step: one tidy row per question, each a dropdown with today's answer showing
const FXQ = () => [
  ["stage", "users", "Age", Object.fromEntries(ST.bands.map(b => [b.id, b.id === "U16" ? "U16+" : b.id]))],
  ["level", "ball", "With the ball", { new: "Mostly new", mixed: "A mix", exp: "Mostly confident" }],
  ["kids", "users", "Players", Object.fromEntries(uniq([...Array.from({ length: 37 }, (_, i) => i + 4), FX.kids]).sort((x, y) => x - y).map(n => [n, String(n)]))],
  ["coaches", "user", "Coaches", { 1: "Just me", 2: "Two", 3: "Three or more" }],
  ["length", "clock", "Time", { 45: "45 min", 60: "60 min", 75: "75 min", 90: "90 min" }],
  ["space", "pin", "Space", { small: "Small area", half: "Half pitch", full: "Full pitch" }],
  ["balls", "ball", "Balls", { each: "One each", pairs: "One per two", few: "Only a few" }],
];
const fxRows = () => FXQ().map(([k, ic, label, opts]) => `<label class="fxrow"><span class="badge">${ico(ic)}</span><span class="fxl">${label}</span>
  <select data-fx="${k}" aria-label="${label}">${Object.entries(opts).map(([v, t]) => `<option value="${v}" ${String(FX[k]) === v ? "selected" : ""}>${esc(t)}</option>`).join("")}</select></label>`).join("");
function fixScreen(key = "lib", step = "area") {
  const s = key !== "lib" && DB.sessions.find(x => x.id === key);
  if (key !== "lib" && !s) return notFound();
  if (s && !canEdit(s.group_id)) return go(`#/s/${key}`);
  if (!FX || FX.key !== key) fxStart(key);
  if (step !== "area" && !FX.area) return go(`#/fix/${key}/area`);
  if (["group", "plan"].includes(step) && !FX.pid) return go(`#/fix/${key}/see`);
  const g = s ? group(s.group_id) || {} : null, si = FX_STEPS.findIndex(x => x[0] === step);
  let h = `${s ? back(`#/s/${key}`, `${g.name} · ${nice(s.date)}`) : back("#/lib", "Library")}
    <ol class="flow fxflow" aria-label="Step ${si + 1} of 4">${FX_STEPS.map(([k, l], i) => `<li class="${i === si ? "now" : i < si ? "ok" : ""}">${i < si ? `<a href="#/fix/${key}/${k}">` : `<span ${i === si ? 'aria-current="step"' : ""}>`}<span class="fn">${i < si ? ico("check") : i + 1}</span>${l}${i < si ? "</a>" : "</span>"}</li>`).join("")}</ol>`;
  if (step === "area") {
    h += `<h1 class="wq">What do you want to improve?</h1><p class="wsub">Pick one.</p>
      <div class="fxareas">${PB.areas.map(a => `<button class="tile" style="--c:${a.c}" data-act="fxArea" data-v="${a.id}" aria-pressed="${FX.area === a.id}"><span class="badge">${ico(a.icon)}</span><b>${esc(a.label)}</b><small>${esc(a.hint)}</small></button>`).join("")}</div>
      ${ownBox(key)}`;
  } else if (step === "see") {
    const ar = areaOf(FX.area);
    h += `<h1 class="wq">What do you see in games?</h1><p class="wsub">Pick the closest.</p>
      <div class="fxlist">${PB.problems.filter(p => p.area === FX.area).map(p => `<button class="fxopt" data-act="fxPick" data-v="${p.id}" aria-pressed="${FX.pid === p.id && !FX.own}"><span>“${esc(p.see)}”</span>${ico("next")}</button>`).join("")}
        ${ownWords(FX.area).map(w => `<button class="fxopt coach" data-act="fxPick" data-v="${w.pid}" data-own="${esc(w.text)}" aria-pressed="${FX.pid === w.pid && FX.own === w.text}"><span>“${esc(w.text)}”<small>${ico("users")}Added by a coach</small></span>${ico("next")}</button>`).join("")}</div>
      ${ownBox(key)}
      <div class="wfoot"><a class="btn" href="#/fix/${key}/area">${ico("prev")}Back</a></div>`;
  } else if (step === "group") {
    h += `<h1 class="wq">Tell me about the group</h1><p class="wsub">${g ? `From ${esc(g.name)}. ` : ""}Change what's different today.</p>
      <div class="fxsel">${fxRows()}</div>
      <div class="wfoot"><a class="btn" href="#/fix/${key}/see">${ico("prev")}Back</a><a class="btn go" href="#/fix/${key}/plan">${ico("spark")}Show my plan</a></div>`;
  } else {
    const P = fixPlan(FX), pr = P.pr, b = P.b, yg = ["U6", "U8"].includes(FX.stage);
    const blk = (it, i) => `<div class="blk ${it.slot === "warm" ? "w" : "c"}"><div class="bh"><h3>${ico(it.slot === "warm" ? "sun" : i === 2 ? "trophy" : "cone")}${i + 1} · ${i === 0 ? (it.id ? "Warm-up" : "Play") : i === 1 ? "Practice" : "Play"}: ${it.id && act(it.id) ? `<button class="lnk" data-act="showAct" data-id="${esc(it.id)}">${esc(it.title)}</button>` : esc(it.title)}</h3><span>${it.min}′</span></div>
      ${itemDiagram(it)}<ul class="fxhow">${it.how.split("\n").map(l => `<li>${esc(l)}</li>`).join("")}</ul>${it.kit ? `<p class="small mute">${ico("cone")} ${esc(it.kit)}</p>` : ""}
      ${it.ask.length ? `<ul class="asks">${it.ask.map(q => `<li>${ico("ask")}<span>${esc(q)}</span></li>`).join("")}</ul>` : ""}</div>`;
    h += `<h1 class="wq">Your plan</h1><p class="wsub">“${esc(FX.own || pr.see)}”</p>
      <div class="fxsum"><p><b>${ico("target")} Players get better at:</b> ${esc(pr.aim)}</p><p class="small">${esc(b.label)} · ${FX.kids} players · ${FX.length} min · ${FX.coaches === 1 ? "1 coach" : `${FX.coaches}${FX.coaches === 3 ? "+" : ""} coaches`}</p></div>
      <p class="note small">${ico("bulb")} ${esc(yg ? pr.young : pr.older)}</p>
      <div class="cue"><span>${ico("hello")} Say to players</span><b>“${esc(pr.cue)}”</b></div>
      <h2 class="sh3">${ico("star")} Four corners today</h2>${cornerRow(P.corners)}
      <h2 class="sh3">${ico("bulb")} Look for and praise</h2><ol class="pts">${P.points.map(x => `<li>${esc(x)}</li>`).join("")}</ol>
      ${P.items.map(blk).join("")}
      <div class="blk r"><div class="bh"><h3>${ico("ask")}4 · Talk: ${esc(pr.life)}</h3><span>${P.refMin}′</span></div><ul>${lifeQs({ topic: pr.life, age: ST.bands.indexOf(b) < 2 ? "U8" : "U12" }).slice(0, b.asks).map(q => `<li>${esc(q)}</li>`).join("")}</ul></div>
      ${fold("info", "Tips for this group", `<ul>${P.tips.map(t => `<li>${esc(t)}</li>`).join("")}</ul>`, true, "var(--sky)")}
      ${fold("users", `${esc(b.label)}: age guide`, stageBody(b), false, "var(--grape)")}
      <div class="acts0">${P.alts > 1 ? `<button class="btn sm" data-act="fxAlt">${ico("refresh")}Another practice idea</button>` : ""}<a class="btn sm" href="#/fix/${key}/group">${ico("edit")}Change answers</a></div>
      <div class="wfoot"><a class="btn" href="#/fix/${key}/see">${ico("prev")}Back</a><button class="btn go" data-act="fxUse">${ico("check")}${s ? "Use this plan" : "Use for a session"}</button></div>`;
  }
  view.innerHTML = h;
}
const stageBody = b => `<p class="small"><b>${esc(b.years)}</b> · ${esc(b.game)} · ${esc(b.balls)} · up to ${b.maxMin} min</p>
  <p><b>What they're like:</b> ${esc(b.like)}</p><p><b>Focus:</b> ${esc(b.focus)}</p><p><b>How to coach:</b> ${esc(b.style)}</p>
  <p><b>Avoid:</b></p><ul>${b.avoid.map(x => `<li>${esc(x)}</li>`).join("")}</ul>
  <p><b>Moments of the game to coach:</b> ${momentsFor(b.id).map(m => esc(m.label.toLowerCase())).join(" · ")}</p>`;
// the age guide, from the library and the plan
function guideScreen() {
  const mine = [...new Set(myGroups().map(g => stageOf(g.age_group)))];
  view.innerHTML = `${back("#/lib", "Library")}${hd("users", "Age guide", "var(--grape)", "h1")}
    <p class="mute">What each age needs, so sessions fit the players. Based on published youth development models.</p>
    <div class="fxsel"><label class="fxrow"><span class="badge">${ico("next")}</span><span class="fxl">Jump to</span><select data-jump aria-label="Jump to a part of the guide"><option value="" selected>Pick a part</option><optgroup label="Ages">${ST.bands.map(b => `<option value="g-${esc(b.id)}">${esc(b.label)} · ${esc(b.years)}</option>`).join("")}</optgroup><optgroup label="For everyone"><option value="g-corners">Four corners</option><option value="g-moments">Moments of the game</option><option value="g-shape">Shape of a session</option><option value="safe">Keeping children safe</option></optgroup></select></label></div>
    <section class="panel"><h2 class="sh3">${ico("star")} At every age</h2><ul>${ST.method.map(x => `<li>${esc(x)}</li>`).join("")}</ul></section>
    ${ST.bands.map(b => `<div id="g-${esc(b.id)}" class="jt">${fold("users", `${esc(b.label)} <span class="mute small">${esc(b.years)}</span>`, stageBody(b), mine.includes(b.id), "var(--grape)")}</div>`).join("")}
    <h2 class="sh jt" id="g-corners">${ico("star")} Four corners</h2><p class="mute">Every player grows in four ways, and each helps the others. Plan for all four.</p>
    <div class="corners big">${CC.corners.map(x => `<div style="--c:${x.c}"><span class="badge">${ico(x.icon)}</span><p><b>${esc(x.label)}</b>${esc(x.coach)}<small>Look for: ${esc(x.look)}</small></p></div>`).join("")}</div>
    <h2 class="sh jt" id="g-moments">${ico("swap")} Moments of the game</h2><p class="mute">Up to U10, coach two moments. From U11, coach four.</p>
    ${fold("swap", "Two moments (U10 and under)", CC.moments.two.map(m => `<p><b>${esc(m.label)}</b></p><ul>${m.lines.map(l => `<li>${esc(l)}</li>`).join("")}</ul>`).join(""), false, "var(--cone)")}
    ${fold("swap", "Four moments (U11 and up)", CC.moments.four.map(m => `<p><b>${esc(m.label)}</b></p><ul>${m.lines.map(l => `<li>${esc(l)}</li>`).join("")}</ul>`).join(""), false, "var(--sky)")}
    <h2 class="sh jt" id="g-shape">${ico("cone")} Shape of a session</h2><ul><li>${esc(CC.shape.gameShare || "")}</li><li>${esc(CC.shape.fourv4 || "")}</li><li>Build challenge step by step: ${esc((CC.shape.resistance || []).join(" → "))}.</li></ul>
    <h2 class="sh jt" id="safe">${ico("shield")} Keeping children safe</h2><section class="panel"><ul>${CC.safe.map(x => `<li>${esc(x)}</li>`).join("")}</ul><p class="small mute">Good practice, based on child safeguarding policies such as the U.S. Center for SafeSport's. Follow Khelum's own child protection policy too.</p></section>`;
  if (ROUTE[1] === "safe") requestAnimationFrame(() => { const el = $("#safe"); if (el) el.scrollIntoView(); });
}
// write the plan into a session's draft, then the coach reviews it in the planner
function fxToDraft(s) {
  const P = fixPlan(FX), pr = P.pr, g = group(s.group_id) || {};
  const p = toV2({ ...s, plan: null });
  Object.assign(p, { focus: focusOfTopic(pr.topic), today: pr.topic, goal: pr.aim, topic: pr.life, points: P.points, length: FX.length, refMin: P.refMin, closeMin: P.closeMin,
    warm: P.items.filter(x => x.slot === "warm").map(({ id, title, min, how, ask }) => ({ id, title, min, how, ask })),
    core: P.items.filter(x => x.slot === "core").map(({ id, title, min, how, ask }) => ({ id, title, min, how, ask })),
    tip: P.tips.slice(0, 2).join(" "), cue: pr.cue, corners: P.corners, fix: { problem: pr.id, stage: FX.stage, kids: FX.kids, level: FX.level, ...(FX.own ? { own: FX.own } : {}) } });
  const t = K.topics[pr.life]; if (t) { p.questions = (young(g.age_group) ? t.young : t.older).slice(0, P.b.asks); p.takeaway = t.takeaway; }
  dropDraft(s.id); DRAFT = { sid: s.id, p, ai: null }; keepDraft(); go(`#/plan/${s.id}/review`);
}
// ---------- Fix a problem in the coach's own words: talk or type, then the closest problems ----------
// extra words coaches use for each problem, so plain speech finds a match
const FX_WORDS = {
  scared: "scared afraid fear nervous timid touch avoid confidence brave",
  kickaway: "kick away boot hoof whack lose control close dribble",
  losepressure: "lose pressure tackled defender close protect shield strong",
  nobeat: "beat take on 1v1 skill trick brave dribble past",
  onefoot: "foot weak left right both feet",
  headdown: "head down look up see scan vision",
  bunch: "bunch chase run after follow swarm bees crowd cluster together beehive spread space position",
  badpass: "pass passes passing nobody hard soft weight accurate wrong",
  touch: "touch first control receive bounce trap",
  standstill: "stand still static move passing movement",
  giveaway: "give away lose possession keep panic rush",
  quiet: "quiet talk call shout communicate communication silent name",
  noshoot: "shoot shooting shot near goal afraid score",
  miss: "miss target blast power aim wide accuracy",
  nochances: "chances create attack score goals final",
  divein: "dive lunge beaten tackle rush defender patient jockey",
  nowin: "win back press lazy chase defend effort",
  switchoff: "switch off transition lose react slow lazy",
  gaps: "gaps cover space behind defence shape positions",
  keeper: "keeper goalkeeper goalie gloves save in goal",
  focus: "focus listen attention distracted mess about bored silly behaviour energy tired",
  leftout: "left out never get ball excluded ignore selfish share",
  upset: "upset argue arguments fight blame sulk cry angry mistakes temper",
  shy: "shy quiet join new nervous lonely friends",
  mixed: "mixed gap strong weak new experienced ability levels different",
};
const STOP = new Set("a an the and or but to of in on at for with my our we they them their kids kid players player team is are was were be been it its i me you do does did not no too very so just get got some all always never when then this that have has can cant can't dont don't nobody ball game games each other want wants like one".split(" "));
const stem = w => w.replace(/(ing|ed|es|s)$/, "").replace(/(.)\1$/, "$1");
const toks = t => String(t || "").toLowerCase().replace(/[^\p{L}\p{N}\s]/gu, " ").split(/\s+/).filter(w => w.length > 1 && !STOP.has(w)).map(stem);
// the problems closest to what the coach said, best first
function fxMatch(text, area) {
  const q = new Set(toks(text)); if (!q.size) return [];
  return PB.problems.map(p => {
    const strong = new Set(toks(`${p.see} ${FX_WORDS[p.id] || ""}`)), weak = new Set(toks(`${p.aim} ${p.topic} ${p.cue}`));
    let sc = 0; q.forEach(w => { if (strong.has(w)) sc += 2; else if (weak.has(w)) sc += 1; });
    if (area && p.area === area && sc) sc += 0.5;
    return { p, sc };
  }).filter(x => x.sc >= 2).sort((a, b) => b.sc - a.sc).filter((x, i, all) => x.sc >= all[0].sc * 0.6).slice(0, 3).map(x => x.p);
}
// coaches' own phrasings, shared with every coach and listed under the matching area
const ownWords = area => uniq((DB.plan_words || []).filter(w => w.kind === "problem" && problemOf(w.topic) && (!area || problemOf(w.topic).area === area)).map(w => w.topic + "\u0001" + w.text)).map(x => { const [pid, text] = x.split("\u0001"); return { pid, text }; });
function ownBox(key) {
  return `<section class="own"><h2 class="sh3">${ico(SR ? "mic" : "edit")} Or say it your way</h2>
    <div class="ownrow"><textarea id="fxown" rows="2" maxlength="400" placeholder="${SR ? "Talk or type" : "Type"}: what do you see in games?">${esc(FX.own || "")}</textarea>${SR ? `<button class="mic sm" id="mic" data-act="fxMic" aria-label="Talk">${ico("mic")}</button>` : ""}</div>
    <div class="acts0"><button class="btn go" data-act="fxOwn">${ico("spark")}Find a fit</button></div><div id="fxmatch" aria-live="polite"></div></section>`;
}
function micInto(ta, btn, lang) {
  if (REC) { REC.stop(); return; }
  if (!SR) return toast("Voice typing is not available here. Please type.");
  const r = new SR(); REC = r; r.lang = lang || localStorage.getItem("hub.lang") || "en-IN"; r.interimResults = true; r.continuous = true;
  const base = ta.value ? ta.value.replace(/\s*$/, " ") : "";
  btn.classList.add("on"); btn.innerHTML = ico("stop");
  r.onresult = e => { let t = ""; for (let i = 0; i < e.results.length; i++) t += e.results[i][0].transcript; ta.value = base + t; ta.dispatchEvent(new Event("input")); };
  r.onerror = e => { if (e.error === "not-allowed") toast("Allow the microphone to talk, or type instead"); };
  r.onend = () => { REC = null; btn.classList.remove("on"); btn.innerHTML = ico("mic"); };
  try { r.start(); } catch { REC = null; toast("Voice typing is not available here. Please type."); }
}
const PA5 = {
  fxMic(el) { micInto($("#fxown"), el); },
  fxOwn() {
    if (REC) REC.stop();
    const t = $("#fxown").value.trim(), box = $("#fxmatch"); FX.own = t;
    if (t.length < 3) return toast("Say or type what you see in games");
    const m = fxMatch(t, FX.area), s = FX.key !== "lib";
    box.innerHTML = m.length
      ? `<p class="small mute">${ico("target")} Closest to what you said</p><div class="fxlist">${m.map(p => `<button class="fxopt" data-act="fxPickOwn" data-v="${p.id}"><span>“${esc(p.see)}”<small>${esc(areaOf(p.area).label)}</small></span>${ico("next")}</button>`).join("")}</div>
        ${s ? `<p class="small mute">None of these? <a href="#/ai/${FX.key}" data-act="fxToAi">Plan with the helper</a></p>` : ""}`
      : `<p class="small">${ico("info")} No close match yet. ${s ? `<a href="#/ai/${FX.key}" data-act="fxToAi">Plan with the helper</a> using your words, or pick` : "Try other words, or pick"} from the list.</p>`;
    box.scrollIntoView({ behavior: "smooth", block: "center" });
  },
  async fxPickOwn(el) {
    const p = problemOf(el.dataset.v); FX.area = p.area; FX.pid = p.id; FX.alt = 0;
    // keep the coach's words for everyone, unless the same words are already there
    if (FX.own && !(DB.plan_words || []).some(w => w.kind === "problem" && w.topic === p.id && w.text.toLowerCase() === FX.own.toLowerCase())) {
      try { await add("plan_words", { kind: "problem", focus: p.area, topic: p.id, text: FX.own.slice(0, 200) }); } catch {}
    }
    go(`#/fix/${FX.key}/group`);
  },
  fxToAi() { if (FX.own) { AIS = { sid: FX.key, step: "talk", text: FX.own, lang: localStorage.getItem("hub.lang") || "en-IN" }; } },
};

const PA3 = {
  huddle(el) { const s = DB.sessions.find(x => x.id === el.dataset.sid), p = s.plan; huddleCard((p && p.cue) || (p && p.today) || dayPick(CC.players.map(x => x.text)), p && p.cue ? "Today's challenge" : "Remember", starsToday(s.id)); },
  closeDlg() { closeModal(); },
  fxLib(el) { if (!FX || FX.key !== "lib") fxStart("lib"); if (FX.area !== el.dataset.v) { FX.area = el.dataset.v; FX.pid = ""; } go("#/fix/lib/see"); },
  fxArea(el) { if (FX.area !== el.dataset.v) { FX.area = el.dataset.v; FX.pid = ""; FX.own = ""; } go(`#/fix/${FX.key}/see`); },
  fxPick(el) { FX.pid = el.dataset.v; FX.own = el.dataset.own || ""; FX.alt = 0; go(`#/fix/${FX.key}/group`); },
  fxStage(c) { FX.stage = c.dataset.v; },
  fxLevel(c) { FX.level = c.dataset.v; },
  fxCoaches(c) { FX.coaches = +c.dataset.v; },
  fxLen(c) { FX.length = +c.dataset.v; },
  fxSpace(c) { FX.space = c.dataset.v; },
  fxBalls(c) { FX.balls = c.dataset.v; },
  fxKids(el) { FX.kids = Math.max(2, Math.min(80, FX.kids + +el.dataset.d)); $("#fxk").textContent = FX.kids; },
  fxAlt() { FX.alt++; render(); },
  fxUse() {
    if (FX.key !== "lib") return fxToDraft(DB.sessions.find(x => x.id === FX.key));
    const t = today(), list = DB.sessions.filter(s => s.date >= t && !["done", "cancelled"].includes(s.status) && canEdit(s.group_id) && liveGroup(s.group_id))
      .sort((a, b) => (a.date + a.start_time).localeCompare(b.date + b.start_time)).slice(0, 8);
    if (!list.length) return toast("No upcoming sessions you can plan. Ask your driver to add the calendar.", true);
    modal(`${dhead("Which session?", "The plan opens in the planner so you can check it before saving.")}<div class="fxlist">${list.map(s => `<button class="fxopt" data-act="fxTo" data-sid="${s.id}"><span><b>${esc((group(s.group_id) || {}).name)}</b> · ${esc(nice(s.date))} ${esc(s.start_time || "")}${hasPlan(s) ? ` <small class="warn">replaces its plan</small>` : ""}</span>${ico("next")}</button>`).join("")}</div>`);
  },
  fxTo(el) { closeModal(); fxToDraft(DB.sessions.find(x => x.id === el.dataset.sid)); },
  // programme presets for "How we coach"
  pPreset(el) {
    const pr = program(el.dataset.pid);
    modal(`${dhead("Start from a model", "Fills goals, coaching principles and non-negotiables. You can edit every line after.")}
      <div class="fxlist">${ST.presets.map(x => `<button class="fxopt" data-act="pPresetUse" data-pid="${pr.id}" data-v="${x.id}"><span><b>${esc(x.label)}</b><small class="mute"> ${esc(x.principles.slice(0, 2).join(" · "))}</small></span>${ico("next")}</button>`).join("")}</div>`);
  },
  async pPresetUse(el) {
    const pr = program(el.dataset.pid), x = ST.presets.find(p => p.id === el.dataset.v), before = detailsOf(pr);
    closeModal(); await save("programs", pr.id, { details: { ...before, goals: x.goals, principles: x.principles, musts: x.musts } }); render();
    undoToast(`${x.label} added`, async () => { await save("programs", pr.id, { details: { ...detailsOf(program(pr.id)), goals: before.goals || [], principles: before.principles || [], musts: before.musts || [] } }); render(); });
  },
};

// library picker shared by the planner
function libPicker(g, slot, onPick) {
  const age = planAge(g.age_group), f = { q: "", age: agesOf(g).length === 1 ? age : "", theme: "", mine: false };
  modal(`${dhead(slot === "warm" ? "Add a warm-up" : "Add a core activity", f.age ? `Drills for ${age === "U13" ? "U13 and older" : AGE_LABEL[age]}. Tap one to add it.` : `For ${esc(ageText(g))}. Tap a drill to add it.`)}${libBar(f)}<div class="libgrid" id="pg"></div>`, d => {
    const draw = () => { const list = filterActs(f).filter(a => slot === "core" || ["Warm-up", "Fun Game"].includes(a.kind)); $("#pg", d).innerHTML = list.map(a => libCard(a, true)).join("") || empty("Nothing matches."); fillFiles(d); };
    bindLibBar(f, draw, d); draw();
    A.pickAct = b => { const a = act(b.dataset.id); closeModal(); onPick(a); };
  });
}
async function addWord(row) {
  if ((DB.plan_words || []).some(w => w.kind === row.kind && w.text.toLowerCase() === row.text.toLowerCase() && (w.topic || "") === (row.topic || ""))) return;
  try { await add("plan_words", { ...row, created_by: ME.id }); } catch { /* still used in this plan */ }
}
const PA = {
  pNew(el) { dropDraft(el.dataset.sid); go(`#/plan/${el.dataset.sid}/focus`); },
  pEdit(el) { dropDraft(el.dataset.sid); go(`#/plan/${el.dataset.sid}/review`); },
  pFocus(el) { const p = DRAFT.p; if (p.focus !== el.dataset.v) { p.focus = el.dataset.v; if (!topicsFor(p.focus).some(t => t.name === p.today)) p.today = ""; } redraw(); },
  pToday(c) { const p = DRAFT.p; p.today = c.dataset.v; p.theme = topicObj(p.focus, p.today).theme || p.theme; keepDraft(); },
  pLife(c) { const p = DRAFT.p, t = K.topics[c.dataset.v], g = group(DB.sessions.find(x => x.id === DRAFT.sid).group_id) || {}; p.topic = c.dataset.v;
    if (t) { p.questions = (young(g.age_group) ? t.young : t.older).slice(0, planAge(g.age_group) === "U8" ? 2 : 3); p.takeaway = t.takeaway; } keepDraft(); },
  pLen(c) { DRAFT.p.length = +c.dataset.v; keepDraft(); },
  pAddPoint(el) { DRAFT.p.points.push(el.dataset.v); redraw(); },
  // one tap to try a different activity in the same spot, keeping its minutes and questions
  pSwap(el) { const s = DB.sessions.find(x => x.id === DRAFT.sid), g = group(s.group_id) || {}, p = DRAFT.p, k = el.dataset.slot, i = +el.dataset.i, it = p[k][i];
    const used = [...p.warm, ...p.core].map(x => x.id).filter(Boolean);
    const a = candidates(k, { theme: topicObj(p.focus, p.today).theme || p.theme, age: g.age_group }).find(x => !used.includes(x.id));
    if (!a) return toast("No other activity fits here. Browse the library instead.");
    const was = { ...it }; p[k][i] = { ...it, id: a.id, title: a.title, how: "" }; redraw();
    undoToast(`Swapped for “${a.title}”`, () => { p[k][i] = was; redraw(); }); },
  pDiscard(el) { const sid = el.dataset.sid, d = savedDraft(sid); dropDraft(sid); render();
    undoToast("Unsaved plan discarded", () => { if (d) { DRAFT = d; keepDraft(); } render(); }); },
  pDel(el) { DRAFT.p[el.dataset.k].splice(+el.dataset.i, 1); redraw(); },
  pSetMin(el) { const v = +el.dataset.d; if (el.dataset.slot === "refMin") DRAFT.p.refMin = v; else DRAFT.p[el.dataset.slot][+el.dataset.i].min = v; redraw(); },
  pMove(el) { const l = DRAFT.p[el.dataset.k], i = +el.dataset.i, j = i + +el.dataset.d; [l[i], l[j]] = [l[j], l[i]]; redraw(); },
  pMin(el) { const p = DRAFT.p, d = +el.dataset.d;
    if (el.dataset.slot === "refMin") p.refMin = Math.max(0, Math.min(30, p.refMin + d));
    else { const it = p[el.dataset.slot][+el.dataset.i]; it.min = Math.max(5, Math.min(60, it.min + d)); } redraw(); },
  pAddAct(el) { const a = act(el.dataset.id); if (a) DRAFT.p[el.dataset.slot].push({ id: a.id, title: a.title, min: a.minutes || 10, ask: [] }); redraw(); },
  pCopyLast(el) { const f = DB.sessions.find(x => x.id === el.dataset.from); if (!f || !f.plan) return; const was = JSON.stringify(DRAFT.p), s = DB.sessions.find(x => x.id === el.dataset.sid);
    DRAFT.p = toV2({ ...s, plan: JSON.parse(JSON.stringify(f.plan)) }); redraw();
    undoToast("Last plan copied. Change anything for today.", () => { DRAFT.p = JSON.parse(was); redraw(); }); },
  // one tap to make the plan fit the session: core activities give or take the difference, 5 minutes at a time
  pFit() { const p = DRAFT.p; let d = p.length - (mins(p.warm) + mins(p.core) + p.refMin + p.closeMin);
    const order = [...p.core].sort((a, b) => b.min - a.min);
    for (const it of d > 0 ? order.slice(0, 1) : order) { if (!d) break; const n = Math.max(5, it.min + d); d -= n - it.min; it.min = n; }
    if (d < 0) for (const it of [...p.warm].sort((a, b) => b.min - a.min)) { if (!d) break; const n = Math.max(5, it.min + d); d -= n - it.min; it.min = n; }
    redraw(); toast(d ? "Fitted as close as it goes. Remove an activity to save more time." : `Plan now fits ${p.length} min`); },
  pQuick(el) { const s = DB.sessions.find(x => x.id === el.dataset.sid), np = quickActs(s, DRAFT.p); DRAFT.p.warm = np.warm; DRAFT.p.core = np.core; redraw(); },
  pBrowse(el) { const s = DB.sessions.find(x => x.id === el.dataset.sid), slot = el.dataset.slot;
    libPicker(group(s.group_id), slot, a => { DRAFT.p[slot].push({ id: a.id, title: a.title, min: a.minutes || 10, ask: [] }); redraw(); toast(`${a.title} added`); }); },
  pOwnAct(el) {
    const slot = el.dataset.slot, i = el.dataset.i === undefined || el.dataset.i === "" ? -1 : +el.dataset.i, it = i >= 0 ? DRAFT.p[slot][i] : { title: "", min: 10, how: "" };
    modal(`<form id="oaf">${dhead(i >= 0 ? "Your activity" : "Add your own activity")}<label class="l" for="oat">${ico("cone")} Name</label><input id="oat" required maxlength="80" value="${esc(it.title)}" placeholder="e.g. Sharks and minnows">
      <label class="l" for="oam">${ico("clock")} Minutes</label><input id="oam" type="number" min="5" max="60" step="5" value="${it.min}">
      <label class="l" for="oah">${ico("list")} How it works <span class="mute small">(optional)</span></label><textarea id="oah" maxlength="400" placeholder="Set-up, rules, how to make it harder">${esc(it.how || "")}</textarea>
      <div class="acts"><button class="btn go">${ico("check")}${i >= 0 ? "Save" : "Add"}</button></div></form>`, d => $("#oaf", d).onsubmit = e => {
      e.preventDefault(); const v = { title: $("#oat", d).value.trim(), min: Math.max(5, Math.min(60, Math.round((+$("#oam", d).value || 10) / 5) * 5)), how: $("#oah", d).value.trim() };
      if (i >= 0) Object.assign(DRAFT.p[slot][i], v); else DRAFT.p[slot].push({ id: "", ask: [], ...v });
      closeModal(); redraw();
    });
  },
  pAddAsk(el) { const it = DRAFT.p[el.dataset.slot][+el.dataset.i]; (it.ask = it.ask || []).push(el.dataset.v); redraw(); },
  pDelAsk(el) { DRAFT.p[el.dataset.slot][+el.dataset.i].ask.splice(+el.dataset.j, 1); redraw(); },
  pAddRef(el) { DRAFT.p.questions.push(el.dataset.v); redraw(); },
  pTake(el) { DRAFT.p.takeaway = el.dataset.v; redraw(); },
  async addWord(f) {
    const text = $("input", f).value.trim().replace(/\s+/g, " "); if (!text) return;
    const p = DRAFT.p, kind = f.dataset.add, slot = f.dataset.slot;
    if (kind === "topic") { p.today = text; await addWord({ kind, focus: p.focus, topic: "", text }); }
    else if (kind === "point") { if (!p.points.includes(text)) p.points.push(text); await addWord({ kind, focus: p.focus, topic: p.today, text }); }
    else if (slot === "ref") { p.questions.push(text); await addWord({ kind, focus: "", topic: p.topic, text }); }
    else { const it = p[slot][+f.dataset.i]; (it.ask = it.ask || []).push(text); await addWord({ kind, focus: p.focus, topic: p.today, text }); }
    redraw();
  },
  pNext(el) {
    const p = DRAFT.p, i = +el.dataset.i;
    if (i === 0 && !p.focus) return toast("Pick attacking, defending or both");
    if (i === 0 && !p.today) return toast("Pick a topic of the day");
    if (i === 1 && !p.points.length) return toast("Pick at least one coaching point");
    if (i === 2 && !hasActs(p)) return toast("Add at least one activity");
    keepDraft(); go(`#/plan/${el.dataset.sid}/${STEPS[i + 1][0]}`);
  },
  async pSave(el) {
    const s = DB.sessions.find(x => x.id === el.dataset.sid), p = DRAFT.p;
    if (!hasActs(p)) return go(`#/plan/${s.id}/acts`);
    const patch = { plan: p }; if (s.status === "unplanned") patch.status = "planned";
    await save("sessions", s.id, patch); dropDraft(s.id); toast("Plan saved"); go(`#/s/${s.id}`);
  },

  // AI helper
  aiMic() {
    if (REC) { REC.stop(); return; }
    const r = new SR(); REC = r; r.lang = AIS.lang; r.interimResults = true; r.continuous = true;
    const ta = $("#aitext"), base = ta.value ? ta.value.replace(/\s*$/, " ") : "";
    const btn = $("#mic"), msg = $("#micMsg"); btn.classList.add("on"); btn.innerHTML = ico("stop"); msg.textContent = "Listening… tap to stop";
    r.onresult = e => { let t = ""; for (let i = 0; i < e.results.length; i++) t += e.results[i][0].transcript; ta.value = base + t; AIS.text = ta.value; };
    r.onerror = e => { if (e.error === "not-allowed") toast("Allow the microphone to talk, or type instead"); else if (e.error !== "aborted" && e.error !== "no-speech") toast("Voice typing stopped. You can type instead."); };
    r.onend = () => { REC = null; const b = $("#mic"); if (b) { b.classList.remove("on"); b.innerHTML = ico("mic"); } const m = $("#micMsg"); if (m) m.textContent = "Tap and talk"; };
    try { r.start(); } catch { REC = null; toast("Voice typing is not available here. Please type."); }
  },
  aiLang(c) { AIS.lang = c.dataset.v; localStorage.setItem("hub.lang", AIS.lang); if (REC) REC.abort(); },
  aiEx(el) { const ta = $("#aitext"); ta.value = (ta.value ? ta.value.replace(/\s*$/, ". ") : "") + el.dataset.v; AIS.text = ta.value; },
  async aiHear(el) {
    if (REC) REC.stop();
    AIS.text = $("#aitext").value.trim(); if (AIS.text.length < 4) return toast("Say or type what you want to work on");
    const s = DB.sessions.find(x => x.id === el.dataset.sid), ctx = aiContext(s);
    Object.assign(AIS, { step: "think", msg: "Listening to what you said…", note: "" }); render();
    let r = null;
    try { r = await API.aiPlan({ mode: "understand", text: AIS.text, ...ctx }); AIS.source = "ai"; }
    catch (e) { AIS.source = "library"; AIS.note = e.code === "off" ? e.message : "The helper could not answer just now. Showing suggestions from the Khelum library."; }
    if (!r) r = window.KhelumHelper.understand(AIS.text, { topics: ctx.topics, lifeSkills: TOPICS });
    if (!AIS || AIS.sid !== s.id) return;
    AIS.heard = fixHeard(r); AIS.step = "heard"; render();
  },
  aiFocus(el) { const H = AIS.heard; H.focus = el.dataset.v; if (!topicsFor(H.focus).some(t => t.name === H.topic)) H.topic = ""; render(); },
  aiTopic(c) { AIS.heard.topic = c.dataset.v; },
  aiLife(c) { AIS.heard.life_skill = c.dataset.v; },
  aiAns(c) { AIS.heard.answers[c.closest("[data-chips]").dataset.q] = c.dataset.v; },
  aiBack() { AIS.step = "talk"; render(); },
  aiWeb(el) { AIS.web = !(AIS.web !== false); localStorage.setItem("hub.web", AIS.web ? "1" : "0"); el.setAttribute("aria-pressed", AIS.web); },
  async aiDesign(el) {
    const H = AIS.heard; H.goal = $("#aigoal").value.trim();
    if (!H.topic) return toast("Pick a topic of the day");
    const s = DB.sessions.find(x => x.id === el.dataset.sid), g = group(s.group_id) || {}, age = planAge(g.age_group);
    const web = AIS.source === "ai" && WEB_ON() && AIS.web !== false;
    Object.assign(AIS, { step: "think", msg: web ? "Looking at free coaching sites and designing a first draft for you. This can take a minute…" : "Designing a first draft for you to shape…" }); render();
    let r = null, source = AIS.source;
    if (source === "ai") {
      const library = allActs().filter(a => a.ages.includes(age)).map(a => ({ id: a.id, title: a.title, kind: a.kind, themes: a.categories, minutes: a.minutes || 10, points: (a.coaching || []).slice(0, 3) }));
      const answers = H.questions.map((q, i) => ({ question: q.question, answer: H.answers[i] || "" })).filter(x => x.answer);
      try { r = await API.aiPlan({ mode: "design", web, text: AIS.text, ...aiContext(s), library, confirmed: { focus: H.focus, topic: H.topic, goal: H.goal, life_skill: H.life_skill, points: H.points, answers } }); }
      catch (e) { source = "library"; toast(e.code === "off" ? e.message : "The helper could not answer just now. Showing suggestions from the Khelum library.", true); }
    }
    if (!r) r = localDesign(s, H);
    if (!AIS || AIS.sid !== s.id) return;
    if (web && r._web === "failed") toast("Couldn't look online just now. The plan uses the Khelum library.");
    else if (web && r._web === "none") toast("Nothing online fitted well. The plan uses the Khelum library.");
    DRAFT = draftFrom(s, H, r, source); DRAFT.ai.points = H.points; keepDraft(); AIS = null;
    go(`#/plan/${s.id}/points`);
  },
};

// ---------- player ----------
function playerScreen(id) {
  const p = DB.players.find(x => x.id === id); if (!p) return notFound();
  const g = group(p.group_id) || {}, ed = canEdit(p.group_id);
  const done = sessionsOf(p.group_id).filter(s => s.status === "done"), came = done.filter(s => (s.attendance || {})[p.id]);
  const notes = DB.player_notes.filter(x => x.player_id === id).sort((a, b) => b.date.localeCompare(a.date) || b.created_at.localeCompare(a.created_at));
  // the latest session on or before today: stars and moons belong to a session
  const last = sessionsOf(p.group_id).filter(s => s.date <= today() && s.status !== "cancelled").pop();
  const menu = ed ? `<label class="kindsel addmenu">${ico("plus")}<select data-plmenu="${id}" data-sid="${last ? last.id : ""}" aria-label="Add for ${esc(p.full_name)}"><option value="" selected>Add</option><option value="note">✎ Add a note</option>${last ? `<option value="star">★ Give a star (${esc(nice(last.date))})</option><option value="moon">☾ Not their best day (${esc(nice(last.date))})</option>` : ""}<option value="edit">Edit name or gender</option></select></label>` : "";
  view.innerHTML = `${back(`#/g/${g.id}/players`, g.name || "Players")}<div class="row"><div><h1>${esc(p.full_name)}</h1><p class="mute">${PGENDER[p.gender]} · ${esc(g.name)}</p></div>${menu}</div>
    <div class="kpis"><div class="kpi"><b>${came.length}<small>/${done.length}</small></b><span>sessions attended</span></div><div class="kpi"><b>${done.length ? Math.round(100 * came.length / done.length) + "%" : "–"}</b><span>attendance</span></div><div class="kpi"><b>${notes.length}</b><span>notes</span></div></div>
    ${ed ? marksPanel(p, ed) : ""}
    <section class="panel">${hd("edit", "Notes", "var(--amber)")}
    <ul class="notes">${notes.map(n => `<li><small>${esc(nice(n.date))} · ${esc(nameOf(n.author_id))}</small><p>${esc(n.note)}</p>${moreMenu([["noteCopy", "Copy note"], ed && ["delNote", "Delete note"]], { id: n.id }, "Note")}</li>`).join("") || `<li class="mute">No notes yet.</li>`}</ul></section>
    <section class="panel">${hd("present", "Attendance", "var(--pitch)")}${done.length ? `<p class="mute small dotkey"><i class="dot on"></i>here <i class="dot"></i>away · tap a dot to open that session</p>` : ""}<div class="dots">${done.map(s => `<a href="#/s/${s.id}" class="dot ${(s.attendance || {})[p.id] ? "on" : ""}" title="${esc(nice(s.date))}: ${(s.attendance || {})[p.id] ? "here" : "absent"}"></a>`).join("") || `<span class="mute">No sessions done yet.</span>`}</div></section>`;
}
function noteDialog(p) {
  modal(`<form id="nf">${dhead(p.full_name, "New note")}<label class="l" for="nd">Date</label><input type="date" id="nd" value="${today()}" required>
    <label class="l" for="nt">Note</label><textarea id="nt" required placeholder="How did ${esc(p.full_name.split(" ")[0])} do today?"></textarea>
    <div class="acts"><button class="btn go">${ico("check")}Save note</button></div></form>`, d => $("#nf", d).onsubmit = async e => {
    e.preventDefault(); await add("player_notes", { player_id: p.id, group_id: p.group_id, date: $("#nd", d).value, note: $("#nt", d).value.trim(), author_id: ME.id });
    closeModal(); toast("Note saved"); render(); });
}

// ---------- CSV ----------
function parseCSV(text) {
  text = text.replace(/^﻿/, "");
  const first = text.split(/\r?\n/)[0] || "", sep = [",", ";", "\t"].sort((a, b) => first.split(b).length - first.split(a).length)[0];
  const rows = []; let row = [], cell = "", q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) { if (c === '"') { if (text[i + 1] === '"') { cell += '"'; i++; } else q = false; } else cell += c; }
    else if (c === '"') q = true;
    else if (c === sep) { row.push(cell); cell = ""; }
    else if (c === "\n" || c === "\r") { if (c === "\r" && text[i + 1] === "\n") i++; row.push(cell); rows.push(row); row = []; cell = ""; }
    else cell += c;
  }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  return rows.map(r => r.map(c => c.trim())).filter(r => r.some(Boolean));
}
const normGender = v => { v = String(v || "").trim().toLowerCase(); return /^(m|male|boy|b|man|he)$/.test(v) ? "male" : /^(f|female|girl|g|woman|she)$/.test(v) ? "female" : "other"; };
function playersFromCSV(text) {
  const rows = parseCSV(text); if (!rows.length) return [];
  const h = rows[0].map(c => c.toLowerCase());
  const has = re => h.findIndex(c => re.test(c));
  const header = h.some(c => /name|gender|sex/.test(c));
  let iName = header ? has(/full.?name|^name$|player|student|child|kid/) : 0, iFirst = has(/first/), iLast = has(/last|surname/), iG = header ? has(/gender|sex|^m\/f$/) : 1;
  if (header && iName < 0 && iFirst < 0) iName = has(/name/);
  return rows.slice(header ? 1 : 0).map(r => {
    const name = (iName >= 0 ? r[iName] : [r[iFirst], iLast >= 0 ? r[iLast] : ""].join(" ")).replace(/\s+/g, " ").trim();
    return { full_name: name, gender: normGender(iG >= 0 ? r[iG] : "") };
  }).filter(p => p.full_name);
}
// same names as data/demo-players.csv, so a coach can try an upload straight away
const CSV_TEMPLATE = "full_name,gender\n" + ["Asha Rai,female", "Bibek Gurung,male", "Dawa Lepcha,male", "Pema Bhutia,female", "Sonam Tamang,male", "Karma Sherpa,female", "Nima Limbu,male", "Tshering Lepcha,female", "Anish Pradhan,male", "Diki Bhutia,female", "Rohit Chettri,male", "Sangeeta Subba,female", "Ugyen Namgyal,male", "Mingma Sherpa,female", "Prakash Sharma,male", "Yangchen Dolma,female"].join("\n") + "\n";

// ---------- library ----------
let LQ = { q: "", age: "", theme: "", mine: false, kind: "", saved: false };
// the library: search, one row of types, age chips, two small menus; a count and "Clear" so nothing stays hidden by accident
const LKIND = { "": "All", "Warm-up": "Warm-ups", "Fun Game": "Games", Technical: "Skills" };
const LAGES = { "": "All ages", U8: "U6–U8", U10: "U9–U10", U12: "U11–U12", U13: "U13+" };
const savedKey = () => "hub.saved." + (ME ? ME.id : "");
const savedIds = () => { try { return JSON.parse(localStorage.getItem(savedKey()) || "[]"); } catch { return []; } };
const isSaved = id => savedIds().includes(id);
const libKey = () => "hub.lib." + (ME ? ME.id : "");
function libFilters() { if (libFilters.who === (ME && ME.id)) return; libFilters.who = ME && ME.id; try { Object.assign(LQ, JSON.parse(localStorage.getItem(libKey()) || "{}"), { q: "" }); } catch {} }
const libKeep = () => { try { const { q, ...rest } = LQ; localStorage.setItem(libKey(), JSON.stringify(rest)); } catch {} };
const libList = () => { const sv = savedIds(); return filterActs(LQ).filter(a => (!LQ.kind || a.kind === LQ.kind) && (!LQ.saved || sv.includes(a.id))); };
const libBusy = () => !!(LQ.q.trim() || LQ.age || LQ.theme || LQ.mine || LQ.kind || LQ.saved);
function libraryScreen() {
  libFilters();
  const nSaved = savedIds().filter(id => act(id)).length, show = LQ.saved ? "saved" : LQ.mine ? "mine" : "";
  const fb = (k, v, l, on, extra = "") => `<button type="button" class="ck${on ? " on" : ""}" data-act="libF" data-k="${k}" data-v="${esc(v)}" aria-pressed="${on}"${extra}>${l}</button>`;
  view.innerHTML = `<div class="row">${hd("book", "Library", "var(--sky)", "h1")}${addMenu([["newLib", "+ Add a drill"], ["#/guide", "Age guide"]], {}, "Add or open")}</div>
    <input type="search" id="lq" class="lsearch" placeholder="Search drills, e.g. passing" value="${esc(LQ.q)}" aria-label="Search drills">
    <nav class="seg3 seg4 lkind" aria-label="Type of drill">${Object.entries(LKIND).map(([k, l]) => `<a href="#/lib" data-act="libF" data-k="kind" data-v="${esc(k)}" aria-current="${LQ.kind === k}">${l}</a>`).join("")}</nav>
    <div class="calkey lages" aria-label="Age">${Object.entries(LAGES).map(([k, l]) => fb("age", k, l, LQ.age === k)).join("")}</div>
    <div class="rbar lmenus"><label class="kindsel addmenu alt lsel">${ico("book")}<select id="lt" aria-label="Theme">${opts({ "": "Any theme", ...Object.fromEntries(K.themes.map(t => [t, t])) }, LQ.theme)}</select></label>
      <label class="kindsel addmenu alt lsel">${ico("star")}<select id="lm" aria-label="Show">${opts({ "": "All drills", saved: `Saved (${nSaved})`, mine: "Added by coaches" }, show)}</select></label></div>
    <label class="lfix">${ico("target")}<span><b>Fix a problem</b><small>Pick what to improve, get drills for it</small></span><select data-libfix aria-label="Fix a problem: what do you want to improve?"><option value="" selected>Choose</option>${PB.areas.map(a => `<option value="${a.id}">${esc(a.label)}</option>`).join("")}</select></label>
    <div class="lsum"><p id="lcount"></p><span class="lsumbtns"><button class="lnk" data-act="libClear" id="lclear">Clear</button><button class="btn sm" data-act="libLucky">${ico("spark")}Surprise me</button></span></div>
    ${(r => r.length ? `<div class="lrecent"><span class="mute small">${ico("clock")}Opened lately</span><div>${r.map(a => `<button class="ck" data-act="showAct" data-id="${esc(a.id)}">${esc(a.title)}</button>`).join("")}</div></div>` : "")(recentIds().map(act).filter(Boolean))}
    <div class="libgrid" id="lg"></div>`;
  const draw = () => {
    const list = libList();
    $("#lg").innerHTML = list.map(a => libCard(a)).join("") || empty(LQ.saved && !nSaved ? "No saved drills yet. Open a drill and tap ☆ Save to keep it here." : "Nothing matches.", libBusy() ? `<button class="btn" data-act="libClear">Clear filters</button>` : "");
    $("#lcount").innerHTML = `<b>${list.length}</b> drill${list.length === 1 ? "" : "s"}${libBusy() ? " match" + (list.length === 1 ? "es" : "") : ""}`;
    $("#lclear").hidden = !libBusy();
  };
  $("#lq").addEventListener("input", e => { LQ.q = e.target.value; draw(); });
  $("#lt").addEventListener("change", e => { LQ.theme = e.target.value; libKeep(); draw(); });
  $("#lm").addEventListener("change", e => { LQ.saved = e.target.value === "saved"; LQ.mine = e.target.value === "mine"; libKeep(); draw(); });
  draw();
}
// search, then one card of dropdowns; `first` is an optional extra row on top (the library's "Fix a problem")
const libBar = (f, first = "") => `<div class="libbar"><input type="search" id="lq" placeholder="Search drills" value="${esc(f.q)}" aria-label="Search">
  <div class="fxsel">${first}
  <label class="fxrow"><span>${ico("users")}Age</span><select id="la">${opts({ "": "All ages", U8: "U6–U8", U10: "U9–U10", U12: "U11–U12", U13: "U13+" }, f.age)}</select></label>
  <label class="fxrow"><span>${ico("book")}Theme</span><select id="lt">${opts({ "": "All themes", ...Object.fromEntries(K.themes.map(t => [t, t])) }, f.theme)}</select></label>
  <label class="fxrow"><span>${ico("user")}Show</span><select id="lm">${opts({ "": "Everything", mine: "Added by coaches" }, f.mine ? "mine" : "")}</select></label></div></div>`;
function bindLibBar(f, cb, root = document) {
  const upd = () => { Object.assign(f, { q: $("#lq", root).value, age: $("#la", root).value, theme: $("#lt", root).value, mine: $("#lm", root).value === "mine" }); cb(); };
  ["#lq", "#la", "#lt", "#lm"].forEach(s => $(s, root).addEventListener("input", upd));
}
function filterActs(f) {
  const q = f.q.trim().toLowerCase();
  return allActs().filter(a => (!f.age || a.ages.includes(f.age)) && (!f.theme || a.categories.includes(f.theme)) && (!f.mine || a.custom)
    && (!q || [a.title, a.kind, ...a.categories, ...a.instructions].join(" ").toLowerCase().includes(q)));
}
const LIBORDER = ["U6", "U8", "U10", "U12", "U13", "U14", "U16"];
const ageSpan = a => { const l = (a.stages || a.ages).filter(x => LIBORDER.includes(x)).sort((x, y) => LIBORDER.indexOf(x) - LIBORDER.indexOf(y)); if (!l.length) return "All ages"; const last = l[l.length - 1]; return l.length === 1 ? l[0] : `${l[0]}–${last === "U13" ? "U13+" : last === "U16" ? "U16+" : last}`; };
// an idea the helper adapted from a free coaching site links back to its page
const srcLink = it => { const u = it.src && it.src.url; if (!u || !/^https:\/\//.test(u)) return ""; let host = ""; try { host = new URL(u).hostname.replace(/^www\./, ""); } catch { return ""; }
  return `<a class="src" href="${esc(u)}" target="_blank" rel="noopener noreferrer">${ico("globe")}<span>Adapted from <b>${esc(it.src.title || host)}</b> · ${esc(host)}</span></a>`; };
// one consistent set-up picture for every activity (js/diagram.js)
const diagram = (a, cls = "") => window.KHELUM_DIAGRAM ? `<div class="dg ${cls}">${window.KHELUM_DIAGRAM.svg(a)}</div>` : "";
const itemDiagram = it => { const a = it.id && act(it.id); const pic = diagram(a || { id: it.id || "", title: it.title, how: it.how }, "sm");
  return a ? `<button class="dgbtn" data-act="showAct" data-id="${esc(it.id)}" aria-label="Open ${esc(it.title)}">${pic}</button>` : pic; };
function libCard(a, pick) {
  const img = diagram(a);
  return `<button class="lib" data-act="${pick ? "pickAct" : "showAct"}" data-id="${esc(a.id)}">${img}<h3>${esc(a.title)}</h3>
    <p class="lmeta"><span>${ico("users")}${esc(ageSpan(a))}</span>${a.minutes ? `<span>${ico("clock")}${a.minutes}′</span>` : ""}</p>
    ${a.custom ? `<p>${tag("Coach upload", "k")}</p>` : ""}${!pick && isSaved(a.id) ? `<span class="lstar" aria-label="Saved">★</span>` : ""}</button>`;
}
// drills this coach opened lately, newest first, for the library's "Opened lately" row
const recentKey = () => "hub.recent." + (ME ? ME.id : "");
const recentIds = () => { try { return JSON.parse(localStorage.getItem(recentKey()) || "[]"); } catch { return []; } };
const recentAdd = id => { try { localStorage.setItem(recentKey(), JSON.stringify([id, ...recentIds().filter(x => x !== id)].slice(0, 6))); } catch {} };
// sessions this coach can still plan, soonest first
const plannable = () => DB.sessions.filter(s => s.date >= today() && !["done", "cancelled"].includes(s.status) && canEdit(s.group_id)).sort((a, b) => a.date.localeCompare(b.date) || String(a.start_time || "").localeCompare(String(b.start_time || ""))).slice(0, 6);
// how often this coach's grids have used a drill
const usedIn = id => DB.sessions.filter(s => s.plan && canEdit(s.group_id) && [...(s.plan.warm || []), ...(s.plan.core || [])].some(x => x.id === id)).sort((a, b) => b.date.localeCompare(a.date));
function actDetail(a) {
  const own = a.custom && (a.row.created_by === ME.id || isAdmin()); recentAdd(a.id);
  const ups = ROUTE[0] === "plan" ? [] : plannable(), used = usedIn(a.id), past = used.filter(s => s.date < today());
  return `${dhead(a.title, `${esc(a.kind)} · ${a.minutes || ""} min${a.custom ? ` · added by ${esc(nameOf(a.row.created_by))}` : ""}`)}
    <div class="dacts"><button class="btn sm lsave${isSaved(a.id) ? " on" : ""}" data-act="libSave" data-id="${esc(a.id)}" aria-pressed="${isSaved(a.id)}">${isSaved(a.id) ? "★ Saved" : "☆ Save"}</button><button class="btn sm" data-act="libShare" data-id="${esc(a.id)}">${ico("share")}Share</button>${ups.length ? addMenu(ups.map(s => [`libAdd|${s.id}`, `${esc((group(s.group_id) || {}).name || "")} · ${esc(when(s.date))}`]), { id: a.id }, "Add this drill to a session", "plus", "Add to plan", "alt") : ""}</div>
    ${used.length ? `<p class="used small mute">${ico("clock")}${past.length ? `Your grids used this ${past.length} time${past.length === 1 ? "" : "s"}, last on ${esc(nice(past[0].date))}` : ""}${past.length && used.length > past.length ? " · " : ""}${used.length > past.length ? `Planned for ${esc(when(used.filter(s => s.date >= today()).slice(-1)[0].date))}` : ""}</p>` : ""}
    ${diagram(a, "big")}${window.KHELUM_DIAGRAM ? window.KHELUM_DIAGRAM.legend() : ""}
    ${a.images.length ? fold("edit", "Original drawing", a.images.map(src => `<img class="dimg" src="${esc(src)}" alt="Hand-drawn set-up for ${esc(a.title)}" loading="lazy">`).join("")) : ""}
    ${(a.files || []).length ? `<div class="files">${a.files.map(f => `<div class="fbox">${fileView(f, true)}</div>`).join("")}</div>` : ""}
    <p>${(a.stages || a.ages).map(x => tag(AGE_LABEL[x] || x)).join("")}${a.categories.map(c => tag(c, "k")).join("")}</p>
    ${(a.fixes || []).length ? `<h4>Helps when…</h4><ul>${a.fixes.map(id => `<li>“${esc(problemOf(id).see)}”</li>`).join("")}</ul>` : ""}
    ${a.equipment.length ? `<h4>Equipment</h4><p>${a.equipment.map(esc).join(", ")}</p>` : ""}
    ${a.instructions.length ? `<h4>How it works</h4><ol>${a.instructions.map(x => `<li>${esc(x)}</li>`).join("")}</ol>` : ""}
    ${a.coaching.length ? `<h4>Coaching points</h4><ul>${a.coaching.map(x => `<li>${esc(x)}</li>`).join("")}</ul>` : ""}
    ${a.easier ? `<h4>Make it easier</h4><p>${esc(a.easier)}</p>` : ""}
    ${(a.progression || []).length ? `<h4>Make it harder</h4><ul>${a.progression.map(x => `<li>${esc(x)}</li>`).join("")}</ul>` : ""}
    ${own ? `<div class="acts"><button class="btn danger" data-act="delLib" data-id="${esc(a.row.id)}">Remove from library</button></div>` : ""}`;
}
function libForm() {
  return `<form id="lf">${dhead("Add to library", "Share a drill or game with every coach. Add a photo of the set-up or a PDF.")}
    <label class="l" for="lt1">Title</label><input id="lt1" required maxlength="80">
    <label class="l">Type</label>${chips("kind", { "Warm-up": "Warm-up", "Fun Game": "Fun game", Technical: "Technical" }, "Technical")}
    <label class="l">Ages</label>${chips("ages", { U8: "U8", U10: "U10", U12: "U11–U12", U13: "U13+" }, ["U10", "U12"], true)}
    <label class="l">Themes</label>${chips("themes", Object.fromEntries(K.themes.map(t => [t, t])), [], true)}
    <div class="row2"><div><label class="l" for="lmin">Minutes</label><input id="lmin" type="number" min="5" max="90" step="5" value="15"></div><div><label class="l" for="leq">Equipment</label><input id="leq" placeholder="cones, balls, bibs"></div></div>
    <label class="l" for="lin">How it works (one step per line)</label><textarea id="lin"></textarea>
    <label class="l" for="lco">Coaching points (one per line)</label><textarea id="lco"></textarea>
    <label class="l">Photos or PDF</label><label class="upl wide"><input type="file" id="lfiles" accept="image/*,application/pdf" multiple><span>Choose files or take a photo</span></label><p class="small mute" id="lfn"></p>
    <div class="acts"><button class="btn go">Add to library</button></div></form>`;
}

// ---------- chat ----------
function chatListScreen() {
  const progs = myPrograms();
  if (progs.length === 1) return go(`#/chat/${progs[0].id}`);
  view.innerHTML = `${hd("chat", "Chat", "var(--berry)", "h1")}${progs.map(p => `<a class="srow" href="#/chat/${p.id}"><span class="what"><b>${esc(p.name)}</b><small>${DB.program_members.filter(m => m.program_id === p.id).length} people</small></span><span class="ubadge" data-unread="${p.id}" ${UNREAD[p.id] ? "" : "hidden"}>${UNREAD[p.id] || ""}</span><span class="chev">›</span></a>`).join("") || empty("You are not in a programme yet.")}`;
}
const RX = { "👍": "Like", "❤️": "Love", "😂": "Funny", "👏": "Well done", "⚽": "Football", "🔥": "On fire", "🙏": "Thanks", "😮": "Wow" };
const EMOJI_KB = ["😀", "😂", "😊", "😍", "🤩", "😎", "🤔", "😮", "😢", "😴", "🙌", "👏", "👍", "👎", "🙏", "💪", "🤝", "👋", "❤️", "🔥", "⭐", "🎉", "✅", "❌", "⚽", "🥅", "🏆", "🥇", "🏃", "👟", "🧤", "📣", "⏰", "📍", "🚌", "☔", "☀️", "❄️", "🍎", "💧"];
const STARTERS = ["👋 Hello team!", "⚽ Ready for training?", "🙌 Great session today!"];
// a message of only a few emojis is shown large, without a bubble
const emojiOnly = s => !!s && s.length <= 16 && /\p{Extended_Pictographic}/u.test(s) && /^(?:\p{Extended_Pictographic}|[\u{1F3FB}-\u{1F3FF}\u{1F1E6}-\u{1F1FF}️‍⃣]|\s)+$/u.test(s);
// one ⋯ menu per message: react, copy, or delete (your own, or any as driver)
function msgMenu(m, canDel, rx) {
  const had = e => rx.some(r => r.message_id === m.id && r.user_id === ME.id && r.emoji === e);
  return `<label class="mkmenu msgmenu">${ico("more")}<select data-msg="${m.id}" aria-label="React or more"><option value="" selected>Message</option><optgroup label="React">${Object.entries(RX).map(([e, l]) => `<option value="${e}">${e} ${l}${had(e) ? " ✓" : ""}</option>`).join("")}</optgroup><optgroup label="More"><option value="reply">Reply</option>${m.body ? `<option value="copy">Copy text</option>` : ""}${canDel ? `<option value="del">Delete message…</option>` : ""}</optgroup></select></label>`;
}
// the reactions under one message: a chip per emoji with its count, yours highlighted; tap to add yours or take it back
function reactRow(m, rx, pop) {
  const mine = rx.filter(r => r.message_id === m.id), by = {};
  mine.forEach(r => { (by[r.emoji] = by[r.emoji] || []).push(r.user_id); });
  const chips = Object.entries(by).map(([e, us]) => { const me = us.includes(ME.id), who = us.map(u => u === ME.id ? "You" : nameOf(u)).join(", ");
    return `<button class="rx${me ? " on" : ""}${pop === m.id + e ? " pop" : ""}" data-act="react" data-mid="${m.id}" data-e="${e}" aria-pressed="${me}" title="${esc(who)}" aria-label="${e} ${us.length}: ${esc(who)}${me ? ". Tap to remove yours" : ""}">${e}<span>${us.length}</span></button>`; }).join("");
  return chips ? `<div class="rxs">${chips}</div>` : "";
}
// the chat fills the space between the header and the tab bar (or the keyboard), so the message box sits at the bottom
function fitChat() {
  const c = $(".chat"); if (!c) return;
  const vv = window.visualViewport, h = vv ? vv.height : innerHeight, kb = vv && innerHeight - vv.height > 120;
  const tabs = $(".tabs"), tb = kb || !tabs ? 0 : tabs.offsetHeight;
  c.style.height = Math.max(280, h - c.getBoundingClientRect().top - tb - 10) + "px";
}
const QUICK = [["👍 Got it"], ["🙏 Thanks"], ["🏃 On my way"], ["⏰ Running 10 min late"], ["✅ Done for today"]];
// the next session to tell the team about: one of mine in this programme, else (for a driver) any in it
function nextFor(pid) {
  const t = today(), ok = s => { const g = group(s.group_id); return g && g.program_id === pid && liveGroup(g.id) && s.date >= t && s.status !== "cancelled"; };
  const by = (a, b) => (a.date + (a.start_time || "")).localeCompare(b.date + (b.start_time || ""));
  const all = DB.sessions.filter(ok).sort(by);
  return all.find(s => iCoach(s.group_id)) || (isDriver(pid) ? all[0] : null);
}
function chatPeople(pid) {
  const pr = program(pid), ms = DB.program_members.filter(m => m.program_id === pid), rank = { driver: 0, coach: 1 };
  ms.sort((a, b) => (rank[a.role] ?? 2) - (rank[b.role] ?? 2) || nameOf(a.user_id).localeCompare(nameOf(b.user_id)));
  modal(`${dhead("Who is in this chat", `${ms.length} ${ms.length === 1 ? "person" : "people"} in ${esc(pr.name)}`)}<ul class="plist">${ms.map(m => { const P = prof(m.user_id), gs = DB.groups.filter(g => g.program_id === pid && coachesOf(g.id).includes(m.user_id)).map(g => g.name), o = m.user_id === ME.id ? [] : callOpts(nameOf(m.user_id).split(" ")[0], P.email, P.phone).filter(Boolean);
    return `<li class="prow"><span class="av">${esc(initials(m.user_id))}</span><span class="grow"><b>${esc(nameOf(m.user_id))}${m.user_id === ME.id ? " (you)" : ""}</b><small>${ROLE[m.role] || ""}${gs.length ? " · " + esc(gs.join(", ")) : ""}</small></span>${o.length ? moreMenu(o, {}, `Contact ${nameOf(m.user_id)}`) : ""}</li>`; }).join("")}</ul>`);
}
async function chatScreen(pid) {
  const pr = program(pid); if (!pr) return notFound();
  const multi = myPrograms().length > 1, people = DB.program_members.filter(m => m.program_id === pid);
  document.body.classList.add("chatmode"); scrollTo(0, 0);
  view.innerHTML = `<div class="chat">
    <div class="chead">${multi ? `<a class="ib sm cback" href="#/chat" aria-label="All chats">${ico("prev")}</a>` : ""}<div class="ctitle"><h1>${esc(pr.name)}</h1>
      <button type="button" class="cppl" data-act="chatPeople" data-pid="${pid}" aria-label="See who is in this chat"><span class="avs">${people.slice(0, 4).map(m => `<span class="av">${esc(initials(m.user_id))}</span>`).join("")}</span>${people.length} ${people.length === 1 ? "person" : "people"} ›</button></div>
      <button type="button" class="ib sm cfilesb" data-act="chatFiles" aria-label="Photos and files shared here">${ico("clip")}</button><button type="button" class="ib sm csearchb" data-act="chatFind" aria-label="Search messages" aria-expanded="false">${ico("search")}</button></div>
    <div class="cfind" id="cfind" hidden><input type="search" id="cq" placeholder="Search messages" aria-label="Search messages"><span id="cqn"></span><button type="button" class="ib sm" data-act="chatFind" aria-label="Close search">×</button></div>
    ${alertState() === "off" && localStorage.getItem("hub.alerts.ask") !== "no" ? `<div class="alertbar slim">${ico("bell")}<span>Phone alerts for new messages</span><button class="btn sm go" data-act="alertsOn">Turn on</button><button class="ib sm ax" data-act="chatAlertsNo" aria-label="Not now">×</button></div>` : ""}
    <div class="mwrap"><div class="msgs" id="msgs" aria-live="polite"><p class="mute">Loading…</p></div><button class="newpill" id="newpill" hidden>New message ↓</button></div>
    <div class="emokb" id="emokb" hidden role="group" aria-label="Emojis">${EMOJI_KB.map(e => `<button type="button" data-act="emoIns" data-e="${e}" aria-label="${e}">${e}</button>`).join("")}</div>
    <p class="cpend crep" id="crep" hidden></p>
    <p class="cpend" id="cpend" hidden></p>
    <div class="qrow" id="qr" aria-label="Quick replies">${nextFor(pid) ? `<button type="button" class="chip" data-act="chatNext">📅 Next session</button>` : ""}${QUICK.map(([t]) => `<button type="button" class="chip" data-act="chatQuick" data-t="${esc(t)}">${esc(t)}</button>`).join("")}</div>
    <form class="composer" id="cmp"><div class="cbar"><label class="att1" title="Attach a photo, PDF or video"><input type="file" id="cfile" accept="image/*,video/*,application/pdf">${ico("clip")}<span class="sr">Attach</span></label>
      <textarea id="ctext" rows="1" placeholder="Message" aria-label="Message"></textarea>
      <button type="button" class="emo" data-act="emoKb" aria-expanded="false" aria-controls="emokb" aria-label="Emojis">😊</button></div>
      <button class="send idle" id="csend" aria-label="Send">${ico("send")}</button></form></div>`;
  fitChat();
  let msgs = [], rx = [], tray = "", ask = "", pop = "", first = true, q = "", reply = null;
  // where "New messages" goes: what was unread when you opened this chat (a refresh of the same chat keeps it)
  const since = render.last === location.hash && chatScreen.sincePid === pid ? chatScreen.since : lastRead(pid); chatScreen.since = since; chatScreen.sincePid = pid;
  const seen = new Set(), box = $("#msgs"), pill = $("#newpill");
  const nearEnd = () => box.scrollHeight - box.scrollTop - box.clientHeight < 140;
  const toEnd = smooth => { box.scrollTo({ top: box.scrollHeight, behavior: smooth && !matchMedia("(prefers-reduced-motion: reduce)").matches ? "smooth" : "auto" }); pill.hidden = true; };
  const one = m => {
    const mine = m.user_id === ME.id, canDel = mine || isDriver(pid), big = !m.file && emojiOnly(m.body), isNew = !first && !seen.has(m.id);
    const qm = /^> (.+)\n/.exec(m.body || ""), text = qm ? m.body.slice(qm[0].length) : m.body || "";
    const lit = t => { const home = location.href.split("#")[0]; let h = esc(t).replace(/(https?:\/\/[^\s<]+)/g, u => u.startsWith(home + "#/") ? `<a class="inlink" href="${u.slice(home.length)}">${ico("cal")}Open in Huddle</a>` : `<a href="${u}" target="_blank" rel="noopener">${u}</a>`); if (q) { const re = new RegExp("(" + esc(q).replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + ")(?![^<]*>)", "gi"); h = h.replace(re, "<mark>$1</mark>"); } return h; };
    const body = (qm ? `<span class="quote">${lit(qm[1])}</span>` : "") + (text ? `<p>${lit(text)}</p>` : "");
    const confirm = ask === m.id ? `<div class="delask" role="alertdialog" aria-label="Delete this message?"><span>Delete this message for everyone?</span><div><button class="btn sm" data-act="msgDelNo">Cancel</button><button class="btn sm danger" data-act="msgDelYes" data-id="${m.id}">${ico("trash")}Delete</button></div></div>` : "";
    const acts = `<button data-act="msgReply" data-id="${m.id}">${ico("chat")}Reply</button>` + (m.body ? `<button data-act="msgCopy" data-id="${m.id}">${ico("copy")}Copy</button>` : "") + (canDel ? `<button class="del" data-act="msgDelAsk" data-id="${m.id}">${ico("trash")}Delete</button>` : "");
    const tr = tray === m.id ? `<div class="rxtray" role="group" aria-label="React to this message"><div class="rxe">${Object.entries(RX).map(([e, l]) => `<button data-act="react" data-mid="${m.id}" data-e="${e}" aria-label="${l}" title="${l}">${e}</button>`).join("")}</div>${acts ? `<div class="rxa">${acts}</div>` : ""}</div>` : "";
    return `<div class="msg${mine ? " me" : ""}${isNew ? " in" : ""}${tray === m.id ? " lift" : ""}" data-mid="${m.id}">${mine ? "" : `<span class="av">${esc(initials(m.user_id))}</span>`}<div class="mcol">
      <div class="bub${big ? " big" : ""}${ask === m.id ? " asking" : ""}" data-bub="${m.id}">${mine ? "" : `<b>${esc(nameOf(m.user_id))}</b>`}
        ${m.file ? fileView(m.file) : ""}${body}${reactRow(m, rx, pop)}<div class="mfoot"><small>${hm(m.created_at)}</small>${msgMenu(m, canDel, rx)}</div>${confirm}</div>${tr}</div></div>`;
  };
  const draw = (stay) => { const top = box.scrollTop, end = nearEnd();
    let last = "", newAt = q ? "" : (msgs.find(m => m.created_at > since && m.user_id !== ME.id) || {}).id;
    const ql = q.toLowerCase(), shown = q ? msgs.filter(m => (m.body || "").toLowerCase().includes(ql) || nameOf(m.user_id).toLowerCase().includes(ql) || (m.file && (m.file.name || "").toLowerCase().includes(ql))) : msgs;
    if (q) $("#cqn").textContent = `${shown.length} found`;
    box.innerHTML = q && !shown.length ? `<p class="mute cnone">No messages match “${esc(q)}”.</p>` : msgs.length ? shown.map(m => { const day = ds(new Date(m.created_at)); const sep = day !== last ? `<p class="day"><span>${esc(when(day))}</span></p>` : ""; last = day; return sep + (m.id === newAt && m !== msgs[0] ? `<p class="day newline" id="newline"><span>New messages</span></p>` : "") + one(m); }).join("")
      : `<div class="chatempty"><div class="wave" aria-hidden="true">👋</div><h2>Say hello to the team</h2><p>Messages here go to everyone in ${esc(pr.name)}.</p>
        <div class="starters">${STARTERS.map(t => `<button class="chip" data-act="chatStart" data-t="${esc(t)}">${esc(t)}</button>`).join("")}</div></div>`;
    msgs.forEach(m => seen.add(m.id)); pop = "";
    if (stay) { box.scrollTop = top; return; }
    if (q) { box.scrollTop = 0; return; }
    if (first) { first = false; const nl = $("#newline"); if (nl && box.scrollHeight - nl.offsetTop > box.clientHeight) { box.scrollTop = nl.offsetTop - 12; pill.hidden = false; } else toEnd(false); } else if (end || stay === false) toEnd(true); else pill.hidden = false;
    fillFiles(box).then(() => $$("img,video", box).forEach(m => m.addEventListener(m.tagName === "IMG" ? "load" : "loadedmetadata", () => { if (nearEnd()) box.scrollTop = box.scrollHeight; }, { once: true })));
  };
  pill.onclick = () => toEnd(true);
  box.addEventListener("scroll", () => { if (nearEnd()) pill.hidden = true; }, { passive: true });
  try { msgs = (await API.chatList(pid)).filter(m => !PENDING_DEL[m.id]); } catch (e) { box.innerHTML = `<p class="warn">${esc(e.message || "Chat needs a connection.")}</p>`; }
  try { rx = await API.reactList(pid); } catch { rx = []; }
  if (ROUTE[0] !== "chat") return;
  draw(); markRead(pid, msgs.length ? msgs[msgs.length - 1].created_at : "");
  if (chatOff) chatOff();
  chatOff = API.chatSubscribe(pid, m => { if (!msgs.some(x => x.id === m.id)) { msgs.push(m); draw(); } if (!document.hidden) markRead(pid, m.created_at); });
  chatScreen.del = id => { msgs = msgs.filter(m => m.id !== id); ask = ""; draw(true); };
  // reactions: hold (or right-click) a message for the emoji tray, double-tap for ❤️, or use the ⋯ menu; tap a chip to add yours or take it back
  const burst = (mid, e) => { if (matchMedia("(prefers-reduced-motion: reduce)").matches) return; const b = $(`[data-bub="${mid}"]`); if (!b) return; const r = b.getBoundingClientRect();
    const s = document.createElement("span"); s.className = "burst"; s.textContent = e; s.style.left = (r.left + r.width / 2) + "px"; s.style.top = (r.top + r.height / 2) + "px"; document.body.appendChild(s); setTimeout(() => s.remove(), 800); };
  chatScreen.react = async (mid, e, only) => {
    const had = rx.find(r => r.message_id === mid && r.user_id === ME.id && r.emoji === e), before = rx;
    tray = ""; if (had && only) { burst(mid, e); draw(true); return; }
    rx = had ? rx.filter(r => r !== had) : [...rx, { id: "", message_id: mid, user_id: ME.id, emoji: e }]; if (!had) { pop = mid + e; } draw(true); if (!had) burst(mid, e);
    try { await (had ? API.reactRemove(pid, mid, e) : API.reactAdd(pid, mid, e)); } catch (err) { rx = before; draw(true); toast(err.message || "Could not save the reaction"); }
  };
  chatScreen.tray = mid => { tray = tray === mid ? "" : mid; ask = ""; draw(true); const t = $(".rxtray"); if (t) { t.scrollIntoView({ block: "nearest", behavior: "smooth" }); t.querySelector("button").focus({ preventScroll: true }); } };
  // deleting takes two steps: ask inside the message, then delete (with Undo for a few seconds)
  chatScreen.ask = mid => { ask = mid; tray = ""; draw(true); const b = $(".delask [data-act=msgDelNo]"); if (b) { b.focus({ preventScroll: true }); b.closest(".msg").scrollIntoView({ block: "nearest", behavior: "smooth" }); } };
  chatScreen.unask = () => { ask = ""; draw(true); };
  chatScreen.copy = mid => { const m = msgs.find(x => x.id === mid); tray = ""; draw(true); if (m && m.body) (navigator.clipboard ? navigator.clipboard.writeText(m.body.replace(/^> .+\n/, "")) : Promise.reject()).then(() => toast("Copied"), () => toast("Could not copy")); };
  if (reactOff) reactOff();
  reactOff = API.reactSubscribe(pid, async gone => {
    if (gone && !rx.some(r => r.id === gone)) return; // a reaction removed in another programme
    try { rx = await API.reactList(pid); if (ROUTE[0] === "chat") draw(true); } catch {}
  });
  // hold a message, or double-tap it
  let hold = null, sx = 0, sy = 0, lastTap = { id: "", t: 0 };
  const skip = t => t.closest("button,a,select,label,video,input,.rxtray,.delask");
  box.addEventListener("pointerdown", e => { const b = e.target.closest(".bub"); if (!b || skip(e.target)) return; sx = e.clientX; sy = e.clientY;
    clearTimeout(hold); hold = setTimeout(() => { hold = null; if (navigator.vibrate) navigator.vibrate(12); chatScreen.tray(b.dataset.bub); }, 450); });
  box.addEventListener("pointermove", e => { if (hold && Math.hypot(e.clientX - sx, e.clientY - sy) > 10) { clearTimeout(hold); hold = null; } }, { passive: true });
  box.addEventListener("pointerup", e => { const b = e.target.closest(".bub"); const wasHold = !hold; clearTimeout(hold); hold = null; if (!b || skip(e.target) || wasHold) return;
    const now = Date.now(); if (lastTap.id === b.dataset.bub && now - lastTap.t < 320) { lastTap = { id: "", t: 0 }; chatScreen.react(b.dataset.bub, "❤️", true); } else lastTap = { id: b.dataset.bub, t: now }; });
  box.addEventListener("pointercancel", () => { clearTimeout(hold); hold = null; });
  box.addEventListener("contextmenu", e => { const b = e.target.closest(".bub"); if (!b || skip(e.target)) return; e.preventDefault(); clearTimeout(hold); hold = null; if (tray !== b.dataset.bub) chatScreen.tray(b.dataset.bub); });
  view.addEventListener("pointerdown", e => { if (tray && !e.target.closest(".rxtray,.lift .bub")) { tray = ""; draw(true); } });
  view.addEventListener("keydown", e => { if (e.key === "Escape") { if (tray || ask) { tray = ""; ask = ""; draw(true); } const k = $("#emokb"); if (k && !k.hidden) chatScreen.emo(false); } });
  // writing: the box grows with the text, the send button lights up, and an emoji tray inserts at the cursor
  const fileIn = $("#cfile"), ta = $("#ctext"), send = $("#csend"), pend = $("#cpend"), kb = $("#emokb");
  const ready = () => { send.classList.toggle("idle", !ta.value.trim() && !fileIn.files.length); ta.style.height = "auto"; ta.style.height = Math.min(140, ta.scrollHeight) + "px"; };
  ta.addEventListener("input", ready);
  chatScreen.emo = open => { kb.hidden = !open; $("[data-act=emoKb]").setAttribute("aria-expanded", open); fitChat(); if (open && nearEnd()) toEnd(false); };
  chatScreen.ins = e => { const a = ta.selectionStart ?? ta.value.length, z = ta.selectionEnd ?? a; ta.value = ta.value.slice(0, a) + e + ta.value.slice(z); const c = a + e.length; ta.setSelectionRange(c, c); ready(); };
  chatScreen.start = t => { ta.value = t; ready(); ta.focus(); ta.setSelectionRange(t.length, t.length); };
  // search: type to filter, matches highlighted; close to go back to the whole chat
  const cq = $("#cq"), cf = $("#cfind");
  cq.addEventListener("input", () => { q = cq.value.trim(); if (!q) $("#cqn").textContent = ""; draw(q ? true : false); });
  chatScreen.find = () => { const open = cf.hidden; cf.hidden = !open; $(".csearchb").setAttribute("aria-expanded", open); fitChat(); if (open) cq.focus(); else { cq.value = ""; q = ""; $("#cqn").textContent = ""; draw(false); } };
  // reply: quote the message above your answer
  const rb = $("#crep");
  chatScreen.reply = mid => { const m = msgs.find(x => x.id === mid); tray = ""; draw(true); if (!m) return;
    const snip = (m.body ? m.body.replace(/^> .+\n/, "") : m.file ? "📎 " + (m.file.name || "file") : "").replace(/\s+/g, " ").slice(0, 70);
    reply = `${nameOf(m.user_id).split(" ")[0]}: ${snip}${snip.length >= 70 ? "…" : ""}`;
    rb.hidden = false; rb.innerHTML = `${ico("chat")}<span>Replying to <b>${esc(reply)}</b></span><button type="button" class="ib sm" id="cunrep" aria-label="Cancel reply">×</button>`;
    $("#cunrep").onclick = () => { reply = null; rb.hidden = true; fitChat(); }; fitChat(); ta.focus(); };
  // quick replies sit above the box while it is empty; tap one to put it in the box
  const qr = $("#qr"), syncQr = () => { qr.hidden = !!ta.value.trim(); fitChat(); };
  ta.addEventListener("input", syncQr);
  chatScreen.quick = t => { chatScreen.start(t); syncQr(); };
  // a message you started but didn't send waits in the box for next time
  const dk = "hub.cdraft." + ME.id + "." + pid, was = localStorage.getItem(dk);
  if (was && !ta.value) { ta.value = was; ready(); syncQr(); }
  ta.addEventListener("input", () => { try { ta.value.trim() ? localStorage.setItem(dk, ta.value) : localStorage.removeItem(dk); } catch {} });
  // every photo, video and PDF shared here, newest first, each one tap from its place in the chat
  chatScreen.files = () => { const fs = msgs.filter(m => m.file).reverse();
    modal(`${dhead("Photos and files", fs.length ? `${fs.length} shared in ${esc(pr.name)}` : "")}${fs.length ? `<div class="cfiles">${fs.map(m => `<div class="cfile"><div class="fbox">${fileView(m.file)}</div>
      <p class="small"><b>${esc(nameOf(m.user_id).split(" ")[0])}</b> · ${esc(when(ds(new Date(m.created_at))))}</p><button class="lnk small" data-act="chatGo" data-id="${m.id}">Show in chat</button></div>`).join("")}</div>`
      : `<p class="mute">Nothing shared yet. Tap ${ico("clip")} next to the message box to send a photo, video or PDF.</p>`}`, fillFiles); };
  chatScreen.go = id => { closeModal(); if (q) chatScreen.find(); const el = box.querySelector(`[data-mid="${id}"]`); if (!el) return;
    el.scrollIntoView({ block: "center", behavior: "smooth" }); el.classList.add("flash"); setTimeout(() => el.classList.remove("flash"), 1600); };
  const showFile = () => { const f = fileIn.files[0]; pend.hidden = !f; pend.innerHTML = f ? `${ico("clip")}<span>${esc(f.name)} · ${esc(sizeOf(f.size))}</span><button type="button" class="ib sm" id="cunpick" aria-label="Remove attachment">×</button>` : ""; if (f) $("#cunpick").onclick = () => { fileIn.value = ""; showFile(); }; ready(); fitChat(); };
  fileIn.onchange = showFile;
  ta.onkeydown = e => { if (e.key === "Enter" && !e.shiftKey && !matchMedia("(pointer:coarse)").matches) { e.preventDefault(); $("#cmp").requestSubmit(); } };
  $("#cmp").onsubmit = async e => {
    e.preventDefault();
    const body = ta.value.trim(); if (!body && !fileIn.files.length) { ta.focus(); return; }
    send.disabled = true; send.classList.add("going");
    try {
      let file = null;
      if (fileIn.files.length) { const up = await uploadFiles(fileIn, `programs/${pid}/chat`, RX_MEDIA); if (!up.length) throw new Error(""); file = up[0]; }
      const m = await API.chatSend({ program_id: pid, body: reply ? `> ${reply.replace(/\n/g, " ")}\n${body}` : body, file });
      reply = null; rb.hidden = true;
      if (!msgs.some(x => x.id === m.id)) msgs.push(m);
      ta.value = ""; try { localStorage.removeItem(dk); } catch {} fileIn.value = ""; showFile(); chatScreen.emo(false); syncQr(); draw(false);
    } catch (err) { if (err.message) toast(err.message); }
    send.disabled = false; send.classList.remove("going"); ready();
  };
  if (!fitChat.on) { fitChat.on = true; addEventListener("resize", fitChat); if (window.visualViewport) visualViewport.addEventListener("resize", () => { fitChat(); const b = $("#msgs"); if (b && document.activeElement && document.activeElement.id === "ctext") b.scrollTop = b.scrollHeight; }); }
}

// ---------- unread chat and phone alerts ----------
// what this person last read in each programme's chat stays on this phone
const readKey = () => "hub.read." + ME.id;
const readMap = () => { try { return JSON.parse(localStorage.getItem(readKey())) || {}; } catch { return {}; } };
// first time on a phone: messages from the last three days count as new
const lastRead = pid => readMap()[pid] || new Date(Date.now() - 3 * 864e5).toISOString();
let UNREAD = {}, inboxOff = null;
function markRead(pid, at) {
  const m = readMap(); m[pid] = [new Date().toISOString(), at || "", m[pid] || ""].sort().pop();
  localStorage.setItem(readKey(), JSON.stringify(m)); UNREAD[pid] = 0; drawBadges();
}
const unreadTotal = () => Object.values(UNREAD).reduce((a, b) => a + (b || 0), 0);
async function checkUnread() {
  if (!ME || !DB) return;
  const progs = myPrograms(); if (!progs.length) { UNREAD = {}; return drawBadges(); }
  const since = progs.map(p => lastRead(p.id)).sort()[0];
  let list; try { list = await API.chatRecent(progs.map(p => p.id), since); } catch { return; }
  const next = {}; progs.forEach(p => { next[p.id] = list.filter(m => m.program_id === p.id && m.user_id !== ME.id && m.created_at > lastRead(p.id)).length; });
  // the chat open on screen is being read right now
  if (ROUTE[0] === "chat" && ROUTE[1] && !document.hidden) next[ROUTE[1]] = 0;
  UNREAD = next; drawBadges();
}
function badgeOn(a, n, label, dot) {
  if (!a) return;
  let b = $(".tbadge", a);
  if (!n) { if (b) b.remove(); a.removeAttribute("aria-label"); return; }
  if (!b) { b = document.createElement("span"); a.append(b); }
  b.className = "tbadge" + (dot ? " dot" : ""); b.textContent = dot ? "" : n > 99 ? "99+" : n; b.setAttribute("aria-hidden", "true");
  a.setAttribute("aria-label", label);
}
function drawBadges() {
  if (!ME || !DB) return;
  const n = unreadTotal(), care = careList().length;
  badgeOn($('#tabs a[data-tab="chat"]'), n, `Chat, ${n} unread`);
  badgeOn($('#tabs a[data-tab="home"]'), care, `Home, ${care} ${care === 1 ? "player needs" : "players need"} a check-in`, true);
  $$("[data-unread]").forEach(el => { const k = UNREAD[el.dataset.unread] || 0; el.hidden = !k; el.textContent = k > 99 ? "99+" : k; });
  // the number on the app icon, where the phone supports it
  try { if (navigator.setAppBadge) (n ? navigator.setAppBadge(n) : navigator.clearAppBadge()).catch(() => {}); } catch {}
}
function startInbox() {
  if (inboxOff) inboxOff();
  inboxOff = API.inboxSubscribe(ev => {
    if (ev.chat) onMessage(ev.chat);
    if (ev.mark) onMarkIn(ev.mark);
  });
}
function onMessage(m) {
  if (!ME || m.user_id === ME.id) return;
  if (ROUTE[0] === "chat" && ROUTE[1] === m.program_id && !document.hidden) return; // the open chat shows it
  UNREAD[m.program_id] = (UNREAD[m.program_id] || 0) + 1; drawBadges();
  const pr = program(m.program_id), who = nameOf(m.user_id).split(" ")[0], text = m.body ? m.body.replace(/\s+/g, " ").slice(0, 140) : "sent a file";
  if (document.hidden) localAlert(pr ? pr.name : "Khelum Huddle", `${who}: ${text}`, `#/chat/${m.program_id}`, "chat-" + m.id);
  else toast(`${who} in ${pr ? pr.name : "chat"}: ${text}`, 4500);
}
// a star or moon another coach just gave: keep the copy fresh and say when a player now needs a follow-up
function onMarkIn(m) {
  if (!ME || m.author_id === ME.id || (DB.player_marks || []).some(x => x.id === m.id) || !canEdit(m.group_id)) return;
  const before = careOf(m.player_id).need;
  API.mirror("player_marks", m); DB = API.cached();
  const after = careOf(m.player_id).need, g = group(m.group_id) || {};
  drawBadges();
  if (after && after !== before) {
    const c = CARE[after];
    // the lock screen names the grid, never the child
    if (document.hidden) localAlert(c.title, `A player in ${g.name || "your grid"} ${c.why}.`, `#/pl/${m.player_id}`, "care-" + m.player_id);
    else toast(`${c.title}: ${(DB.players.find(p => p.id === m.player_id) || {}).full_name || "a player"}`, 6000);
  }
  if (["home", "pl", "s", "g"].includes(ROUTE[0]) && !$("#dlg").open && !document.activeElement.matches("textarea,input")) render();
}
async function localAlert(title, body, url, tag) {
  if (!("Notification" in window) || Notification.permission !== "granted" || localStorage.getItem("hub.alerts") === "off") return;
  try {
    const reg = navigator.serviceWorker && await navigator.serviceWorker.getRegistration();
    const o = { body, tag, data: { url }, icon: "icons/icon-192.png", badge: "icons/icon-192.png" };
    if (reg) await reg.showNotification(title, o); else { const n = new Notification(title, o); n.onclick = () => { focus(); location.hash = url; n.close(); }; }
  } catch {}
}
if (navigator.serviceWorker) navigator.serviceWorker.addEventListener("message", e => { if (e.data && e.data.go) location.hash = e.data.go; });

// the public alert key: from js/config.js if set there, otherwise the notify function hands it out (and it is remembered here)
const VAPID = () => (window.HUB_CONFIG || {}).VAPID_PUBLIC_KEY || localStorage.getItem("hub.vapid") || "";
async function loadVapid() {
  const cfg = window.HUB_CONFIG || {}; if (API.mode !== "live" || cfg.VAPID_PUBLIC_KEY || !cfg.SUPABASE_URL) return;
  try {
    const r = await fetch(`${cfg.SUPABASE_URL.replace(/\/$/, "")}/functions/v1/notify`, { headers: { apikey: cfg.SUPABASE_ANON_KEY || "" } });
    const k = r.ok ? ((await r.json()).publicKey || "") : "";
    if (!/^[A-Za-z0-9_-]{80,100}$/.test(k)) return; // not set up yet, or not a key: alerts stay "open app only"
    if (k !== localStorage.getItem("hub.vapid")) { localStorage.setItem("hub.vapid", k); pushSync(); if (ROUTE[0] === "me") render(); }
  } catch { /* offline: try again next time */ }
}
// "Look online too" in the helper: off until web search is turned on for the Anthropic organisation (version 2)
const WEB_ON = () => (window.HUB_CONFIG || {}).WEB_SEARCH === true;
const b64key = s => { const p = (s + "=".repeat((4 - s.length % 4) % 4)).replace(/-/g, "+").replace(/_/g, "/"); return Uint8Array.from(atob(p), c => c.charCodeAt(0)); };
const isIOS = () => /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
const standalone = () => matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
// "on", "off", "blocked", or "nosupport" (for example an iPhone browser tab: iOS alerts need the Home Screen app)
const alertState = () => !("Notification" in window) ? "nosupport" : Notification.permission === "denied" ? "blocked" : Notification.permission === "granted" && localStorage.getItem("hub.alerts") !== "off" ? "on" : "off";
async function pushReg() {
  if (API.mode !== "live" || !VAPID() || !("PushManager" in window) || !navigator.serviceWorker) return null;
  const reg = await navigator.serviceWorker.getRegistration(); return reg && reg.pushManager ? reg : null;
}
// keep this phone's push subscription saved; quiet, so it can run at every start
async function pushSync() {
  if (alertState() !== "on") return;
  try { const reg = await pushReg(); if (!reg) return; let sub = await reg.pushManager.getSubscription();
    // a subscription made with an old key stops working when the keys change: renew it
    const want = b64key(VAPID()), have = sub && sub.options && sub.options.applicationServerKey;
    if (sub && have && (have.byteLength !== want.length || !new Uint8Array(have).every((x, i) => x === want[i]))) { await API.pushDrop(sub.endpoint).catch(() => {}); await sub.unsubscribe(); sub = null; }
    if (!sub) sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64key(VAPID()) }); await API.pushSave(sub.toJSON()); } catch (e) { console.warn("push", e); }
}
async function pushOff() {
  try { const reg = await pushReg(); const sub = reg && await reg.pushManager.getSubscription(); if (sub) { await API.pushDrop(sub.endpoint); await sub.unsubscribe(); } } catch {}
}

// ---------- stars and moons ----------
// a star: a good day, for skill and for how they behaved. A moon: not their best day. Only coaches and drivers see moons.
const STAR_TAGS = { skill: "Skill", effort: "Effort", leadership: "Leadership", communication: "Communication", teamwork: "Teamwork", kindness: "Kindness" };
const MOON_TAGS = { tired: "Low energy", upset: "Upset or sad", alone: "Left out", behaviour: "Behaviour", hurt: "Hurt or unwell", unsure: "Not sure why" };
const CARE = {
  checkin: { title: "Time for a check-in", short: "Check in one-on-one", icon: "hello", n: 3, why: "has had 3 tough days", done: "I checked in",
    tips: ["Pick a calm moment before or after the session, where other adults can still see you both.", "Start with something good: “I liked how you … today.”", "Ask, then listen: “How is football feeling for you at the moment?” “Is anything making it harder?”", "Agree one small thing together: a job in the next game, a friend to pair with, a goal for next time.", "Write a short note afterwards so the next coach knows."] },
  parents: { title: "Time to talk to parents", short: "Talk to the parents", icon: "users", n: 5, why: "has had 5 tough days", done: "I talked to the parents",
    tips: ["Ask for a short chat at pick-up or by phone; bring the driver or another coach if you can.", "Share what you saw, not labels: “For a few sessions he has seemed tired and quiet.”", "Ask what they notice at home or school, and listen more than you talk.", "Agree one thing each side will try, and when you will talk again.", "Write a short note afterwards. It stays private to coaches."] },
};
const marksOf = pid => (DB.player_marks || []).filter(m => m.player_id === pid).sort((a, b) => a.created_at.localeCompare(b.created_at));
// 3 moons since the last follow-up of any kind: check in one-on-one. 5 since the last talk with parents: talk to the parents.
function careOf(pid) {
  const ms = marksOf(pid); let sinceAny = 0, moons = 0, last = null;
  ms.forEach(m => { if (m.kind === "moon") { sinceAny++; moons++; } else if (m.kind === "checkin") { sinceAny = 0; last = m; } else if (m.kind === "parents") { sinceAny = 0; moons = 0; last = m; } });
  return { moons, sinceAny, last, need: moons >= 5 ? "parents" : sinceAny >= 3 ? "checkin" : null, stars: ms.filter(m => m.kind === "star"), all: ms };
}
// players in grids I look after who need a follow-up now
const careList = () => (DB.players || []).filter(p => canEdit(p.group_id) && liveGroup(p.group_id)).map(p => ({ p, c: careOf(p.id) })).filter(x => x.c.need).sort((a, b) => (a.c.need === "parents" ? 0 : 1) - (b.c.need === "parents" ? 0 : 1));
const markOn = (pid, sid, kind) => (DB.player_marks || []).find(m => m.player_id === pid && m.session_id === sid && m.kind === kind);
const moonDots = n => `<span class="moons" title="${n} of 5">${[1, 2, 3, 4, 5].map(i => `<i class="${i <= n ? "on" : ""} ${i === 3 || i === 5 ? "step" : ""}"></i>`).join("")}</span>`;
const starTally = stars => { const t = {}; stars.forEach(s => (s.tags.length ? s.tags : ["star"]).forEach(k => t[k] = (t[k] || 0) + 1)); return t; };
function careBanner(p, c) {
  const k = CARE[c.need];
  return `<div class="care ${c.need}"><p><b>${ico(k.icon)}${esc(k.short)}</b>. ${esc(p.full_name.split(" ")[0])} ${esc(k.why)} since ${c.last ? "the last follow-up" : "you started noting them"}.</p>
    <details><summary>How to do it well</summary><ul>${k.tips.map(t => `<li>${esc(t)}</li>`).join("")}</ul><p class="small">If you think a child may be at risk, do not wait for moons: tell your safeguarding lead today. <a href="#/guide/safe">Keeping children safe</a></p></details>
    <div class="acts0"><button class="btn sm go" data-act="careDone" data-pid="${p.id}" data-k="${c.need}">${ico("check")}${esc(k.done)}</button>${c.need === "parents" ? "" : `<button class="btn sm" data-act="careDone" data-pid="${p.id}" data-k="parents">I talked to the parents</button>`}</div></div>`;
}
function marksPanel(p, ed) {
  const c = careOf(p.id), tally = starTally(c.stars), first = esc(p.full_name.split(" ")[0]);
  const row = m => {
    const k = m.kind, tags = (m.tags || []).map(t => (k === "star" ? STAR_TAGS : MOON_TAGS)[t] || t);
    const label = k === "star" ? "Star" : k === "moon" ? "Moon" : k === "checkin" ? "Checked in" : "Talked to parents";
    return `<li class="mk-${k}"><span class="mki">${ico(k === "star" ? "star" : k === "moon" ? "moon" : k === "checkin" ? "hello" : "users")}</span><div class="grow"><small>${esc(nice(m.date))} · ${esc(nameOf(m.author_id))}</small><p><b>${label}</b>${tags.length ? ` · ${esc(tags.join(", "))}` : ""}</p>${m.note ? `<p>${esc(m.note)}</p>` : ""}</div>${ed ? `<button class="lnk" data-act="delMark" data-id="${m.id}">Delete</button>` : ""}</li>`;
  };
  return `<section class="panel" id="marks">${hd("star", "Stars and moons", "var(--amber)")}
    ${c.need ? careBanner(p, c) : ""}
    <div class="mkline"><span class="mkstat star">${ico("star")}<b>${c.stars.length}</b> star${c.stars.length === 1 ? "" : "s"}</span><span class="mkstat moon">${ico("moon")}${moonDots(c.moons)}<small>${c.moons} moon${c.moons === 1 ? "" : "s"}${c.last ? " since the last talk with parents" : ""}</small></span></div>
    ${Object.keys(tally).length ? `<p class="tally">${Object.entries(tally).sort((a, b) => b[1] - a[1]).map(([t, n]) => `<span class="tag">${esc(STAR_TAGS[t] || "Star")} ×${n}</span>`).join("")}</p>` : ""}
    <p class="mkrule">${ico("moon")}3 → check in with ${first} · ${ico("moon")}5 → talk to parents</p>
    ${c.all.length ? `<ul class="mklist">${c.all.slice().reverse().slice(0, 30).map(row).join("")}</ul>` : ""}</section>`;
}
function careSection() {
  const list = careList(); if (!list.length) return "";
  return `<div id="h-care">${hd("heart", "Check on", "var(--berry)", "h2", "sh")}</div>${list.map(({ p, c }) => `<a class="srow carerow ${c.need}" href="#/pl/${p.id}"><span class="mkb">${ico("moon")}</span><span class="what"><b>${esc(p.full_name)}</b><small>${esc((group(p.group_id) || {}).name || "")} · ${c.need === "parents" ? c.moons : c.sinceAny} moons · ${esc(CARE[c.need].short)}</small></span><span class="chev">›</span></a>`).join("")}`;
}
// today's stars for the huddle: never moons
const starsToday = sid => (DB.player_marks || []).filter(m => m.session_id === sid && m.kind === "star").map(m => ({ m, p: DB.players.find(x => x.id === m.player_id) })).filter(x => x.p);
function markDialog(kind, s, pl) {
  const old = markOn(pl.id, s.id, kind), first = pl.full_name.split(" ")[0], star = kind === "star";
  const c = careOf(pl.id), n = c.moons + (old ? 0 : 1);
  modal(`<form id="mkf">${dhead(`${star ? "Star" : "Moon"} for ${first}`, star ? "What did they do well today? Pick any." : "Not their best day. Only coaches and drivers see moons.")}
    ${chips("mkTags", star ? STAR_TAGS : MOON_TAGS, null, true, null, `aria-label="${star ? "Why a star" : "What you noticed"}"`)}
    <label class="l" for="mkn">${star ? "What did you see? (optional)" : "What happened? (optional)"}</label><textarea id="mkn" rows="2" placeholder="${star ? "Helped a new player find space" : "Quiet all session, sat out twice"}">${esc(old ? old.note : "")}</textarea>
    ${star ? "" : `<p class="small mute">${moonDots(Math.min(5, n))} ${old ? `${c.moons} moons` : `This makes ${n} moon${n === 1 ? "" : "s"}`}${c.last ? " since the last talk with parents" : ""}. 3 moons: a one-on-one check-in. 5 moons: talk to the parents.</p>`}
    <div class="acts"><button class="btn go">${ico(star ? "star" : "moon")}${old ? "Save" : star ? "Give star" : "Add moon"}</button>${old ? `<button type="button" class="btn danger" data-act="delMark" data-id="${old.id}">Remove</button>` : ""}</div></form>`, d => {
    if (old) (old.tags || []).forEach(t => { const b = $(`.chip[data-v="${t}"]`, d); if (b) b.setAttribute("aria-pressed", "true"); });
    $("#mkf", d).onsubmit = async e => {
      e.preventDefault();
      const row = { tags: chipVal(d, "mkTags"), note: $("#mkn", d).value.trim() };
      const before = careOf(pl.id).need;
      if (old) await save("player_marks", old.id, row);
      else await add("player_marks", { player_id: pl.id, group_id: pl.group_id, session_id: s.id, date: s.date, kind, author_id: ME.id, ...row });
      closeModal(); render();
      const after = careOf(pl.id).need;
      if (!star && after && after !== before) careDialog(pl, after);
      else toast(star ? `Star for ${first}${row.tags.length ? `: ${row.tags.map(t => STAR_TAGS[t]).join(", ")}` : ""}` : `Moon noted for ${first}`);
    };
  });
}
function careDialog(pl, need) {
  const k = CARE[need], first = pl.full_name.split(" ")[0];
  modal(`${dhead(k.title, `${esc(first)} ${esc(k.why)}.`)}<ul class="fxhow">${k.tips.map(t => `<li>${esc(t)}</li>`).join("")}</ul>
    <p class="small">If you think a child may be at risk, do not wait: tell your safeguarding lead today.</p>
    <div class="acts"><a class="btn go" href="#/pl/${pl.id}" data-act="close">${ico("user")}Open ${esc(first)}'s page</a><button class="btn" data-act="close">Later</button></div>`);
}
const PA4 = {
  markKid(el) { const s = DB.sessions.find(x => x.id === el.dataset.sid), pl = DB.players.find(x => x.id === el.dataset.pid); if (s && pl) markDialog(el.dataset.k, s, pl); },
  async delMark(el) { const m = (DB.player_marks || []).find(x => x.id === el.dataset.id); if (!m) return; await del("player_marks", m.id); closeModal(); render(); undoToast(`${cap(m.kind === "checkin" ? "check-in" : m.kind === "parents" ? "parent talk" : m.kind)} removed`, async () => { await add("player_marks", m); render(); }); },
  careDone(el) {
    const pl = DB.players.find(x => x.id === el.dataset.pid), kind = el.dataset.k, k = CARE[kind];
    modal(`<form id="cdf">${dhead(k.done, esc(pl.full_name))}<label class="l" for="cdn">${kind === "parents" ? "What did you agree?" : "What did you talk about? What will you try?"}</label>
      <textarea id="cdn" rows="3" placeholder="${kind === "parents" ? "Tired from exams; mum will check sleep; talk again in two weeks" : "Misses his friend who moved grid; pair him with Bibek"}"></textarea>
      <label class="l" for="cdd">Date</label><input type="date" id="cdd" value="${today()}" required>
      <p class="small mute">${kind === "parents" ? "This starts the moon count again." : "The next check-in comes after 3 more moons."} Only coaches and drivers see this.</p>
      <div class="acts"><button class="btn go">${ico("check")}Save</button></div></form>`, d => $("#cdf", d).onsubmit = async e => {
      e.preventDefault();
      await add("player_marks", { player_id: pl.id, group_id: pl.group_id, date: $("#cdd", d).value, kind, tags: [], note: $("#cdn", d).value.trim(), author_id: ME.id });
      closeModal(); render(); toast("Saved. Thank you for checking in.");
    });
  },
  async alertsOn() {
    if (alertState() === "nosupport") return render();
    let r = Notification.permission; if (r !== "granted") r = await Notification.requestPermission();
    if (r !== "granted") { render(); return toast("Notifications are blocked. Allow them in your phone's settings.", 6000); }
    localStorage.setItem("hub.alerts", "on"); await pushSync(); render(); toast("Alerts on");
  },
  async alertsOff() { localStorage.setItem("hub.alerts", "off"); await pushOff(); render(); toast("Alerts off"); },
  async alertsTest() { await localAlert("Khelum Huddle", "Alerts work on this phone.", "#/me", "test"); toast("Test sent. Check your notifications."); },
  chatAlertsNo() { localStorage.setItem("hub.alerts.ask", "no"); const b = $(".alertbar"); if (b) b.remove(); },
};

// ---------- me ----------
// half-made plans kept on this phone, so none is forgotten
function meDrafts() {
  const ds0 = Object.keys(localStorage).filter(k => k.startsWith("hub.draft.")).map(k => DB.sessions.find(s => s.id === k.slice(10))).filter(s => s && canEdit(s.group_id) && s.status !== "cancelled").sort((a, b) => a.date.localeCompare(b.date));
  return ds0.length ? `<section class="medrafts"><h2>${ico("edit")}Unsaved plan${ds0.length === 1 ? "" : "s"}</h2><ul>${ds0.map(s => `<li><span>${esc((group(s.group_id) || {}).name || "")} · ${esc(when(s.date))}</span><a class="btn sm go" href="#/plan/${s.id}/${esc((savedDraft(s.id) || {}).step || "review")}">Continue</a></li>`).join("")}</ul></section>` : "";
}
function meScreen() {
  const p = myProfile(), r = myRole(), progs = myPrograms(), st = alertState();
  const name = p.full_name || "Me", look = localStorage.getItem("hub.theme") || "evening";
  const LOOK = { evening: "Dark after 6 pm", auto: "Like my phone", light: "Light", dark: "Dark" };
  const alertCtl = st === "off" ? `<button class="btn sm go" data-act="alertsOn">Turn on</button>`
    : st === "on" ? `<select data-alerts aria-label="Alerts"><option value="" selected>On</option><option value="test">Send a test</option><option value="off">Turn off</option></select>`
    : `<em class="setval">${st === "blocked" ? "Blocked" : "Not available"}</em>`;
  const alertNote = { on: API.mode === "live" && !VAPID() ? "Alerts arrive while the app is open or in the background. Your admin can turn on alerts for a closed app (supabase/SETUP.md, step 8)." : "",
    off: "A ping for new chat messages and when a player needs a check-in.",
    blocked: "Notifications are blocked for this app. Allow them in your phone's settings for this site, then come back.",
    nosupport: isIOS() && !standalone() ? "On iPhone, first add Khelum Huddle to your Home Screen (Share → Add to Home Screen), open it from there, then turn alerts on." : "This browser cannot show notifications." }[st];
  const row = (act, icon, c, label, val = "") => `<button class="fxrow setbtn" data-act="${act}"><span><i class="sic" style="--c:${c}">${ico(icon)}</i>${label}</span>${val ? `<em class="setval">${val}</em>` : ""}<b class="chev">›</b></button>`;
  view.innerHTML = `<section class="mecard" style="--c:${ROLE_LOOK[r][1]}">
      <span class="meav">${esc(initials(ME.id))}</span>
      <div class="grow"><h1>${esc(name)}</h1><p class="mute">${esc(p.email || ME.email)}</p>${p.phone ? `<p class="mute">${esc(p.phone)}</p>` : ""}
        <p class="merole">${roleBadge(r, "sm")}${r !== "admin" && progs.length === 1 ? `<a href="#/p/${progs[0].id}">${esc(progs[0].name)}</a>` : ""}</p></div>
      <button class="ib sm meedit" data-act="meEdit" aria-label="Edit name and phone">${ico("edit")}</button>
      <p class="meinfo">${r === "none" ? "Ask your driver or admin to add your email." : esc(ROLE_INFO[r])}</p>
      ${r !== "admin" && progs.length > 1 ? `<ul class="meprogs">${progs.map(pr => `<li>${roleBadge(roleIn(pr.id), "sm")}<a href="#/p/${pr.id}">${esc(pr.name)}</a></li>`).join("")}</ul>` : ""}</section>
    ${meStats(r)}${meDrafts()}
    <nav class="meshort" aria-label="Shortcuts">
      <a href="#/cal"><i class="sic" style="--c:var(--sky)">${ico("cal")}</i>${r === "coach" || r === "none" ? "My calendar" : "Calendar"}</a>
      <button data-act="meSaved"><i class="sic" style="--c:var(--amber)">${ico("star")}</i>Saved drills${savedIds().filter(id => act(id)).length ? `<small>${savedIds().filter(id => act(id)).length}</small>` : ""}</button>
      <a href="#/groups"><i class="sic" style="--c:var(--pitch)">${ico("users")}</i>${r === "coach" ? "My grids" : "Grids"}</a>
      <a href="#/chat"><i class="sic" style="--c:var(--berry)">${ico("chat")}</i>Chat${unreadTotal() ? `<small class="un">${unreadTotal()}</small>` : ""}</a></nav>
    <h2 class="sh3 seth">Settings</h2>
    <div class="fxsel setlist">
      <label class="fxrow"><span><i class="sic" style="--c:var(--sky)">${ico("moon")}</i>Look</span><select data-look aria-label="Look">${opts(LOOK, look)}</select></label>
      <label class="fxrow"><span><i class="sic" style="--c:var(--pitch)">${ico("edit")}</i>Text size</span><select data-size aria-label="Text size">${opts({ "": "Normal", l: "Large", xl: "Extra large" }, localStorage.getItem("hub.size") || "")}</select></label>
      <div class="fxrow" id="alerts"><span><i class="sic" style="--c:var(--berry)">${ico("bell")}</i>Alerts</span>${alertCtl}</div>
      ${API.mode === "live" ? row("mePw", "lock", "var(--amber)", "Password", "Sign in without email") : ""}
    </div>${alertNote ? `<p class="setnote">${esc(alertNote)}</p>` : ""}
    <h2 class="sh3 seth">More</h2>
    <div class="fxsel setlist">
      ${row("meShare", "share", "var(--sky)", "Share Khelum Huddle", "QR and link")}
      ${row("meGuide", "bulb", "var(--pitch)", "Session guide")}
      ${row("meUpdate", "refresh", "var(--grape)", "Check for update", `<span id="appver">…</span>`)}
      ${API.mode === "demo" ? row("resetDemo", "refresh", "var(--danger)", "Reset demo data", "This device") : ""}
    </div>
    <button class="btn meout" data-act="signOut">${ico("out")}${API.mode === "demo" ? "Switch person" : "Sign out"}</button>
    ${API.mode === "demo" ? `<p class="setnote center">Demo mode: everything is saved on this device only.</p>` : ""}
    <footer class="foot">${partners()}<p>Khelum Huddle</p></footer>`;
  appVersion().then(v => { const el = $("#appver"); if (el) el.textContent = v ? "Version " + v : "This phone"; });
}
// which version this phone runs: the number in sw.js (v55 and so on)
async function appVersion() { try { const t = await (await fetch("sw.js", { cache: "no-store" })).text(); const m = /khelum-huddle-v(\d+)/.exec(t); return m ? m[1] : ""; } catch { return ""; } }
// this month in three numbers: your own sessions as a coach, your programmes as a driver or admin
function meStats(r) {
  if (r === "none") return "";
  const t = today(), from = t.slice(0, 8) + "01", wk = addDays(t, 7);
  const mine = r === "coach" ? s => iCoach(s.group_id) : s => { const g = group(s.group_id); return g && isDriver(g.program_id); };
  const ss = DB.sessions.filter(s => liveGroup(s.group_id) && mine(s) && s.status !== "cancelled");
  const due = ss.filter(s => s.date >= from && s.date <= t), done = due.filter(s => s.status === "done");
  const roll = done.reduce((a, s) => a + playersOf(s.group_id).length, 0), here = done.reduce((a, s) => a + present(s), 0);
  const up = ss.filter(s => s.date >= t && s.date <= wk), ready = up.filter(hasPlan);
  return `<section class="mestats" aria-label="This month"><h2 class="sh3 seth">${MONTHS[pd(t).getMonth()]} so far${r === "coach" ? "" : " · your programmes"}</h2><div class="kpis">
    <a class="kpi" href="#/cal/${r === "coach" ? "me" : ""}"><b>${done.length}<small>/${due.length}</small></b><span>sessions done</span></a>
    <a class="kpi" href="#/groups"><b>${roll ? Math.round(100 * here / roll) + "%" : "–"}</b><span>attendance</span></a>
    <a class="kpi" href="#/cal/${r === "coach" ? "me/week" : ""}"><b>${ready.length}<small>/${up.length}</small></b><span>plans ready, next 7 days</span></a></div></section>`;
}
// the Me screen's sheets
const PA_ME = {
  async reusePlan(el) { const s = DB.sessions.find(x => x.id === el.dataset.sid), f = DB.sessions.find(x => x.id === el.dataset.from); if (!s || !f || !f.plan) return;
    await save("sessions", s.id, { plan: JSON.parse(JSON.stringify(f.plan)), ...(s.status === "unplanned" ? { status: "planned" } : {}) }); render();
    undoToast("Plan copied. Edit it to fit today.", async () => { await save("sessions", s.id, { plan: s.plan || null, status: s.status }); render(); }); },
  async progShare(el) { const t = el.dataset.t;
    try { if (navigator.share) { await navigator.share({ text: t }); return; } await navigator.clipboard.writeText(t); toast("Update copied. Paste it into WhatsApp or the chat."); } catch (e) { if (e && e.name !== "AbortError") toast("Could not share. Try again."); } },
  // a friendly reminder, written into the programme chat's box for you to check and send
  progNudge(el) { const s = DB.sessions.find(x => x.id === el.dataset.sid); if (!s) return; const g = group(s.group_id) || {};
    const who = coachesOf(g.id).map(u => nameOf(u).split(" ")[0]).join(" and ");
    const t = `Hi ${who}, a friendly reminder: ${g.name} ${(w => /^(Today|Tomorrow)$/.test(w) ? w.toLowerCase() : "on " + w)(when(s.date))}${s.start_time ? " at " + s.start_time : ""} still needs a plan. Thank you! 🙏`;
    try { localStorage.setItem("hub.cdraft." + ME.id + "." + el.dataset.pid, t); } catch {} go(`#/chat/${el.dataset.pid}`); },
  gView(el) { const v = { ...gridView(), [el.dataset.k]: el.dataset.v }; try { localStorage.setItem("hub.gview." + ME.id, JSON.stringify(v)); } catch {} render(); },
  async runStart(el) { const s = DB.sessions.find(x => x.id === el.dataset.sid); if (!s || !s.plan) return; const segs = runSegs(s.plan); if (!segs.length) return toast("Add activities to the plan first");
    runStop(); RUN = { sid: s.id, segs, i: 0, at: Date.now(), t: setInterval(runTick, 1000) }; runDraw();
    $("#dlg").addEventListener("close", runStop, { once: true });
    try { if (navigator.wakeLock) RUN.lock = await navigator.wakeLock.request("screen"); } catch {} },
  runMove(el) { if (!RUN) return; const i = RUN.i + +el.dataset.d; if (i >= RUN.segs.length) { closeModal(); return toast("Session finished. Take attendance and mark it done."); } RUN.i = Math.max(0, i); RUN.at = Date.now(); runDraw(); },
  async copyNext(el) { const s = DB.sessions.find(x => x.id === el.dataset.sid), n = DB.sessions.find(x => x.id === el.dataset.to); if (!s || !n || !s.plan) return;
    await save("sessions", n.id, { plan: JSON.parse(JSON.stringify(s.plan)), status: "planned" }); render();
    undoToast(`Plan copied to ${when(n.date)}`, async () => { await save("sessions", n.id, { plan: null, status: "unplanned" }); render(); }); },
  gUp(el) { GUP = el.dataset.k; render(); },
  pSort(el) { PSORT = el.dataset.k; render(); },
  homeJump(el) { const t = $("#" + el.dataset.k); if (t) t.scrollIntoView({ behavior: "smooth", block: "start" }); },
  meSaved() { Object.assign(LQ, { saved: true, mine: false }); libKeep(); go("#/lib"); },
  async meUpdate() {
    const reg = navigator.serviceWorker && await navigator.serviceWorker.getRegistration().catch(() => null);
    if (!reg) { toast("This copy updates itself each time it opens."); return; }
    toast("Checking…");
    let changed = false; const on = () => { changed = true; location.reload(); };
    navigator.serviceWorker.addEventListener("controllerchange", on, { once: true });
    try { await reg.update(); } catch {}
    setTimeout(() => { if (!changed) { navigator.serviceWorker.removeEventListener("controllerchange", on); appVersion().then(v => toast(`You have the latest version${v ? " (v" + v + ")" : ""}.`)); } }, 4000);
  },
  meEdit() {
    const p = myProfile();
    modal(`<form id="mf">${dhead("Your details", "Coaches in your programme see your name and phone.")}
      <label class="l" for="mn">Name</label><input id="mn" value="${esc(p.full_name)}" required autocomplete="name">
      <label class="l" for="mp">Phone</label><input id="mp" type="tel" value="${esc(p.phone)}" autocomplete="tel">
      <div class="acts"><button class="btn go">${ico("check")}Save</button><button type="button" class="btn" data-act="close">Cancel</button></div></form>`,
      d => $("#mf", d).onsubmit = async e => { e.preventDefault(); await save("profiles", ME.id, { full_name: $("#mn", d).value.trim(), phone: $("#mp", d).value.trim() }); closeModal(); render(); syncWho(); toast("Saved"); });
  },
  mePw() {
    modal(`<form id="pwf">${dhead("Password", "Set a password so you can sign in without waiting for an email.")}
      <label class="l" for="np">New password (at least 8 characters)</label><input id="np" type="password" autocomplete="new-password" minlength="8" required>
      <div class="acts"><button class="btn go">Save password</button><button type="button" class="btn" data-act="close">Cancel</button></div></form>`,
      d => $("#pwf", d).onsubmit = async e => { e.preventDefault(); try { await API.setPassword($("#np", d).value); closeModal(); toast("Password saved"); } catch (err) { toast(err.message || String(err)); } });
  },
  meShare() {
    const url = location.href.split("#")[0];
    modal(`${dhead("Share Khelum Huddle", "Coaches open this link on their phone, then add it to the home screen. It works offline once opened.")}
      <div class="qr" id="qr"></div><p class="small center"><a href="${esc(url)}">${esc(url)}</a></p>
      <div class="acts"><button class="btn go" data-act="shareApp">${ico("share")}Share link</button></div>
      <p class="small"><b>Install:</b> Android (Chrome): menu ⋮ → Add to Home screen. iPhone (Safari): Share → Add to Home Screen.</p>`,
      d => { try { const q = window.qrcode(0, "L"); q.addData(url); q.make(); $("#qr", d).innerHTML = q.createImgTag(5, 8, "QR code for the Khelum Huddle link"); } catch { $("#qr", d).remove(); } });
  },
  meGuide() {
    modal(`${dhead("Session guide", "Every Khelum session has four parts.")}<ol>${K.flow.map(f => `<li>${esc(f)}</li>`).join("")}</ol>
      ${K.ages.map(a => `<h4>${esc(a.label)} · ${esc(a.years)}</h4><p class="small"><b>${esc(a.focus)}.</b> ${a.outcomes.map(esc).join(" ")}</p>`).join("")}`);
  },
};

function notFound() { view.innerHTML = empty("This page is not available. It may have been removed, or you may not have access.", `<a class="btn" href="#/home">Home</a>`); }

// ================= actions =================
const A = {
  ...PA,
  ...PA2,
  ...PA3,
  ...PA4,
  ...PA5,
  ...PA_ME,
  close: closeModal,
  jump(el) { const t = $(el.dataset.to); if (t) t.scrollIntoView({ behavior: "smooth", block: "start" }); },
  async demoAs(el) { await API.signInAs(el.dataset.id); await start(); },
  async reload() { await refresh(true); render(); toast("Up to date"); },
  async signOut() { if (API.mode !== "demo" && API.pending() && !confirmAsk(`${API.pending()} changes have not reached the server yet. Sign out anyway?`)) return; await pushOff(); if (inboxOff) { inboxOff(); inboxOff = null; } UNREAD = {}; try { navigator.clearAppBadge && navigator.clearAppBadge().catch(() => {}); } catch {} await API.signOut(); ME = null; location.hash = ""; await start(); },
  theme(c) { localStorage.setItem("hub.theme", c.dataset.v); window.applyTheme && window.applyTheme(); },
  async resetDemo() { if (!confirmAsk("Reset all demo data on this device?")) return; API.reset(); location.hash = ""; location.reload(); },
  async shareApp() { const url = location.href.split("#")[0]; if (navigator.share) navigator.share({ title: "Khelum Huddle", url }).catch(() => {}); else { await navigator.clipboard.writeText(url); toast("Link copied"); } },
  range(el) { RANGE = el.dataset.v; render(); },

  async delProgram(el) { if (!confirmAsk("Delete this programme with all its grids, players, sessions and chat? This cannot be undone.")) return; await del("programs", el.dataset.pid); closeModal(); go("#/groups"); },
  async uninvite(el) {
    const i = DB.invites.find(x => x.id === el.dataset.id); if (!i) return;
    await del("invites", i.id); render(); undoToast(`Invite for ${i.full_name || i.email} cancelled`, async () => { await add("invites", i); render(); });
  },
  async release(el) {
    const m = DB.program_members.find(x => x.id === el.dataset.id);
    if (!confirmAsk(`Release ${nameOf(m.user_id)} from this programme? They lose access to its grids and chat.`)) return;
    await del("program_members", m.id); await refresh(true); render(); toast("Released");
  },
  async assign(el) { await add("group_coaches", { group_id: el.dataset.gid, user_id: el.dataset.uid }); render(); },
  async unassign(el) {
    const c = DB.group_coaches.find(x => x.group_id === el.dataset.gid && x.user_id === el.dataset.uid);
    if (!c) return; await del("group_coaches", c.id); render();
    undoToast(`${nameOf(c.user_id)} removed from this grid`, async () => { await add("group_coaches", c); render(); });
  },

  newGroup(el) {
    const pid = el.dataset.pid;
    modal(groupForm(null, pid), d => $("#gf", d).onsubmit = async e => {
      e.preventDefault(); const r = await add("groups", { program_id: pid, ...readGroup(d) });
      // the database makes the coach who created it the group's coach; mirror that locally
      if (roleIn(pid) === "coach" && !iCoach(r.id)) { API.mirror("group_coaches", { id: API.uid(), group_id: r.id, user_id: ME.id }); DB = API.cached(); }
      if (API.mode === "live") setTimeout(() => refresh(true).then(render), 800);
      closeModal(); go(`#/g/${r.id}/players`);
    });
  },
  editGroup(el) {
    const g = group(el.dataset.gid);
    modal(groupForm(g), d => $("#gf", d).onsubmit = async e => { e.preventDefault(); await save("groups", g.id, readGroup(d)); closeModal(); render(); });
  },
  async delGroup(el) { const g = group(el.dataset.gid); if (!confirmAsk(`Delete ${g.name} with its players and sessions?`)) return; await del("groups", g.id); go("#/groups"); },

  calendar(el) {
    const g = group(el.dataset.gid);
    modal(calendarForm(g), d => {
      const read = () => ({ start: $("#cs", d).value, n: +$("#cn", d).value, days: chipVal(d, "days").map(Number), t: $("#ct", d).value, e: $("#ce", d).value });
      const prev = () => { const v = read(); const ds_ = v.start && v.days.length ? calDates(v.start, v.days, v.n) : []; $("#cprev", d).textContent = ds_.length ? `${ds_.length} sessions, ${nice(ds_[0])} to ${nice(ds_[ds_.length - 1])}, ${v.t}–${v.e}.` : "Choose a first date and at least one day."; };
      const cf = $("#cf", d); cf.addEventListener("input", prev); cf.addEventListener("click", () => setTimeout(prev)); prev();
      $("#cf", d).onsubmit = async e => {
        e.preventDefault(); const v = read(); if (!v.days.length) return toast("Choose at least one day");
        const dates = calDates(v.start, v.days, v.n), onb = $("#con", d).checked;
        for (let i = 0; i < dates.length; i++) await API.insert("sessions", { group_id: g.id, date: dates[i], start_time: v.t, end_time: v.e, kind: i === 0 && onb ? "onboarding" : "training", status: "unplanned", plan: null, attendance: {}, attachments: [], notes: "" });
        DB = API.cached(); closeModal(); toast(`${dates.length} sessions added`); render();
      };
    });
  },
  addSession(el) {
    const g = group(el.dataset.gid), last = sessionsOf(g.id).slice(-1)[0];
    modal(`<form id="sf">${dhead("Add a session", esc(g.name))}<div class="row2"><div><label class="l" for="sd">Date</label><input id="sd" type="date" required value="${today()}"></div><span></span></div>
      <div class="row2"><div><label class="l" for="st">Starts</label><input id="st" type="time" value="${esc(last ? last.start_time : "16:00")}"></div><div><label class="l" for="se">Ends</label><input id="se" type="time" value="${esc(last ? last.end_time : "17:00")}"></div></div>
      <label class="l">Type</label>${chips("kind", KINDS, "training")}<div class="acts"><button class="btn go">Add</button></div></form>`, d => $("#sf", d).onsubmit = async e => {
      e.preventDefault(); const r = await add("sessions", { group_id: g.id, date: $("#sd", d).value, start_time: $("#st", d).value, end_time: $("#se", d).value, kind: chipVal(d, "kind"), status: "unplanned", plan: null, attendance: {}, attachments: [], notes: "" });
      closeModal(); go(`#/s/${r.id}`);
    });
  },
  editTime(el) {
    const s = DB.sessions.find(x => x.id === el.dataset.sid);
    modal(`<form id="tf">${dhead("Date and time")}<label class="l" for="td">Date</label><input id="td" type="date" required value="${s.date}">
      <div class="row2"><div><label class="l" for="tt">Starts</label><input id="tt" type="time" value="${esc(s.start_time)}"></div><div><label class="l" for="te">Ends</label><input id="te" type="time" value="${esc(s.end_time)}"></div></div><div class="acts"><button class="btn go">Save</button></div></form>`,
      d => $("#tf", d).onsubmit = async e => { e.preventDefault(); await save("sessions", s.id, { date: $("#td", d).value, start_time: $("#tt", d).value, end_time: $("#te", d).value }); closeModal(); render(); });
  },
  async kind(el) { await save("sessions", ROUTE[1], { kind: el.dataset.v }); render(); },
  async status(el) {
    const s = DB.sessions.find(x => x.id === el.dataset.sid), v = el.dataset.v;
    const was = s.status; await save("sessions", s.id, { status: v }); render();
    const msg = v === "cancelled" ? "Session cancelled" : v === "done" ? (!present(s) && playersOf(s.group_id).length ? "Marked done, with no attendance" : "Session done. Well coached!") : STATUS[v];
    if (v === "cancelled" || v === "done") undoToast(msg, async () => { await save("sessions", s.id, { status: was }); render(); }); else toast(msg);
  },
  async delSession(el) { const s = DB.sessions.find(x => x.id === el.dataset.sid); await del("sessions", s.id); go(`#/g/${s.group_id}`); undoToast(`Session on ${nice(s.date)} deleted`, async () => { await add("sessions", s); go(`#/s/${s.id}`); }); },
  libF(el) { const k = el.dataset.k, v = el.dataset.v; LQ[k] = LQ[k] === v && k === "age" ? "" : v; libKeep(); libraryScreen(); },
  libClear() { Object.assign(LQ, { q: "", age: "", theme: "", mine: false, kind: "", saved: false }); libKeep(); libraryScreen(); },
  // put a drill straight into a session's plan: it opens in the planner's Activities step to fit and save
  libAdd(el) { const s = DB.sessions.find(x => x.id === el.dataset.k), a = act(el.dataset.id); if (!s || !a) return;
    const d = loadDraft(s.id); d.p.core.push({ id: a.id, title: a.title, min: a.minutes || 10, ask: [] }); keepDraft(); closeModal();
    go(`#/plan/${s.id}/acts`); toast(`Added to ${(group(s.group_id) || {}).name || "the session"}. Fit the time, then save.`); },
  libLucky() { const l = libList(); if (!l.length) return toast("Nothing matches. Clear the filters first."); const a = l[Math.floor(Math.random() * l.length)]; modal(actDetail(a), fillFiles); },
  libSave(el) { const id = el.dataset.id, l = savedIds(), on = !l.includes(id), nl = on ? [...l, id] : l.filter(x => x !== id);
    try { localStorage.setItem(savedKey(), JSON.stringify(nl)); } catch {}
    el.classList.toggle("on", on); el.setAttribute("aria-pressed", on); el.textContent = on ? "★ Saved" : "☆ Save"; toast(on ? "Saved. Find it under Saved in the Library." : "Removed from saved");
    if (ROUTE[0] === "lib") { const y = scrollY; libraryScreen(); scrollTo(0, y); } },
  async libShare(el) { const a = act(el.dataset.id); if (!a) return;
    const txt = [`⚽ ${a.title} (${a.kind}${a.minutes ? `, ${a.minutes} min` : ""}, ${ageSpan(a)})`, a.equipment.length ? `Kit: ${a.equipment.join(", ")}` : "", ...a.instructions.map((x, i) => `${i + 1}. ${x}`), a.coaching.length ? `Coaching points: ${a.coaching.join("; ")}` : ""].filter(Boolean).join("\n");
    try { if (navigator.share) { await navigator.share({ title: a.title, text: txt }); return; } await navigator.clipboard.writeText(txt); toast("Drill copied. Paste it into WhatsApp or the chat."); } catch (e) { if (e && e.name !== "AbortError") toast("Could not share. Try again."); } },
  showAct(el) { const a = act(el.dataset.id); if (!a) return toast("This drill is no longer in the library"); modal(actDetail(a), fillFiles); },
  async rmFile(el) { const s = DB.sessions.find(x => x.id === el.dataset.sid), a = (s.attachments || []).slice(); a.splice(+el.dataset.i, 1); await save("sessions", s.id, { attachments: a }); render(); },
  async mark(el) { const s = DB.sessions.find(x => x.id === el.dataset.sid), a = { ...(s.attendance || {}) }; if (el.checked) a[el.dataset.pid] = true; else delete a[el.dataset.pid]; await save("sessions", s.id, { attendance: a }); const n = present(DB.sessions.find(x => x.id === s.id)), all = playersOf(s.group_id).length, big = $(".big"), bar = $("#att .attbar");
    if (big) big.innerHTML = `${n}<small>/${all}</small>`; if (bar) bar.outerHTML = attBar(s.id, n, all); },
  // roll call: one big name at a time, Here or Away, then the next
  rollCall(el) { RC = { sid: el.dataset.sid, i: 0 }; rcDraw(); },
  async rcMark(el) { const s = DB.sessions.find(x => x.id === RC.sid), ps = playersOf(s.group_id), a = { ...(s.attendance || {}) }, x = ps[RC.i];
    if (el.dataset.v === "here") a[x.id] = true; else delete a[x.id]; await save("sessions", s.id, { attendance: a });
    if (++RC.i < ps.length) return rcDraw();
    closeModal(); render(); const n = present(DB.sessions.find(y => y.id === s.id)); toast(`Roll call done: ${n} here, ${ps.length - n} away`); },
  rcBack() { RC.i = Math.max(0, RC.i - 1); rcDraw(); },
  attF(el) { ATTF = el.dataset.k; $$('[data-act="attF"]').forEach(b => { b.classList.toggle("on", b.dataset.k === ATTF); b.setAttribute("aria-pressed", b.dataset.k === ATTF); }); attFilter(); },
  async attSame(el) { const s = DB.sessions.find(x => x.id === el.dataset.sid), f = DB.sessions.find(x => x.id === el.dataset.from); if (!s || !f) return;
    const ids = new Set(playersOf(s.group_id).map(p => p.id)), was = s.attendance || {};
    await save("sessions", s.id, { attendance: Object.fromEntries(Object.keys(f.attendance || {}).filter(k => ids.has(k) && f.attendance[k]).map(k => [k, true])) }); render();
    undoToast("Ticked the same players as last time. Change anyone who's different.", async () => { await save("sessions", s.id, { attendance: was }); render(); }); },
  async allHere(el) { const s = DB.sessions.find(x => x.id === el.dataset.sid); await save("sessions", s.id, { attendance: Object.fromEntries(playersOf(s.group_id).map(p => [p.id, true])) }); render(); toast("All marked here. Untick anyone who is missing."); },
  async noneHere(el) { const s = DB.sessions.find(x => x.id === el.dataset.sid), was = s.attendance || {}; await save("sessions", s.id, { attendance: {} }); render(); undoToast("Attendance cleared", async () => { await save("sessions", s.id, { attendance: was }); render(); }); },
  pnote(el) {
    const s = DB.sessions.find(x => x.id === el.dataset.sid), pl = DB.players.find(x => x.id === el.dataset.pid);
    const n = DB.player_notes.find(x => x.player_id === pl.id && x.date === s.date);
    modal(`<form id="pnf">${dhead(pl.full_name, `Note for ${esc(nice(s.date))}`)}<textarea id="pnt" required placeholder="Effort, behaviour, skills, anything to follow up">${esc(n ? n.note : "")}</textarea>
      <div class="acts"><button class="btn go">Save note</button>${n ? `<button type="button" class="btn danger" data-act="delNote" data-id="${n.id}">Delete</button>` : ""}<a class="btn" href="#/pl/${pl.id}" data-act="close">All notes</a></div></form>`, d => $("#pnf", d).onsubmit = async e => {
      e.preventDefault(); const v = $("#pnt", d).value.trim();
      if (n) await save("player_notes", n.id, { note: v }); else await add("player_notes", { player_id: pl.id, group_id: pl.group_id, date: s.date, note: v, author_id: ME.id });
      closeModal(); toast("Note saved"); render();
    });
  },
  async noteCopy(el) { const n = DB.player_notes.find(x => x.id === el.dataset.id); try { await navigator.clipboard.writeText(n.note); toast("Note copied"); } catch { toast("Could not copy on this phone"); } },
  async delNote(el) { const n = DB.player_notes.find(x => x.id === el.dataset.id); await del("player_notes", n.id); closeModal(); render(); undoToast("Note deleted", async () => { await add("player_notes", n); render(); }); },
  sharePlan(el) {
    const s = DB.sessions.find(x => x.id === el.dataset.sid), g = group(s.group_id), p = s.plan;
    const lines = [`Khelum Huddle · ${g.name} · ${nice(s.date)} ${s.start_time} · ${KINDS[s.kind]}`];
    if (p) {
      if (p.today) lines.push(`Today: ${p.today}${p.focus && FOC[p.focus] ? ` (${FOC[p.focus].label})` : ""}`);
      if (p.goal) lines.push(`Players get better at: ${p.goal}`);
      if ((p.points || []).length) lines.push("Coaching points:", ...p.points.map((x, i) => `  ${i + 1}. ${x}`));
      lines.push(`Life skill: ${p.topic}`, "");
      const item = x => [`  • ${x.title} (${x.min} min)`, ...(x.ask || []).map(q => `      ? ${q}`)];
      lines.push("1. Warm-up", ...p.warm.flatMap(item), "2. Core", ...p.core.flatMap(item), `3. Reflection (${p.refMin} min)`, ...(p.questions || []).map(q => `  • ${q}`), `4. Takeaway: "${p.takeaway}"`);
    }
    else lines.push("No plan yet.");
    const text = lines.join("\n");
    if (navigator.share) navigator.share({ title: "Session plan", text }).catch(() => {}); else navigator.clipboard.writeText(text).then(() => toast("Plan copied, paste it anywhere"));
  },

  addPlayer(el) {
    const g = group(el.dataset.gid), added = [];
    const pick = g.gender === "girls" ? "female" : g.gender === "boys" ? "male" : "";
    modal(`<form id="apf">${dhead("Add players", esc(g.name))}
      <p class="mute small" id="apc"></p>
      <label class="l" for="apn">Full name</label><input id="apn" required maxlength="80" autocomplete="off" autocapitalize="words" enterkeyhint="next" placeholder="e.g. Pema Bhutia">
      <label class="l">Gender</label>${chips("pg", PGENDER, pick)}
      <p class="warn" id="apw" hidden></p>
      <div class="acts"><button class="btn go">Add</button><button type="button" class="btn" id="apdone">Done</button></div>
      <ul class="added" id="apl"></ul></form>`, d => {
      const name = $("#apn", d), warn = $("#apw", d);
      const count = () => { const n = playersOf(g.id).length; $("#apc", d).textContent = `${n} of ${g.max_players} players in this grid. Add one, then the next; tap Done when finished.`; };
      const addOne = async () => {
        const full_name = name.value.replace(/\s+/g, " ").trim(); if (!full_name) return true;
        const dup = playersOf(g.id).find(p => p.full_name.toLowerCase() === full_name.toLowerCase());
        if (dup) { warn.textContent = `${dup.full_name} is already in this grid.`; warn.hidden = false; name.select(); return false; }
        const gender = chipVal(d, "pg");
        if (!gender) { warn.textContent = "Choose boy, girl or other."; warn.hidden = false; return false; }
        warn.hidden = true;
        await add("players", { group_id: g.id, full_name, gender, active: true });
        added.push(full_name);
        $("#apl", d).innerHTML = added.slice().reverse().map(n => `<li>✓ ${esc(n)}</li>`).join("");
        name.value = ""; count(); render(); return true;
      };
      count(); name.focus();
      $("#apf", d).onsubmit = async e => { e.preventDefault(); if (await addOne()) name.focus(); };
      $("#apdone", d).onclick = async () => { if (await addOne()) { closeModal(); if (added.length) toast(`${added.length} player${added.length > 1 ? "s" : ""} added`); } };
    });
  },
  editPlayer(el) {
    const p = DB.players.find(x => x.id === el.dataset.id);
    modal(`<form id="epf">${dhead("Edit player")}<label class="l" for="epn">Full name</label><input id="epn" required value="${esc(p.full_name)}">
      <label class="l">Gender</label>${chips("pg", PGENDER, p.gender)}
      <div class="acts"><button class="btn go">Save</button><button type="button" class="btn danger" data-act="rmPlayer" data-id="${p.id}">Remove from grid</button></div></form>`, d => $("#epf", d).onsubmit = async e => {
      e.preventDefault(); await save("players", p.id, { full_name: $("#epn", d).value.trim(), gender: chipVal(d, "pg") || "other" }); closeModal(); render();
    });
  },
  async rmPlayer(el) { const p = DB.players.find(x => x.id === el.dataset.id); await save("players", p.id, { active: false }); closeModal(); go(`#/g/${p.group_id}/players`); undoToast(`${p.full_name} removed`, async () => { await save("players", p.id, { active: true }); render(); }); },
  csvTemplate() { download("khelum-players-template.csv", CSV_TEMPLATE); },
  csv(el) {
    const g = group(el.dataset.gid);
    modal(`${dhead("Upload players", `${esc(g.name)} · CSV with full name and gender`)}
      <p class="mute small">A spreadsheet saved as CSV. First row: <code>full_name,gender</code>. Gender can be male/female, boy/girl or M/F. <button class="lnk" data-act="csvTemplate">Download a sample with 16 players</button></p>
      <label class="upl wide"><input type="file" id="csvf" accept=".csv,text/csv,text/plain"><span>Choose CSV file</span></label><div id="csvp"></div>`, d => {
      $("#csvf", d).onchange = async () => {
        const f = $("#csvf", d).files[0]; if (!f) return;
        const rows = playersFromCSV(await f.text()), have = new Set(playersOf(g.id).map(p => p.full_name.toLowerCase()));
        const seen = new Set(), list = rows.map(r => { const k = r.full_name.toLowerCase(), dup = have.has(k) || seen.has(k); seen.add(k); return { ...r, dup }; });
        const fresh = list.filter(r => !r.dup), total = playersOf(g.id).length + fresh.length;
        $("#csvp", d).innerHTML = !list.length ? `<p class="warn">No names found in this file.</p>` : `<p><b>${fresh.length}</b> new player${fresh.length === 1 ? "" : "s"}${list.length - fresh.length ? `, ${list.length - fresh.length} already in the grid (skipped)` : ""}.</p>
          ${total > g.max_players ? `<p class="warn">That makes ${total} players, over the grid maximum of ${g.max_players}.</p>` : ""}
          <div class="scroll short"><table class="t"><thead><tr><th>Full name</th><th>Gender</th><th></th></tr></thead><tbody>${list.map(r => `<tr class="${r.dup ? "mute" : ""}"><td>${esc(r.full_name)}</td><td>${PGENDER[r.gender]}</td><td>${r.dup ? "skip" : ""}</td></tr>`).join("")}</tbody></table></div>
          ${fresh.length ? `<div class="acts"><button class="btn go" id="csvgo">Add ${fresh.length} players</button></div>` : ""}`;
        const b = $("#csvgo", d); if (b) b.onclick = async () => { b.disabled = true; for (const r of fresh) await API.insert("players", { group_id: g.id, full_name: r.full_name, gender: r.gender, active: true }); DB = API.cached(); closeModal(); toast(`${fresh.length} players added`); render(); };
      };
    });
  },

  newLib() {
    modal(libForm(), d => {
      $("#lfiles", d).onchange = () => { $("#lfn", d).textContent = [...$("#lfiles", d).files].map(f => f.name).join(", "); };
      $("#lf", d).onsubmit = async e => {
        e.preventDefault(); const btn = $("#lf button.go", d); btn.disabled = true;
        const files = await uploadFiles($("#lfiles", d), `library/${ME.id}`, RX_PLAN);
        const lines = id => $(id, d).value.split("\n").map(x => x.trim()).filter(Boolean);
        await add("library_items", { title: $("#lt1", d).value.trim(), kind: chipVal(d, "kind"), ages: chipVal(d, "ages"), categories: chipVal(d, "themes"), minutes: +$("#lmin", d).value || 15,
          equipment: $("#leq", d).value.split(",").map(x => x.trim()).filter(Boolean), instructions: lines("#lin"), coaching: lines("#lco"), files });
        closeModal(); toast("Added to the library"); render();
      };
    });
  },
  async delLib(el) { const it = DB.library_items.find(x => x.id === el.dataset.id); await del("library_items", it.id); closeModal(); render(); undoToast(`${it.title || "Drill"} removed from the library`, async () => { await add("library_items", it); render(); }); },
  react(el) { chatScreen.react && chatScreen.react(el.dataset.mid, el.dataset.e); },
  msgDelAsk(el) { chatScreen.ask(el.dataset.id); },
  msgDelNo() { chatScreen.unask(); },
  msgDelYes(el) { A.delMsg({ dataset: { id: el.dataset.id } }); },
  msgCopy(el) { chatScreen.copy(el.dataset.id); },
  msgReply(el) { chatScreen.reply(el.dataset.id); },
  chatFind() { chatScreen.find(); },
  chatPeople(el) { chatPeople(el.dataset.pid); },
  chatFiles() { chatScreen.files && chatScreen.files(); },
  chatGo(el) { chatScreen.go && chatScreen.go(el.dataset.id); },
  chatQuick(el) { chatScreen.quick(el.dataset.t); },
  chatNext() { const s = nextFor(ROUTE[1]); if (!s) return toast("No session coming up"); const g = group(s.group_id) || {};
    chatScreen.quick(`📅 ${g.name} · ${KINDS[s.kind]} · ${when(s.date)}${s.start_time ? " " + s.start_time : ""}${g.venue ? " · " + g.venue : ""}\n${location.href.split("#")[0]}#/s/${s.id}`); },
  emoKb() { const k = $("#emokb"); chatScreen.emo(k.hidden); },
  emoIns(el) { chatScreen.ins(el.dataset.e); },
  chatStart(el) { chatScreen.start(el.dataset.t); },
  async delMsg(el) {
    const id = el.dataset.id; chatScreen.del(id);
    const go_ = async () => { delete PENDING_DEL[id]; try { await API.chatRemove(id); } catch (e) { toast(e.message); } };
    PENDING_DEL[id] = setTimeout(go_, 7000); PENDING_DEL[id].run = go_;
    undoToast("Message deleted", async () => { clearTimeout(PENDING_DEL[id]); delete PENDING_DEL[id]; render(); });
  },
};

document.addEventListener("click", e => {
  const chip = e.target.closest(".chip"), box = chip && chip.closest("[data-chips]");
  if (box) {
    if (box.hasAttribute("data-multi")) chip.setAttribute("aria-pressed", chip.getAttribute("aria-pressed") !== "true");
    else { $$(".chip", box).forEach(c => c.setAttribute("aria-pressed", c === chip)); if (A[box.dataset.chips] && !box.closest("dialog")) A[box.dataset.chips](chip); }
    return;
  }
  const el = e.target.closest("[data-act]");
  if (el && el.tagName !== "INPUT" && A[el.dataset.act]) { if (el.tagName !== "A") e.preventDefault(); A[el.dataset.act](el); return; }
  const tr = e.target.closest("tr[data-href]"); if (tr && !e.target.closest("a")) go(tr.dataset.href);
});
document.addEventListener("change", async e => {
  const el = e.target;
  if (el.dataset.plmenu && el.value) { const v = el.value, pl = DB.players.find(x => x.id === el.dataset.plmenu); el.value = "";
    if (v === "note") noteDialog(pl); else if (v === "edit") A.editPlayer({ dataset: { id: pl.id } }); else A.markKid({ dataset: { k: v, sid: el.dataset.sid, pid: pl.id } }); return; }
  if (el.hasAttribute("data-look")) { A.theme({ dataset: { v: el.value } }); return; }
  if (el.hasAttribute("data-size")) { el.value ? localStorage.setItem("hub.size", el.value) : localStorage.removeItem("hub.size"); window.applyTheme && window.applyTheme(); toast(el.value ? "Text is bigger now" : "Text back to normal"); return; }
  if (el.hasAttribute("data-alerts") && el.value) { const v = el.value; el.value = ""; if (v === "test") A.alertsTest(); else if (v === "off") A.alertsOff(); return; }
  if (el.dataset.msg && el.value) { const v = el.value, id = el.dataset.msg; el.value = "";
    if (v === "del") chatScreen.ask(id); else if (v === "copy") chatScreen.copy(id); else if (v === "reply") chatScreen.reply(id); else chatScreen.react(id, v); return; }
  if (el.hasAttribute("data-ailang")) { A.aiLang({ dataset: { v: el.value } }); return; }
  if (el.hasAttribute("data-jump") && el.value) { const t = $("#" + el.value); el.value = ""; if (t) { const d = t.querySelector("details"); if (d) d.open = true; t.scrollIntoView({ behavior: "smooth", block: "start" }); } return; }
  if (el.hasAttribute("data-pi") && el.value && DRAFT) { const v = el.value, c = v.indexOf(":"), a = c < 0 ? v : v.slice(0, c), x = c < 0 ? null : v.slice(c + 1); el.value = "";
    A[a]({ dataset: { ...el.dataset, ...(x != null ? { d: x, id: x } : {}) } }); return; }
  if (el.hasAttribute("data-menu") && el.value) { const v = el.value; el.value = "";
    if (v[0] === "#") location.hash = v; else if (/^(tel|mailto):/.test(v)) location.href = v;
    else { const [a, k] = v.split("|"); A[a]({ dataset: { ...el.dataset, ...(k ? { k, v: k } : {}) } }); } return; }
  if (el.dataset.coach && el.value) { await A.assign({ dataset: { gid: el.dataset.coach, uid: el.value } }); return; }
  if (el.hasAttribute("data-libfix") && el.value) { const v = el.value; el.value = ""; A.fxLib({ dataset: { v } }); return; }
  if (el.dataset.cal === "scope") { location.hash = `#/cal/${el.value}/${ROUTE[2] || "week"}/${ROUTE[3] || today()}`; return; }
  if (el.dataset.cal === "jump" && el.value) { location.hash = `#/cal/${ROUTE[1]}/${ROUTE[2] || "week"}/${el.value}${ROUTE[4] ? "/" + ROUTE[4] : ""}`; return; }
  if (el.dataset.home === "range") { RANGE = el.value; render(); return; }
  if (el.dataset.sess === "kind") { await save("sessions", el.dataset.sid, { kind: el.value }); render(); return; }
  if (el.dataset.kid && el.value) { const v = el.value, d = { dataset: { sid: el.dataset.sid, pid: el.dataset.kid, k: v } }; el.value = ""; if (v === "note") A.pnote(d); else A.markKid(d); return; }
  if (el.dataset.sug && el.value && DRAFT) { A[el.dataset.sug]({ dataset: { ...el.dataset, v: el.value } }); return; }
  if (el.dataset.pl && DRAFT) { const k = el.dataset.pl, v = el.value, c = { dataset: { v, slot: el.dataset.slot, id: v } };
    if (k === "today") { if (v === "__own") { const f = $("#owntopic"); if (f) { f.hidden = false; $("input", f).focus(); } return; } A.pToday(c); }
    if (k === "life") A.pLife(c);
    if (k === "len") A.pLen(c);
    if (k === "act" && v) A.pAddAct(c);
    return; }
  if (el.dataset.fx) { const k = el.dataset.fx; FX[k] = ["kids", "coaches", "length"].includes(k) ? +el.value : el.value; return; }
  if (el.dataset.act === "mark") A.mark(el);
  if (el.dataset.act === "roleDone") { await save("program_roles", el.dataset.id, { done: el.checked }); render(); }
  if (el.dataset.act === "planFiles") {
    const s = DB.sessions.find(x => x.id === el.dataset.sid), g = group(s.group_id);
    const up = await uploadFiles(el, `programs/${g.program_id}/sessions/${s.id}`, RX_PLAN);
    if (up.length) { const now = DB.sessions.find(x => x.id === s.id); await save("sessions", s.id, { attachments: [...(now.attachments || []), ...up], ...(now.status === "unplanned" ? { status: "planned" } : {}) }); render(); }
  }
});
document.addEventListener("submit", e => { const f = e.target.closest("form[data-add]"); if (!f) return; e.preventDefault(); A.addWord(f); });
$("#dlg").addEventListener("click", e => { if (e.target.id === "dlg") closeModal(); });

// ================= calendar: my sessions, a whole programme or the whole organisation, by day, week, month or year =================
// Everything lives in the address (#/cal/<whose>/<view>/<date>[/<grid>]) so back, links and refresh all just work.
const CAL_COL = ["#1e9be0", "#f26b1d", "#16a34a", "#7c5cff", "#e0457b", "#d4900f", "#0f8f86", "#8b5e34"];
// one colour per grid, the same in every calendar and on the Grids screen: its place among its programme's grids by name
const gridColor = g => { const l = DB.groups.filter(x => x.program_id === g.program_id).sort((a, b) => (a.name || "").localeCompare(b.name || "") || a.id.localeCompare(b.id)); return CAL_COL[Math.max(0, l.findIndex(x => x.id === g.id)) % CAL_COL.length]; };
const CAL_V = { day: "Day", week: "Week", month: "Month", year: "Year" };
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
function calScopes() {
  const o = [];
  if (myGroups().length || myRole() === "coach") o.push(["me", "My sessions"]);
  myPrograms().filter(p => isDriver(p.id)).forEach(p => o.push([`p-${p.id}`, `${p.name} · whole programme`]));
  if (isAdmin()) o.push(["all", "Whole organisation"]);
  return o;
}
function calGroups(sc) {
  const gs = sc === "me" ? myGroups() : sc === "all" ? DB.groups.filter(g => liveGroup(g.id)) : DB.groups.filter(g => g.program_id === sc.slice(2) && liveGroup(g.id));
  const pn = g => (program(g.program_id) || {}).name || "";
  return gs.slice().sort((a, b) => pn(a).localeCompare(pn(b)) || (a.name || "").localeCompare(b.name || ""));
}
function calRange(vw, d) {
  if (vw === "day") return [d, d];
  if (vw === "week") { const m = monday(d); return [m, addDays(m, 6)]; }
  const x = pd(d);
  if (vw === "month") return [ds(new Date(x.getFullYear(), x.getMonth(), 1)), ds(new Date(x.getFullYear(), x.getMonth() + 1, 0))];
  return [`${x.getFullYear()}-01-01`, `${x.getFullYear()}-12-31`];
}
function calStep(vw, d, n) {
  if (vw === "day") return addDays(d, n);
  if (vw === "week") return addDays(d, 7 * n);
  const x = pd(d);
  return vw === "month" ? ds(new Date(x.getFullYear(), x.getMonth() + n, 1)) : `${x.getFullYear() + n}-01-01`;
}
function calTitle(vw, d, from, to) {
  const x = pd(d), a = pd(from), b = pd(to);
  if (vw === "day") return `${when(d) === "Today" ? "Today · " : ""}${DN[x.getDay()]} ${x.getDate()} ${MN[x.getMonth()]} ${x.getFullYear()}`;
  if (vw === "week") return a.getMonth() === b.getMonth() ? `${a.getDate()} – ${b.getDate()} ${MN[b.getMonth()]} ${b.getFullYear()}` : `${a.getDate()} ${MN[a.getMonth()]} – ${b.getDate()} ${MN[b.getMonth()]} ${b.getFullYear()}`;
  if (vw === "month") return `${MONTHS[x.getMonth()]} ${x.getFullYear()}`;
  return String(x.getFullYear());
}
function calScreen(sc, vw, dt, gid) {
  const scopes = calScopes();
  if (!scopes.length) { view.innerHTML = hd("cal", "Calendar", "var(--sky)", "h1") + empty("You are not in a programme yet, so there is nothing on your calendar."); return; }
  let saved = {}; try { saved = JSON.parse(localStorage.getItem("hub.cal." + ME.id) || "{}"); } catch {}
  const has = k => scopes.some(s => s[0] === k);
  const def = isAdmin() ? "all" : (scopes.find(s => s[0].startsWith("p-")) || scopes[0])[0];
  sc = has(sc) ? sc : has(saved.sc) ? saved.sc : def;
  vw = CAL_V[vw] ? vw : CAL_V[saved.vw] ? saved.vw : "week";
  dt = /^\d{4}-\d{2}-\d{2}$/.test(dt || "") && !isNaN(pd(dt)) ? dt : today();
  try { localStorage.setItem("hub.cal." + ME.id, JSON.stringify({ sc, vw })); } catch {}
  const gs = calGroups(sc), col = {}; gs.forEach(g => { col[g.id] = gridColor(g); });
  if (gid && !col[gid]) gid = "";
  const ids = new Set(gid ? [gid] : gs.map(g => g.id)), t = today();
  const [from, to] = calRange(vw, dt);
  const byTime = (a, b) => (a.date + (a.start_time || "")).localeCompare(b.date + (b.start_time || ""));
  const ss = DB.sessions.filter(s => ids.has(s.group_id) && s.date >= from && s.date <= to).sort(byTime);
  const on = d => ss.filter(s => s.date === d);
  const url = (v = vw, d = dt, g = gid) => `#/cal/${sc}/${v}/${d}${g ? "/" + g : ""}`;
  const who = s => sc === "me" ? "" : coachesOf(s.group_id).map(nameOf).join(", ") || "no coach yet";
  const row = s => sessionRow(s, true, who(s)).replace('<a class="srow ', `<a style="--gc:${col[s.group_id]}" class="srow cal `);
  const rows = (list, none) => list.length ? list.map(row).join("") : `<p class="calnone">${none}</p>`;
  const dot = s => `<i class="${s.status}" style="--gc:${col[s.group_id]}"></i>`;
  const cnt = k => ss.filter(s => s.status === k).length;
  const sum = ss.length ? [`<b>${ss.length}</b> session${ss.length > 1 ? "s" : ""}`, cnt("done") && `${cnt("done")} done`, cnt("planned") && `${cnt("planned")} planned`, cnt("unplanned") && `${cnt("unplanned")} not planned`, cnt("cancelled") && `${cnt("cancelled")} cancelled`].filter(Boolean).join(" · ") : "No sessions";
  const scopeName = (scopes.find(s => s[0] === sc) || [])[1];
  let h = `<div class="row calhead">${hd("cal", "Calendar", "var(--sky)", "h1")}<button class="btn" data-act="calIcs" data-sc="${esc(sc)}" data-g="${esc(gid)}">${ico("upload")}Add to phone</button></div>
    ${scopes.length > 1 ? `<label class="kindsel calwho">${ico("users")}<span class="sr">Whose calendar</span><select data-cal="scope" aria-label="Whose calendar">${scopes.map(([k, l]) => `<option value="${esc(k)}"${k === sc ? " selected" : ""}>${esc(l)}</option>`).join("")}</select></label>` : `<p class="mute calwho1">${ico("user")} ${esc(scopeName)}</p>`}
    <nav class="seg3 seg4 calv" aria-label="Calendar view">${Object.entries(CAL_V).map(([k, l]) => `<a href="${url(k)}" aria-current="${k === vw}">${l}</a>`).join("")}</nav>
    <div class="calnav"><a class="btn ib" href="${url(vw, calStep(vw, dt, -1))}" aria-label="Earlier" data-cal-prev>${ico("prev")}</a>
      <label class="caltitle"><b>${esc(calTitle(vw, dt, from, to))}</b><small>${t >= from && t <= to ? "Tap to pick a date" : `<span class="lnk">Pick a date</span>`}</small><input type="date" data-cal="jump" value="${dt}" aria-label="Go to a date"></label>
      <a class="btn ib" href="${url(vw, calStep(vw, dt, 1))}" aria-label="Later" data-cal-next>${ico("next")}</a></div>
    <div class="calsub"><p class="calsum">${sum}</p>${t >= from && t <= to ? "" : `<a class="btn sm" href="${url(vw, t)}">Today</a>`}</div>`;
  if (gs.length > 1) h += `<div class="calkey" role="list" aria-label="Grids, tap one to show only it">${gid ? `<a role="listitem" class="ck all" href="${url(vw, dt, "")}">All grids</a>` : ""}${gs.map(g => `<a role="listitem" class="ck${gid === g.id ? " on" : ""}" style="--gc:${col[g.id]}" href="${url(vw, dt, gid === g.id ? "" : g.id)}" aria-pressed="${gid === g.id}"><i></i>${esc(g.name)}${sc === "all" ? `<small>${esc((program(g.program_id) || {}).name || "")}</small>` : ""}</a>`).join("")}</div>`;
  else if (!gs.length) h += `<p class="mute">${sc === "me" ? "You have no grid yet, so no sessions." : "No grids yet."}</p>`;
  let b = "";
  if (vw === "day") b = rows(ss, "No sessions on this day.");
  if (vw === "week") for (let i = 0; i < 7; i++) {
    const d = addDays(from, i), x = pd(d), list = on(d);
    b += `<h3 class="calday${d === t ? " today" : ""}"><a href="${url("day", d)}">${DN[x.getDay()]} ${x.getDate()} ${MN[x.getMonth()]}</a>${d === t ? "<span>Today</span>" : ""}</h3>${rows(list, "Free")}`;
  }
  if (vw === "month") {
    let g = `<div class="mgrid" role="grid">${["M", "T", "W", "T", "F", "S", "S"].map(l => `<span class="mh" aria-hidden="true">${l}</span>`).join("")}`;
    for (let d = monday(from); d <= to || pd(d).getDay() !== 1; d = addDays(d, 1)) {
      const list = on(d), out = d < from || d > to;
      if (out) { g += `<span class="mc out" aria-hidden="true"><b>${pd(d).getDate()}</b></span>`; continue; }
      g += `<a class="mc${d === t ? " today" : ""}${d === dt ? " sel" : ""}" href="${url("month", d)}" aria-label="${esc(nice(d))}, ${list.length || "no"} session${list.length === 1 ? "" : "s"}"><b>${pd(d).getDate()}</b><span class="dots">${list.slice(0, 3).map(dot).join("")}${list.length > 3 ? `<em>+${list.length - 3}</em>` : ""}</span></a>`;
    }
    b = g + `</div><p class="ckey"><span><i class="planned"></i>planned or done</span><span><i class="unplanned"></i>not planned</span><span><i class="cancelled"></i>cancelled</span></p>`;
    b += `<h3 class="calday${dt === t ? " today" : ""}"><a href="${url("day", dt)}">${esc(nice(dt))}</a>${dt === t ? "<span>Today</span>" : ""}</h3>${rows(on(dt), "No sessions on this day. Tap another day.")}`;
  }
  if (vw === "year") {
    const y = pd(dt).getFullYear();
    b = `<div class="ygrid">${MONTHS.map((m, mi) => {
      const f = ds(new Date(y, mi, 1)), l = ds(new Date(y, mi + 1, 0)), n = ss.filter(s => s.date >= f && s.date <= l).length;
      let c = "";
      for (let d = monday(f); d <= l || pd(d).getDay() !== 1; d = addDays(d, 1)) { const k = d < f || d > l ? -1 : ss.filter(s => s.date === d && s.status !== "cancelled").length; c += `<i class="${k < 0 ? "o" : "h" + Math.min(k, 3)}${d === t ? " t" : ""}"></i>`; }
      const go = t >= f && t <= l ? t : f;
      return `<a class="ym${n ? "" : " none"}" href="${url("month", go)}" aria-label="${m} ${y}, ${n || "no"} session${n === 1 ? "" : "s"}"><b>${m.slice(0, 3)}</b><small>${n || "–"}</small><span class="yd" aria-hidden="true">${c}</span></a>`;
    }).join("")}</div><p class="ckey"><span><i class="h1"></i>1 session</span><span><i class="h2"></i>2</span><span><i class="h3"></i>3 or more</span></p>`;
  }
  view.innerHTML = h + `<div id="calbody" class="calbody ${vw}">${b}</div>`;
  // tap the title: open the phone's own date picker
  $("[data-cal=jump]").addEventListener("click", e => { try { e.target.showPicker && e.target.showPicker(); } catch {} });
  // swipe left or right anywhere on the calendar to move on or back
  const body = $("#calbody"); let sx = null, sy = 0;
  body.addEventListener("touchstart", e => { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
  body.addEventListener("touchend", e => { if (sx == null) return; const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy; sx = null;
    if (Math.abs(dx) > 60 && Math.abs(dy) < 50) location.hash = url(vw, calStep(vw, dt, dx < 0 ? 1 : -1)); }, { passive: true });
}
// "Add to phone": a calendar file of what is coming up, which phones open straight into their calendar app
A.calIcs = el => {
  const sc = el.dataset.sc, gid = el.dataset.g, gs = calGroups(sc).filter(g => !gid || g.id === gid), ids = new Set(gs.map(g => g.id));
  const up = DB.sessions.filter(s => ids.has(s.group_id) && s.date >= today() && s.status !== "cancelled").sort((a, b) => (a.date + (a.start_time || "")).localeCompare(b.date + (b.start_time || "")));
  if (!up.length) { toast("Nothing coming up to add."); return; }
  const name = sc === "me" ? "My sessions" : sc === "all" ? "Whole organisation" : (program(sc.slice(2)) || {}).name || "Programme";
  downloadIcs(up, name);
  toast(`${up.length} session${up.length > 1 ? "s" : ""} ready. Open the file to add them to your phone's calendar.`, 5000);
};
// one session, from its ⋯ menu
A.sesIcs = el => { const s = DB.sessions.find(x => x.id === el.dataset.sid); if (!s) return; const g = group(s.group_id) || {}; downloadIcs([s], `${g.name || "session"} ${s.date}`); toast("Open the file to add this session to your phone's calendar.", 5000); };
function downloadIcs(up, name) {
  const tx = v => String(v || "").replace(/\\/g, "\\\\").replace(/\n/g, "\\n").replace(/([,;])/g, "\\$1");
  const dtv = (d, tm) => d.replace(/-/g, "") + (tm ? "T" + tm.replace(":", "").padEnd(4, "0").slice(0, 4) + "00" : "");
  const plus1 = tm => { const [hh, mm] = tm.split(":").map(Number); return `${String(Math.min(hh + 1, 23)).padStart(2, "0")}:${String(mm || 0).padStart(2, "0")}`; };
  const stamp = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d+/, "");
  const base = location.href.split("#")[0];
  const L = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Khelum Huddle//Calendar//EN", "CALSCALE:GREGORIAN", "METHOD:PUBLISH", `X-WR-CALNAME:${tx("Khelum · " + name)}`];
  up.forEach(s => {
    const g = group(s.group_id) || {}, { n, of } = numberOf(s);
    L.push("BEGIN:VEVENT", `UID:${s.id}@khelum-huddle`, `DTSTAMP:${stamp}`);
    if (s.start_time) L.push(`DTSTART:${dtv(s.date, s.start_time)}`, `DTEND:${dtv(s.date, s.end_time || plus1(s.start_time))}`);
    else L.push(`DTSTART;VALUE=DATE:${dtv(s.date)}`, `DTEND;VALUE=DATE:${dtv(addDays(s.date, 1))}`);
    L.push(`SUMMARY:${tx(`${g.name || "Session"} · ${KINDS[s.kind] || "Session"}`)}`);
    if (g.venue) L.push(`LOCATION:${tx(g.venue)}`);
    L.push(`DESCRIPTION:${tx(`Session ${n} of ${of}. Open in Khelum Huddle: ${base}#/s/${s.id}`)}`, `URL:${base}#/s/${s.id}`, "END:VEVENT");
  });
  L.push("END:VCALENDAR");
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([L.join("\r\n") + "\r\n"], { type: "text/calendar" }));
  a.download = `khelum-${name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "calendar"}.ics`;
  document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}

// ================= routing and start =================
function setNav() {
  const tab = { home: "home", groups: "groups", p: "groups", g: "groups", s: "groups", progs: "groups", plan: "groups", ai: "groups", fix: ROUTE[1] === "lib" ? "lib" : "groups", guide: "lib", pl: "groups", lib: "lib", chat: "chat", me: "me", cal: "home" }[ROUTE[0]] || "home";
  $$("#tabs a").forEach(a => a.setAttribute("aria-current", a.dataset.tab === tab ? "page" : "false"));
}
function render() {
  if (!ME) return signInScreen();
  document.body.dataset.auth = "in";
  if (!myProfile().full_name) return nameScreen();
  ROUTE = location.hash.replace(/^#\/?/, "").split("/").filter(Boolean);
  if (ROUTE[0] !== "chat" || !ROUTE[1]) document.body.classList.remove("chatmode");
  if (ROUTE[0] !== "chat") { if (chatOff) { chatOff(); chatOff = null; } if (reactOff) { reactOff(); reactOff = null; } }
  if (!["ai", "fix"].includes(ROUTE[0]) && REC) { REC.abort(); REC = null; }
  setNav(); syncPill(); syncWho();
  const [r, a, b] = ROUTE, y = window.scrollY, same = render.last === location.hash;
  if (!same && render.last != null) closeModal(); // a sheet never outlives the page it was opened on
  ({ home: homeScreen, groups: groupsScreen, p: () => programScreen(a, b), progs: programsScreen, g: () => groupScreen(a, b), s: () => sessionScreen(a), plan: () => planScreen(a, b), ai: () => aiScreen(a), fix: () => fixScreen(a, b), guide: guideScreen, pl: () => playerScreen(a), lib: libraryScreen, chat: () => a ? chatScreen(a) : chatListScreen(), me: meScreen, cal: () => calScreen(a, b, ROUTE[3], ROUTE[4]) }[r] || homeScreen)();
  fillFiles(view); drawBadges();
  if (r === "s" && !b) swipeNav();
  if (same) window.scrollTo(0, y); else if (r === "s" && b === "att" && $("#att")) $("#att").scrollIntoView(); else window.scrollTo(0, 0);
  render.last = location.hash;
}

// on a session, swipe left for the later one and right for the earlier one (on the header, the Earlier/Later bar or the steps)
function swipeNav() {
  if (swipeNav.on) return; swipeNav.on = true; let sx = null, sy = 0;
  view.addEventListener("touchstart", e => { sx = ROUTE[0] === "s" && !ROUTE[2] && e.target.closest(".shead,.snav,.flow") ? e.touches[0].clientX : null; sy = e.touches[0].clientY; }, { passive: true });
  view.addEventListener("touchend", e => { if (sx == null) return; const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy; sx = null;
    if (Math.abs(dx) > 70 && Math.abs(dy) < 50) { const a = $(`[data-snav="${dx < 0 ? "next" : "prev"}"]`); if (a) location.hash = a.getAttribute("href"); } }, { passive: true });
}
// the person's main role: admin, else driver of any programme, else grid coach
const myRole = () => isAdmin() ? "admin" : DB.program_members.some(m => m.user_id === ME.id && m.role === "driver") ? "driver" : DB.program_members.some(m => m.user_id === ME.id) ? "coach" : "none";
const roleBadge = (r, cls = "") => `<span class="rolebadge ${cls}" style="--c:${ROLE_LOOK[r][1]}">${ico(ROLE_LOOK[r][0])}${r === "none" ? "No role yet" : ROLE[r]}</span>`;
function roleCard() {
  const r = myRole(), progs = myPrograms();
  const lines = r === "admin" ? [] : progs.map(pr => `<li>${roleBadge(roleIn(pr.id), "sm")}<a href="#/p/${pr.id}">${esc(pr.name)}</a></li>`);
  return `<section class="rolecard" style="--c:${ROLE_LOOK[r][1]}"><span class="badge">${ico(ROLE_LOOK[r][0])}</span><div class="grow">
    <h2>${r === "none" ? "Not in a programme yet" : `You're ${r === "admin" ? "an <em>Admin</em>" : r === "driver" ? "the <em>Driver</em>" : "a <em>Grid coach</em>"}`}</h2>
    <p>${r === "none" ? "Ask your driver or admin to add your email." : esc(ROLE_INFO[r])}</p>${lines.length > 1 ? `<ul>${lines.join("")}</ul>` : ""}</div></section>`;
}
function syncWho() {
  const el = $("#who"); if (!el) return;
  if (!ME || !DB || !myProfile().full_name) { el.hidden = true; return; }
  const r = myRole(); el.hidden = false; el.style.setProperty("--c", ROLE_LOOK[r][1]);
  el.innerHTML = `${ico(ROLE_LOOK[r][0])}<span><b>${r === "none" ? "No role" : ROLE[r]}</b><small>${esc(myProfile().full_name.split(" ")[0])}</small></span>`;
  el.setAttribute("aria-label", `Signed in as ${myProfile().full_name}, ${r === "none" ? "no role yet" : ROLE[r]}`);
}
function syncPill() {
  const el = $("#net"), n = API.pending(), off = !navigator.onLine;
  el.hidden = API.mode === "demo" ? false : !(off || n);
  el.textContent = API.mode === "demo" ? "Demo" : off ? `Offline${n ? ` · ${n} to send` : ""}` : `${n} to send`;
}
let LINKERR = "";
async function start() {
  // coming back from the email's sign-in link: the session or an error arrives in the address
  const h = new URLSearchParams((start.done ? "" : API.landing || "").replace(/^#/, "")); start.done = true;
  if (h.get("error_description")) LINKERR = h.get("error_code") === "otp_expired" ? "That sign-in link has expired or was already used. Ask for a new one." : h.get("error_description");
  const fromLink = h.has("access_token") || h.has("error_description");
  ME = await API.user();
  if (fromLink || /access_token|error_description/.test(location.hash)) history.replaceState(null, "", location.pathname + location.search + (ME ? "#/home" : ""));
  if (ME) { DB = API.cached(); if (API.mode === "live") { try { await API.acceptInvites(); } catch {} } await refresh(true); }
  render();
  if (ME) { startInbox(); checkUnread(); pushSync(); loadVapid(); }
}
window.addEventListener("hashchange", render);
window.addEventListener("online", syncPill); window.addEventListener("offline", syncPill);
API.on(w => {
  if (w && w.error) toast(w.error, 6000);
  if (w === "sync") syncPill();
  if (w === "signedout") { ME = null; render(); }
  if (w === "signedin" && !ME) start();
});
document.addEventListener("visibilitychange", () => {
  if (document.hidden || !ME) return;
  if (ROUTE[0] === "chat" && ROUTE[1]) markRead(ROUTE[1]);
  checkUnread();
});
document.addEventListener("visibilitychange", () => { if (!document.hidden && ME && API.mode === "live" && ROUTE[0] !== "chat") refresh(true).then(() => { if (!$("#dlg").open && !document.activeElement.matches("textarea,input")) render(); }); });
start();
})();
