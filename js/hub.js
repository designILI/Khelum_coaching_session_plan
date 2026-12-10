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
const gridTags = g => `${tag(ageText(g))}${g.grade ? tag(g.grade) : ""}${tag(GENDERS[g.gender])}${tag(cap(g.level), "k")}`;
const LEVELS = ["beginner", "foundation", "advanced"];
const GENDERS = { boys: "Boys", girls: "Girls", mixed: "Mixed" };
const PGENDER = { male: "Boy", female: "Girl", other: "Other" };
const KINDS = { onboarding: "Onboarding", training: "Training", gameday: "Game day" };
const STATUS = { unplanned: "Not planned", planned: "Planned", done: "Done", cancelled: "Cancelled" };
const ROLE = { admin: "Admin", driver: "Driver", coach: "Grid coach" };
const cap = s => s ? s[0].toUpperCase() + s.slice(1) : "";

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
let ME = null, DB = null, ROUTE = [], chatOff = null;
const prof = id => (DB.profiles.find(p => p.id === id) || { full_name: "Someone", email: "" });
const nameOf = id => prof(id).full_name || prof(id).email || "Someone";
const initials = id => (nameOf(id).split(/\s+/).map(w => w[0]).join("").slice(0, 2) || "?").toUpperCase();
const myProfile = () => DB.profiles.find(p => p.id === ME.id) || { id: ME.id, email: ME.email, full_name: "", is_admin: false };
const isAdmin = () => !!myProfile().is_admin;
const roleIn = pid => isAdmin() ? "admin" : ((DB.program_members.find(m => m.program_id === pid && m.user_id === ME.id) || {}).role || null);
const isDriver = pid => isAdmin() || roleIn(pid) === "driver";
const myPrograms = () => DB.programs.filter(p => isAdmin() || roleIn(p.id)).sort((a, b) => (b.start_date || "").localeCompare(a.start_date || ""));
const group = id => DB.groups.find(g => g.id === id);
const program = id => DB.programs.find(p => p.id === id);
const coachesOf = gid => DB.group_coaches.filter(c => c.group_id === gid).map(c => c.user_id);
const iCoach = gid => coachesOf(gid).includes(ME.id);
const canEdit = gid => { const g = group(gid); return !!g && (isDriver(g.program_id) || iCoach(gid)); };
const myGroups = () => DB.groups.filter(g => iCoach(g.id));
const playersOf = gid => DB.players.filter(p => p.group_id === gid && p.active !== false).sort((a, b) => a.full_name.localeCompare(b.full_name));
const sessionsOf = gid => DB.sessions.filter(s => s.group_id === gid).sort((a, b) => (a.date + a.start_time).localeCompare(b.date + b.start_time));
const numberOf = s => { const list = sessionsOf(s.group_id).filter(x => x.status !== "cancelled"); return { n: list.findIndex(x => x.id === s.id) + 1, of: list.length }; };
const present = s => Object.values(s.attendance || {}).filter(Boolean).length;

// ---------- library: built-in drills + items people uploaded ----------
const custom = it => ({ id: "lib:" + it.id, title: it.title, kind: it.kind || "Technical", categories: it.categories || [], ages: it.ages || [], minutes: it.minutes || 15,
  equipment: it.equipment || [], instructions: it.instructions || [], coaching: it.coaching || [], progression: [], images: [], files: it.files || [], custom: true, row: it });
const allActs = () => [...BUILT, ...DB.library_items.map(custom)];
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
function candidates(slot, p) {
  const yg = young(p.age), inTheme = a => a.categories.includes(p.theme), age = planAge(p.age);
  return allActs().filter(a => a.ages.includes(age)).map(a => {
    let s = Math.random();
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
function toast(msg, long) { const t = $("#toast"); t.textContent = msg; t.classList.add("on"); clearTimeout(toast.h); toast.h = setTimeout(() => t.classList.remove("on"), long || msg.length > 50 ? 4500 : 2000); }
function modal(html, mount) {
  const d = $("#dlg"); d.innerHTML = `<div class="dlg">${html}</div>`;
  if (!d.open) d.showModal(); d.scrollTop = 0;
  const f = d.querySelector("input:not([type=hidden]):not([type=checkbox]),select,textarea"); if (f && !matchMedia("(pointer:coarse)").matches) f.focus();
  mount && mount(d); return d;
}
const closeModal = () => { const d = $("#dlg"); if (d.open) d.close(); };
const dhead = (title, sub) => `<div class="dh"><div><h2>${esc(title)}</h2>${sub ? `<p class="mute">${sub}</p>` : ""}</div><button type="button" class="x" data-act="close" aria-label="Close">×</button></div>`;
const chips = (name, opts, sel, multi) => `<div class="chips" data-chips="${name}" ${multi ? "data-multi" : ""}>${Object.entries(opts).map(([v, l]) => `<button type="button" class="chip" data-v="${esc(v)}" aria-pressed="${multi ? (sel || []).includes(v) : sel === v}">${esc(l)}</button>`).join("")}</div>`;
const chipVal = (root, name) => { const c = $(`[data-chips="${name}"]`, root); const on = $$(".chip[aria-pressed=true]", c).map(b => b.dataset.v); return c.hasAttribute("data-multi") ? on : on[0]; };
const go = h => { if (location.hash === h) render(); else location.hash = h; };
const opts = (o, sel) => Object.entries(o).map(([v, l]) => `<option value="${esc(v)}" ${v === sel ? "selected" : ""}>${esc(l)}</option>`).join("");
const tag = (t, c = "") => `<span class="tag ${c}">${esc(t)}</span>`;
const empty = (msg, btn = "") => `<div class="empty"><p>${msg}</p>${btn}</div>`;
const back = (h, label) => `<a class="back" href="${h}">‹ ${esc(label)}</a>`;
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
  document.body.dataset.auth = "out";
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

function sessionRow(s, showGroup = true) {
  const g = group(s.group_id) || {}, { n, of } = numberOf(s), ps = playersOf(s.group_id).length;
  return `<a class="srow ${s.status}" href="#/s/${s.id}">
    <span class="when"><b>${esc(when(s.date))}</b><small>${esc(s.start_time || "")}</small></span>
    <span class="what"><b>${showGroup ? esc(g.name) : `Session ${n} of ${of}`}</b><small>${showGroup ? `Session ${s.status === "cancelled" ? "–" : n} of ${of} · ` : ""}${KINDS[s.kind]}${s.status === "done" ? ` · ${present(s)}/${ps} here` : hasPlan(s) && s.status !== "cancelled" ? " · plan ready" : ""}</small></span>
    <span class="st ${s.status}">${STATUS[s.status]}</span></a>`;
}

function homeScreen() {
  const p = myProfile(), progs = myPrograms(), t = today();
  const mine = DB.sessions.filter(s => iCoach(s.group_id));
  const todays = mine.filter(s => s.date === t).sort((a, b) => a.start_time.localeCompare(b.start_time));
  const next = mine.filter(s => s.date > t && s.status !== "cancelled").sort((a, b) => (a.date + a.start_time).localeCompare(b.date + b.start_time)).slice(0, 4);
  const toClose = mine.filter(s => s.date < t && s.date >= addDays(t, -14) && ["unplanned", "planned"].includes(s.status));
  let h = `<div class="hi"><h1>Hello, ${esc((p.full_name || "coach").split(" ")[0])}</h1><p class="mute">${esc(nice(t))}${progs.length ? " · " + progs.map(x => esc(x.name)).join(", ") : ""}</p></div>`;
  if (!progs.length) {
    h += isAdmin() ? empty("No programmes yet. Start with one, for example a winter camp.", `<button class="btn go" data-act="newProgram">New programme</button>`)
      : empty(`You are not in a programme yet. Ask your driver or admin to invite <b>${esc(ME.email)}</b>, then tap below.`, `<button class="btn" data-act="reload">Check again</button>`);
    view.innerHTML = h; return;
  }
  if (myGroups().length || !progs.some(x => isDriver(x.id))) {
    h += `<h2 class="sh">Today</h2>${todays.length ? todays.map(s => sessionRow(s)).join("") : `<p class="mute">No sessions today.</p>`}`;
    if (toClose.length) h += `<h2 class="sh">To finish</h2><p class="mute small">Past sessions not marked done or cancelled.</p>${toClose.map(s => sessionRow(s)).join("")}`;
    h += `<h2 class="sh">Coming up</h2>${next.length ? next.map(s => sessionRow(s)).join("") : `<p class="mute">Nothing scheduled.</p>`}`;
    if (!myGroups().length) h += empty("You have no grid yet.", progs.filter(x => roleIn(x.id) === "coach").length ? `<a class="btn go" href="#/groups">Create your team</a>` : "");
  }
  for (const pr of progs.filter(x => isDriver(x.id))) h += trackPanel(pr);
  view.innerHTML = h;
}

let RANGE = "week";
function trackPanel(pr) {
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
  return `<section class="panel track"><div class="row"><h2>${esc(pr.name)}</h2><a class="btn sm" href="#/p/${pr.id}">Manage</a></div>
    ${chips("range", { week: "This week", month: "This month", all: "Whole programme" }, RANGE)}
    <div class="kpis"><div class="kpi"><b>${sum("done")}<small>/${sum("due")}</small></b><span>sessions done</span></div>
      <div class="kpi"><b>${att.length ? Math.round(att.reduce((a, r) => a + r.att, 0) / att.length) + "%" : "–"}</b><span>attendance</span></div>
      <div class="kpi"><b>${sum("ready")}<small>/${sum("up")}</small></b><span>plans ready, next 7 days</span></div></div>
    ${todayAll.length ? `<h3 class="sh3">Today</h3>${todayAll.map(s => sessionRow(s)).join("")}` : ""}
    <div class="scroll"><table class="t"><thead><tr><th>Grid</th><th>Coach</th><th class="n">Done</th><th class="n">Attend.</th><th>Last done</th></tr></thead><tbody>
    ${rows.map(r => `<tr data-href="#/g/${r.g.id}"><td><a href="#/g/${r.g.id}">${esc(r.g.name)}</a></td><td>${coachesOf(r.g.id).map(nameOf).map(esc).join(", ") || `<span class="warn">none</span>`}</td><td class="n">${r.done}/${r.due}</td><td class="n">${r.att == null ? "–" : r.att + "%"}</td><td>${r.last ? esc(nice(r.last)) : "–"}</td></tr>`).join("") || `<tr><td colspan="5" class="mute">No grids yet.</td></tr>`}
    </tbody></table></div></section>`;
}

function groupsScreen() {
  const progs = myPrograms();
  let h = `<div class="row"><h1>Grids</h1>${isAdmin() ? `<button class="btn" data-act="newProgram">New programme</button>` : ""}</div>`;
  if (!progs.length) h += empty(isAdmin() ? "Create a programme first." : `You are not in a programme yet. Ask your driver or admin to invite ${esc(ME.email)}.`);
  for (const pr of progs) {
    const role = roleIn(pr.id), gs = DB.groups.filter(g => g.program_id === pr.id && (isDriver(pr.id) || iCoach(g.id)));
    h += `<section class="prog"><div class="row"><div><h2>${esc(pr.name)}</h2><p class="mute small">${ROLE[role]}${pr.start_date ? ` · ${esc(niceY(pr.start_date))} – ${esc(niceY(pr.end_date))}` : ""}</p></div>
      <div class="acts0">${isDriver(pr.id) ? `<a class="btn sm" href="#/p/${pr.id}">Manage</a>` : ""}<button class="btn sm go" data-act="newGroup" data-pid="${pr.id}">New grid</button></div></div>
      <div class="gcards">${gs.map(gcard).join("") || `<p class="mute">No grids yet.</p>`}</div></section>`;
  }
  view.innerHTML = h;
}
function gcard(g) {
  const n = playersOf(g.id).length, nx = sessionsOf(g.id).find(s => s.date >= today() && s.status !== "cancelled");
  return `<a class="gcard" href="#/g/${g.id}"><h3>${esc(g.name)}</h3>
    <p>${gridTags(g)}</p>
    <p class="mute small">${n}/${g.max_players} players · ${coachesOf(g.id).map(nameOf).map(esc).join(", ") || "no coach yet"}</p>
    <p class="small">${nx ? `Next: ${esc(when(nx.date))} ${esc(nx.start_time)} · ${KINDS[nx.kind]}` : "No upcoming sessions"}</p></a>`;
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
function programScreen(pid) {
  const pr = program(pid); if (!pr) return notFound();
  const drv = isDriver(pid), members = DB.program_members.filter(m => m.program_id === pid);
  const gs = DB.groups.filter(g => g.program_id === pid);
  const inv = DB.invites.filter(i => i.program_id === pid && !i.accepted_at);
  let h = `${back("#/groups", "Grids")}<div class="row"><div><h1>${esc(pr.name)}</h1><p class="mute">${pr.start_date ? `${esc(niceY(pr.start_date))} – ${esc(niceY(pr.end_date))}` : "No dates set"}${pr.description ? " · " + esc(pr.description) : ""}</p></div>
    ${drv ? `<button class="btn sm" data-act="editProgram" data-pid="${pid}">Edit</button>` : ""}</div>`;
  h += `<section class="panel"><div class="row"><h2>Grids</h2><button class="btn sm go" data-act="newGroup" data-pid="${pid}">New grid</button></div><div class="gcards">${gs.map(gcard).join("") || `<p class="mute">No grids yet.</p>`}</div></section>`;
  h += `<section class="panel"><div class="row"><h2>People</h2>${drv ? `<button class="btn sm go" data-act="invite" data-pid="${pid}">Invite</button>` : ""}</div>
    <ul class="plist">${members.sort((a, b) => a.role.localeCompare(b.role) || nameOf(a.user_id).localeCompare(nameOf(b.user_id))).map(m => {
      const theirs = gs.filter(g => coachesOf(g.id).includes(m.user_id)).map(g => g.name);
      const canRelease = drv && m.user_id !== ME.id && (isAdmin() || m.role === "coach");
      return `<li><span class="av">${esc(initials(m.user_id))}</span><span class="grow"><b>${esc(nameOf(m.user_id))}</b><small>${ROLE[m.role]}${theirs.length ? " · " + theirs.map(esc).join(", ") : ""}${prof(m.user_id).phone ? ` · <a href="tel:${esc(prof(m.user_id).phone)}">${esc(prof(m.user_id).phone)}</a>` : ""}</small></span>
        ${canRelease ? `<button class="btn sm" data-act="release" data-id="${m.id}">Release</button>` : ""}</li>`;
    }).join("") || `<li class="mute">Nobody yet. Invite a driver and coaches.</li>`}</ul>
    ${inv.length && drv ? `<h3 class="sh3">Invited, not signed in yet</h3><ul class="plist">${inv.map(i => `<li><span class="av ghost">@</span><span class="grow"><b>${esc(i.email)}</b><small>${ROLE[i.role]}${i.group_id && group(i.group_id) ? " · " + esc(group(i.group_id).name) : ""}</small></span>${isAdmin() || i.role === "coach" ? `<button class="btn sm" data-act="uninvite" data-id="${i.id}">Cancel</button>` : ""}</li>`).join("")}</ul>` : ""}
    ${drv ? `<p class="mute small">Invited people sign in with the same email and join automatically.</p>` : ""}</section>`;
  view.innerHTML = h;
}
function programForm(p) {
  p = p || { name: "", description: "", start_date: today(), end_date: addDays(today(), 56) };
  return `<form id="pf">${dhead(p.id ? "Edit programme" : "New programme", "A camp, league or term, with its own grids, coaches and chat.")}
    <label class="l" for="pn">Name</label><input id="pn" required maxlength="80" value="${esc(p.name)}" placeholder="e.g. Winter MCFC Program TNA">
    <div class="row2"><div><label class="l" for="ps">Starts</label><input id="ps" type="date" value="${esc(p.start_date || "")}"></div><div><label class="l" for="pe">Ends</label><input id="pe" type="date" value="${esc(p.end_date || "")}"></div></div>
    <label class="l" for="pdsc">About (optional)</label><input id="pdsc" maxlength="140" value="${esc(p.description)}">
    <div class="acts"><button class="btn go">${p.id ? "Save" : "Create"}</button>${p.id && isAdmin() ? `<button type="button" class="btn danger" data-act="delProgram" data-pid="${p.id}">Delete programme</button>` : ""}</div></form>`;
}

// ---------- group ----------
function groupScreen(gid, tab = "sessions") {
  const g = group(gid); if (!g) return notFound();
  const pr = program(g.program_id) || {}, ed = canEdit(gid);
  const n = playersOf(gid).length;
  let h = `${back("#/groups", pr.name || "Grids")}<div class="ghead"><h1>${esc(g.name)}</h1>
    <p>${gridTags(g)}${tag(`${n}/${g.max_players} players`)}</p></div>
    <nav class="seg3">${[["sessions", "Sessions"], ["players", "Players"], ["info", "Info"]].map(([k, l]) => `<a href="#/g/${gid}/${k}" aria-current="${tab === k}">${l}</a>`).join("")}</nav>`;
  if (tab === "players") {
    const ps = playersOf(gid);
    h += `<div class="acts">${ed ? `<button class="btn go" data-act="csv" data-gid="${gid}">Upload CSV</button><button class="btn" data-act="addPlayer" data-gid="${gid}">Add player</button>` : ""}</div>
      ${n > g.max_players ? `<p class="warn">${n} players, over the maximum of ${g.max_players}.</p>` : ""}
      ${ps.length ? `<ul class="plist">${ps.map(p => {
        const done = sessionsOf(gid).filter(s => s.status === "done"), came = done.filter(s => (s.attendance || {})[p.id]).length;
        const notes = DB.player_notes.filter(x => x.player_id === p.id).length;
        return `<li><a class="grow pl" href="#/pl/${p.id}"><span class="av ${p.gender}">${esc(p.full_name.split(" ").map(w => w[0]).join("").slice(0, 2))}</span><span class="grow"><b>${esc(p.full_name)}</b><small>${PGENDER[p.gender]} · came ${came}/${done.length}${notes ? ` · ${notes} note${notes > 1 ? "s" : ""}` : ""}</small></span><span class="chev">›</span></a></li>`;
      }).join("")}</ul>` : empty("No players yet. Upload a CSV file with each player's full name and gender, or add them one by one.", ed ? `<div class="acts"><button class="btn go" data-act="addPlayer" data-gid="${gid}">Add a player</button><button class="btn" data-act="csvTemplate">Download sample CSV</button></div>` : "")}`;
  } else if (tab === "info") {
    const cs = coachesOf(gid), drv = isDriver(g.program_id);
    const pool = DB.program_members.filter(m => m.program_id === g.program_id && !cs.includes(m.user_id));
    h += `<section class="panel"><dl class="dl"><dt>Programme</dt><dd>${esc(pr.name)}</dd><dt>Ages</dt><dd>${esc(ageText(g))}</dd>${g.grade ? `<dt>Grade</dt><dd>${esc(g.grade)}</dd>` : ""}<dt>Players</dt><dd>${GENDERS[g.gender]}, up to ${g.max_players}</dd><dt>Level</dt><dd>${cap(g.level)}</dd><dt>Venue</dt><dd>${esc(g.venue) || "–"}</dd></dl>
      ${ed ? `<div class="acts"><button class="btn" data-act="editGroup" data-gid="${gid}">Edit</button></div>` : ""}</section>
      <section class="panel"><h2>Coaches</h2><ul class="plist">${cs.map(u => `<li><span class="av">${esc(initials(u))}</span><span class="grow"><b>${esc(nameOf(u))}</b><small>${esc(prof(u).email)}</small></span>${drv ? `<button class="btn sm" data-act="unassign" data-gid="${gid}" data-uid="${u}">Remove</button>` : ""}</li>`).join("") || `<li class="mute">No coach yet.</li>`}</ul>
      ${drv && pool.length ? `<div class="row2 mt"><select id="addC">${pool.map(m => `<option value="${m.user_id}">${esc(nameOf(m.user_id))} (${ROLE[m.role]})</option>`).join("")}</select><button class="btn" data-act="assign" data-gid="${gid}">Add coach</button></div>` : ""}
      ${drv ? `<p class="mute small">To add someone new, invite them from the <a href="#/p/${g.program_id}">programme page</a>.</p>` : ""}</section>
      ${drv ? `<div class="acts"><button class="btn danger" data-act="delGroup" data-gid="${gid}">Delete grid</button></div>` : ""}`;
  } else {
    const ss = sessionsOf(gid), t = today();
    const up = ss.filter(s => s.date >= t), past = ss.filter(s => s.date < t).reverse();
    const done = ss.filter(s => s.status === "done").length, all = ss.filter(s => s.status !== "cancelled").length;
    h += `<div class="acts">${isDriver(g.program_id) ? `<button class="btn go" data-act="calendar" data-gid="${gid}">Build calendar</button>` : ""}${ed ? `<button class="btn" data-act="addSession" data-gid="${gid}">Add one session</button>` : ""}</div>
      ${all ? `<div class="prog-bar" role="img" aria-label="${done} of ${all} sessions done"><i style="width:${Math.round(100 * done / all)}%"></i></div><p class="mute small">${done} of ${all} sessions done</p>` : ""}
      ${!ss.length ? empty(isDriver(g.program_id) ? "No sessions yet. Build the calendar: dates, days, time and number of sessions." : "No sessions yet. Your driver builds the calendar, or add a session yourself.") : ""}
      ${up.length ? `<h2 class="sh">Upcoming</h2>${up.map(s => sessionRow(s, false)).join("")}` : ""}
      ${past.length ? `<h2 class="sh">Past</h2>${past.map(s => sessionRow(s, false)).join("")}` : ""}`;
  }
  view.innerHTML = h;
}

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
function sessionScreen(sid) {
  const s = DB.sessions.find(x => x.id === sid); if (!s) return notFound();
  const g = group(s.group_id) || {}, ed = canEdit(s.group_id), { n, of } = numberOf(s), ps = playersOf(s.group_id);
  const p = s.plan, att = s.attendance || {};
  let h = `${back(`#/g/${g.id}`, g.name || "Grid")}
    <div class="shead ${s.status}"><p class="mute small">${s.status === "cancelled" ? "Cancelled" : `Session ${n} of ${of}`} · ${esc(ageText(g))}${g.grade ? " · " + esc(g.grade) : ""} · ${GENDERS[g.gender] || ""}</p>
    <h1>${esc(nice(s.date))}${s.start_time ? ` · ${esc(s.start_time)}${s.end_time ? "–" + esc(s.end_time) : ""}` : ""}</h1>
    ${ed ? chips("kind", KINDS, s.kind) : `<p>${tag(KINDS[s.kind])}</p>`}
    <p class="small"><span class="st ${s.status}">${STATUS[s.status]}</span>${ed ? ` <button class="lnk" data-act="editTime" data-sid="${sid}">Change date or time</button>` : ""}</p></div>`;

  // plan
  h += `<section class="panel"><div class="row"><h2>Plan</h2>${p ? `<span class="mute small">${planMinutes(p)} min</span>` : ""}</div>`;
  if (!p || !(p.warm.length + p.core.length)) {
    h += ed ? `<p class="mute">Build the plan in one tap, choose drills from the library, or upload a photo or PDF of a written plan.</p>
      <div class="row2"><div><label class="l" for="ptopic">Life skill</label><select id="ptopic">${opts(Object.fromEntries(TOPICS.map(t => [t, t])), (p || {}).topic || "Teamwork")}</select></div>
      <div><label class="l" for="ptheme">Football theme</label><select id="ptheme">${opts(Object.fromEntries(K.themes.map(t => [t, t])), (p || {}).theme || "Ball Mastery")}</select></div></div>
      <div class="choice"><button data-act="fullPlan" data-sid="${sid}"><b>Full plan</b><span>Warm-up, core activities, reflection and takeaway, picked for ${esc(planAge(g.age_group) === "U13" ? "U13 and older" : AGE_LABEL[planAge(g.age_group)])}.</span></button>
      <button data-act="pickPlan" data-sid="${sid}"><b>Pick from library</b><span>Start empty and add the drills you want.</span></button></div>` : `<p class="mute">No plan yet.</p>`;
  } else {
    const block = (key, label, cls) => `<div class="blk ${cls}"><div class="bh"><h3>${label}</h3>${ed ? `<button class="btn sm" data-act="addAct" data-sid="${sid}" data-slot="${key}">+ Add</button>` : ""}</div>
      ${(p[key] || []).map((it, i) => `<div class="it"><button class="lnk grow" data-act="showAct" data-id="${esc(it.id)}">${esc(it.title)}</button>
        ${ed ? `<span class="mins"><button class="btn sm" data-act="mins" data-sid="${sid}" data-slot="${key}" data-i="${i}" data-d="-5" aria-label="5 minutes less">−</button><output>${it.min}′</output><button class="btn sm" data-act="mins" data-sid="${sid}" data-slot="${key}" data-i="${i}" data-d="5" aria-label="5 minutes more">+</button>
        <button class="btn sm" data-act="swap" data-sid="${sid}" data-slot="${key}" data-i="${i}" title="Swap for another">↻</button><button class="btn sm" data-act="rmAct" data-sid="${sid}" data-slot="${key}" data-i="${i}" aria-label="Remove">×</button></span>` : `<span>${it.min}′</span>`}</div>`).join("") || `<p class="mute small">Nothing here yet.</p>`}</div>`;
    h += `<p class="small">${tag(p.topic)}${tag(p.theme, "k")}${ed ? ` <button class="lnk" data-act="replan" data-sid="${sid}">Change topic or start again</button>` : ""}</p>
      ${block("warm", "1 · Warm-up and connection", "w")}${block("core", "2 · Core activity", "c")}
      <div class="blk r"><div class="bh"><h3>3 · Reflection</h3><span>${p.refMin}′</span></div><ul>${(p.questions || []).map(q => `<li>${esc(q)}</li>`).join("")}</ul></div>
      <div class="blk t"><div class="bh"><h3>4 · Takeaway</h3><span>${p.closeMin}′</span></div><p class="take">“${esc(p.takeaway)}”</p></div>`;
  }
  const files = s.attachments || [];
  h += `<h3 class="sh3">Plan photos and PDFs</h3><div class="files">${files.map((f, i) => `<div class="fbox">${fileView(f)}${ed ? `<button class="x sm" data-act="rmFile" data-sid="${sid}" data-i="${i}" aria-label="Remove ${esc(f.name)}">×</button>` : ""}</div>`).join("")}
    ${ed ? `<label class="upl"><input type="file" accept="image/*,application/pdf" multiple data-act="planFiles" data-sid="${sid}"><span>+ Photo or PDF</span></label>` : ""}</div>
    ${!files.length && !ed ? `<p class="mute small">None.</p>` : ""}</section>`;

  // attendance
  const here = ps.filter(x => att[x.id]).length;
  h += `<section class="panel"><div class="row"><h2>Attendance</h2><span class="big">${here}<small>/${ps.length}</small></span></div>
    ${ps.length ? `${ed ? `<div class="acts0"><button class="btn sm" data-act="allHere" data-sid="${sid}">Everyone here</button><button class="btn sm" data-act="noneHere" data-sid="${sid}">Clear</button></div>` : ""}
    <ul class="att">${ps.map(x => {
      const note = DB.player_notes.find(nt => nt.player_id === x.id && nt.date === s.date);
      return `<li><label><input type="checkbox" data-act="mark" data-sid="${sid}" data-pid="${x.id}" ${att[x.id] ? "checked" : ""} ${ed ? "" : "disabled"}><span>${esc(x.full_name)}</span></label>
        ${ed ? `<button class="nb ${note ? "has" : ""}" data-act="pnote" data-sid="${sid}" data-pid="${x.id}" aria-label="Note on ${esc(x.full_name)}" title="${note ? esc(note.note) : "Add a note"}">${note ? "✎ Note" : "+ Note"}</button>` : ""}</li>`;
    }).join("")}</ul>` : empty(`No players in this grid yet.`, ed ? `<a class="btn" href="#/g/${g.id}/players">Add players</a>` : "")}</section>`;

  // notes + finish
  h += `<section class="panel"><h2>Session notes</h2>${ed ? `<textarea id="snotes" data-sid="${sid}" placeholder="What went well, what to change next time">${esc(s.notes)}</textarea>` : `<p>${esc(s.notes) || "–"}</p>`}
    ${ed ? `<div class="acts">${s.status === "done" || s.status === "cancelled" ? `<button class="btn" data-act="status" data-sid="${sid}" data-v="${hasPlan(s) ? "planned" : "unplanned"}">Reopen</button>` : `<button class="btn go" data-act="status" data-sid="${sid}" data-v="done">Mark as done</button><button class="btn" data-act="status" data-sid="${sid}" data-v="cancelled">Cancel session</button>`}
    <button class="btn" data-act="sharePlan" data-sid="${sid}">Share plan</button><button class="btn danger" data-act="delSession" data-sid="${sid}">Delete</button></div>` : ""}</section>`;
  view.innerHTML = h;
  fillFiles(view);
  const ta = $("#snotes"); if (ta) ta.onchange = () => save("sessions", sid, { notes: ta.value });
}
const planOf = s => JSON.parse(JSON.stringify(s.plan || newPlan(s, false)));
async function setPlan(s, p) {
  const patch = { plan: p }; if (s.status === "unplanned") patch.status = "planned";
  await save("sessions", s.id, patch); render();
}

// ---------- player ----------
function playerScreen(id) {
  const p = DB.players.find(x => x.id === id); if (!p) return notFound();
  const g = group(p.group_id) || {}, ed = canEdit(p.group_id);
  const done = sessionsOf(p.group_id).filter(s => s.status === "done"), came = done.filter(s => (s.attendance || {})[p.id]);
  const notes = DB.player_notes.filter(x => x.player_id === id).sort((a, b) => b.date.localeCompare(a.date) || b.created_at.localeCompare(a.created_at));
  view.innerHTML = `${back(`#/g/${g.id}/players`, g.name || "Players")}<div class="row"><div><h1>${esc(p.full_name)}</h1><p class="mute">${PGENDER[p.gender]} · ${esc(g.name)}</p></div>${ed ? `<button class="btn sm" data-act="editPlayer" data-id="${id}">Edit</button>` : ""}</div>
    <div class="kpis"><div class="kpi"><b>${came.length}<small>/${done.length}</small></b><span>sessions attended</span></div><div class="kpi"><b>${done.length ? Math.round(100 * came.length / done.length) + "%" : "–"}</b><span>attendance</span></div><div class="kpi"><b>${notes.length}</b><span>notes</span></div></div>
    <section class="panel"><h2>Notes</h2>${ed ? `<form id="nf" class="nf"><div class="row2"><input type="date" id="nd" value="${today()}" required><span></span></div><textarea id="nt" required placeholder="How did ${esc(p.full_name.split(" ")[0])} do today?"></textarea><div class="acts"><button class="btn go">Add note</button></div></form>` : ""}
    <ul class="notes">${notes.map(n => `<li><small>${esc(nice(n.date))} · ${esc(nameOf(n.author_id))}</small><p>${esc(n.note)}</p>${ed ? `<button class="lnk" data-act="delNote" data-id="${n.id}">Delete</button>` : ""}</li>`).join("") || `<li class="mute">No notes yet.</li>`}</ul></section>
    <section class="panel"><h2>Attendance</h2><div class="dots">${done.map(s => `<a href="#/s/${s.id}" class="dot ${(s.attendance || {})[p.id] ? "on" : ""}" title="${esc(nice(s.date))}: ${(s.attendance || {})[p.id] ? "here" : "absent"}"></a>`).join("") || `<span class="mute">No sessions done yet.</span>`}</div></section>`;
  const f = $("#nf"); if (f) f.onsubmit = async e => { e.preventDefault(); await add("player_notes", { player_id: id, group_id: p.group_id, date: $("#nd").value, note: $("#nt").value.trim(), author_id: ME.id }); toast("Note saved"); render(); };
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
let LQ = { q: "", age: "", theme: "", mine: false };
function libraryScreen() {
  const list = filterActs(LQ);
  view.innerHTML = `<div class="row"><h1>Library</h1><button class="btn go" data-act="newLib">Add to library</button></div>
    <p class="mute">${BUILT.length} Khelum drills and games${DB.library_items.length ? ` and ${DB.library_items.length} added by coaches` : ""}. Use them in any session plan.</p>
    ${libBar(LQ)}<div class="libgrid" id="lg">${list.map(a => libCard(a)).join("") || empty("Nothing matches.")}</div>`;
  bindLibBar(LQ, () => { $("#lg").innerHTML = filterActs(LQ).map(a => libCard(a)).join("") || empty("Nothing matches."); });
}
const libBar = f => `<div class="libbar"><input type="search" id="lq" placeholder="Search drills" value="${esc(f.q)}" aria-label="Search">
  <select id="la" aria-label="Age">${opts({ "": "All ages", U8: "U8", U10: "U10", U12: "U11–U12", U13: "U13+" }, f.age)}</select>
  <select id="lt" aria-label="Theme">${opts({ "": "All themes", ...Object.fromEntries(K.themes.map(t => [t, t])) }, f.theme)}</select>
  <label class="check"><input type="checkbox" id="lm" ${f.mine ? "checked" : ""}> Added by coaches</label></div>`;
function bindLibBar(f, cb, root = document) {
  const upd = () => { Object.assign(f, { q: $("#lq", root).value, age: $("#la", root).value, theme: $("#lt", root).value, mine: $("#lm", root).checked }); cb(); };
  ["#lq", "#la", "#lt", "#lm"].forEach(s => $(s, root).addEventListener("input", upd));
}
function filterActs(f) {
  const q = f.q.trim().toLowerCase();
  return allActs().filter(a => (!f.age || a.ages.includes(f.age)) && (!f.theme || a.categories.includes(f.theme)) && (!f.mine || a.custom)
    && (!q || [a.title, a.kind, ...a.categories, ...a.instructions].join(" ").toLowerCase().includes(q)));
}
function libCard(a, pick) {
  const img = a.images[0] ? `<img src="${esc(a.images[0])}" alt="" loading="lazy">` : (a.files || []).find(f => /^image\//.test(f.type)) ? `<img data-file="${esc(a.files.find(f => /^image\//.test(f.type)).path)}" alt="" loading="lazy">` : `<div class="noimg">${esc(a.kind)}</div>`;
  return `<button class="lib" data-act="${pick ? "pickAct" : "showAct"}" data-id="${esc(a.id)}">${img}<h3>${esc(a.title)}</h3>
    <p class="small mute">${esc(a.kind)} · ${a.minutes || (a.durations || [15])[0]} min · ${a.ages.map(x => AGE_LABEL[x] || x).join(", ")}</p>
    <p>${a.categories.slice(0, 2).map(c => tag(c)).join("")}${a.custom ? tag("Coach upload", "k") : ""}</p></button>`;
}
function actDetail(a) {
  const own = a.custom && (a.row.created_by === ME.id || isAdmin());
  return `${dhead(a.title, `${esc(a.kind)} · ${a.minutes || ""} min${a.custom ? ` · added by ${esc(nameOf(a.row.created_by))}` : ""}`)}
    ${a.images.map(src => `<img class="dimg" src="${esc(src)}" alt="Set-up diagram for ${esc(a.title)}">`).join("")}
    ${(a.files || []).length ? `<div class="files">${a.files.map(f => `<div class="fbox">${fileView(f, true)}</div>`).join("")}</div>` : ""}
    <p>${a.ages.map(x => tag(AGE_LABEL[x] || x)).join("")}${a.categories.map(c => tag(c, "k")).join("")}</p>
    ${a.equipment.length ? `<h4>Equipment</h4><p>${a.equipment.map(esc).join(", ")}</p>` : ""}
    ${a.instructions.length ? `<h4>How it works</h4><ol>${a.instructions.map(x => `<li>${esc(x)}</li>`).join("")}</ol>` : ""}
    ${a.coaching.length ? `<h4>Coaching points</h4><ul>${a.coaching.map(x => `<li>${esc(x)}</li>`).join("")}</ul>` : ""}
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
  view.innerHTML = `<h1>Chat</h1><p class="mute">One chat per programme, for everyone in it.</p>${progs.map(p => `<a class="srow" href="#/chat/${p.id}"><span class="what"><b>${esc(p.name)}</b><small>${DB.program_members.filter(m => m.program_id === p.id).length} people</small></span><span class="chev">›</span></a>`).join("") || empty("You are not in a programme yet.")}`;
}
async function chatScreen(pid) {
  const pr = program(pid); if (!pr) return notFound();
  const multi = myPrograms().length > 1;
  view.innerHTML = `<div class="chat">${multi ? back("#/chat", "Chats") : ""}<div class="row"><h1>${esc(pr.name)}</h1><span class="mute small">${DB.program_members.filter(m => m.program_id === pid).length} people</span></div>
    <div class="msgs" id="msgs" aria-live="polite"><p class="mute">Loading…</p></div>
    <form class="composer" id="cmp"><label class="att1" title="Attach a photo, PDF or video"><input type="file" id="cfile" accept="image/*,video/*,application/pdf"><span aria-hidden="true">＋</span><span class="sr">Attach</span></label>
      <textarea id="ctext" rows="1" placeholder="Message" aria-label="Message"></textarea><button class="btn go" id="csend">Send</button></form><p class="small mute" id="cpend"></p></div>`;
  let msgs = [];
  const box = $("#msgs");
  const draw = () => {
    let last = "";
    box.innerHTML = msgs.map(m => {
      const day = ds(new Date(m.created_at)), mine = m.user_id === ME.id;
      const sep = day !== last ? `<p class="day">${esc(when(day))}</p>` : ""; last = day;
      return `${sep}<div class="msg ${mine ? "me" : ""}">${mine ? "" : `<span class="av">${esc(initials(m.user_id))}</span>`}<div class="bub">${mine ? "" : `<b>${esc(nameOf(m.user_id))}</b>`}
        ${m.file ? fileView(m.file) : ""}${m.body ? `<p>${esc(m.body).replace(/(https?:\/\/[^\s<]+)/g, '<a href="$1" target="_blank" rel="noopener">$1</a>')}</p>` : ""}<small>${hm(m.created_at)}${mine || isDriver(pid) ? ` · <button class="lnk" data-act="delMsg" data-id="${m.id}">Delete</button>` : ""}</small></div></div>`;
    }).join("") || `<p class="mute">No messages yet. Say hello.</p>`;
    box.scrollTop = box.scrollHeight;
    fillFiles(box).then(() => $$("img,video", box).forEach(m => m.addEventListener(m.tagName === "IMG" ? "load" : "loadedmetadata", () => { box.scrollTop = box.scrollHeight; }, { once: true })));
  };
  try { msgs = await API.chatList(pid); } catch (e) { box.innerHTML = `<p class="warn">${esc(e.message || "Chat needs a connection.")}</p>`; }
  if (ROUTE[0] !== "chat") return;
  draw();
  if (chatOff) chatOff();
  chatOff = API.chatSubscribe(pid, m => { if (!msgs.some(x => x.id === m.id)) { msgs.push(m); draw(); } });
  chatScreen.del = id => { msgs = msgs.filter(m => m.id !== id); draw(); };
  const fileIn = $("#cfile"), ta = $("#ctext");
  fileIn.onchange = () => { $("#cpend").textContent = fileIn.files[0] ? `Attached: ${fileIn.files[0].name} (${sizeOf(fileIn.files[0].size)})` : ""; };
  ta.onkeydown = e => { if (e.key === "Enter" && !e.shiftKey && !matchMedia("(pointer:coarse)").matches) { e.preventDefault(); $("#cmp").requestSubmit(); } };
  $("#cmp").onsubmit = async e => {
    e.preventDefault();
    const body = ta.value.trim(); if (!body && !fileIn.files.length) return;
    $("#csend").disabled = true;
    try {
      let file = null;
      if (fileIn.files.length) { const up = await uploadFiles(fileIn, `programs/${pid}/chat`, RX_MEDIA); if (!up.length) throw new Error(""); file = up[0]; }
      const m = await API.chatSend({ program_id: pid, body, file });
      if (!msgs.some(x => x.id === m.id)) msgs.push(m);
      ta.value = ""; $("#cpend").textContent = ""; draw();
    } catch (err) { if (err.message) toast(err.message); }
    $("#csend").disabled = false;
  };
}

// ---------- me ----------
function meScreen() {
  const p = myProfile(), roles = myPrograms().map(pr => `${esc(pr.name)}: ${ROLE[roleIn(pr.id)]}`);
  const url = location.href.split("#")[0];
  view.innerHTML = `<h1>Me</h1>
    <section class="panel"><form id="mf"><label class="l" for="mn">Name</label><input id="mn" value="${esc(p.full_name)}" required>
      <label class="l" for="mp">Phone</label><input id="mp" type="tel" value="${esc(p.phone)}">
      <p class="mute small">Signed in as ${esc(p.email || ME.email)}${isAdmin() ? " · Admin" : ""}</p>
      ${roles.length ? `<p class="small">${roles.join("<br>")}</p>` : ""}
      <div class="acts"><button class="btn go">Save</button><button type="button" class="btn" data-act="signOut">${API.mode === "demo" ? "Switch person" : "Sign out"}</button></div></form></section>
    ${API.mode === "live" ? `<section class="panel"><h2>Password</h2><form id="pwf"><p class="mute small">Set a password so you can sign in without waiting for an email.</p>
      <label class="l" for="np">New password (at least 8 characters)</label><input id="np" type="password" autocomplete="new-password" minlength="8" required>
      <div class="acts"><button class="btn">Save password</button></div></form></section>` : ""}
    <section class="panel"><h2>Share Khelum Huddle</h2><p class="mute">Coaches open this link on their phone, then add it to the home screen. It works offline once opened.</p>
      <div class="qr" id="qr"></div><p class="small"><a href="${esc(url)}">${esc(url)}</a></p>
      <div class="acts"><button class="btn" data-act="shareApp">Share link</button></div>
      <details><summary>How to install on a phone</summary><ul class="small"><li>Android (Chrome): menu ⋮ → Add to Home screen.</li><li>iPhone (Safari): Share → Add to Home Screen.</li></ul></details></section>
    <section class="panel"><h2>Session guide</h2><p class="mute">Every Khelum session has four parts.</p><ol>${K.flow.map(f => `<li>${esc(f)}</li>`).join("")}</ol>
      <details><summary>What each age group works on</summary>${K.ages.map(a => `<h4>${esc(a.label)} · ${esc(a.years)}</h4><p class="small"><b>${esc(a.focus)}.</b> ${a.outcomes.map(esc).join(" ")}</p>`).join("")}</details></section>
    ${API.mode === "demo" ? `<section class="panel"><h2>Demo mode</h2><p class="mute">Everything is saved on this device only. Set up Supabase to share data between coaches (see supabase/SETUP.md).</p><div class="acts"><button class="btn danger" data-act="resetDemo">Reset demo data</button></div></section>` : ""}
    <footer class="foot">${partners()}<p>Khelum Huddle</p></footer>`;
  const pwf = $("#pwf"); if (pwf) pwf.onsubmit = async e => { e.preventDefault(); try { await API.setPassword($("#np").value); $("#np").value = ""; toast("Password saved"); } catch (err) { toast(err.message || String(err)); } };
  $("#mf").onsubmit = async e => { e.preventDefault(); await save("profiles", ME.id, { full_name: $("#mn").value.trim(), phone: $("#mp").value.trim() }); toast("Saved"); };
  try { const q = window.qrcode(0, "L"); q.addData(url); q.make(); $("#qr").innerHTML = q.createImgTag(5, 8, "QR code for the Khelum Huddle link"); } catch { $("#qr").remove(); }
}

function notFound() { view.innerHTML = empty("This page is not available. It may have been removed, or you may not have access.", `<a class="btn" href="#/home">Home</a>`); }

// ================= actions =================
const A = {
  close: closeModal,
  async demoAs(el) { await API.signInAs(el.dataset.id); await start(); },
  async reload() { await refresh(true); render(); toast("Up to date"); },
  async signOut() { if (API.mode !== "demo" && API.pending() && !confirmAsk(`${API.pending()} changes have not reached the server yet. Sign out anyway?`)) return; await API.signOut(); ME = null; location.hash = ""; await start(); },
  async resetDemo() { if (!confirmAsk("Reset all demo data on this device?")) return; API.reset(); location.hash = ""; location.reload(); },
  async shareApp() { const url = location.href.split("#")[0]; if (navigator.share) navigator.share({ title: "Khelum Huddle", url }).catch(() => {}); else { await navigator.clipboard.writeText(url); toast("Link copied"); } },
  range(el) { RANGE = el.dataset.v; render(); },

  newProgram() {
    modal(programForm(), d => $("#pf", d).onsubmit = async e => {
      e.preventDefault(); const r = await add("programs", { name: $("#pn", d).value.trim(), description: $("#pdsc", d).value.trim(), start_date: $("#ps", d).value || null, end_date: $("#pe", d).value || null });
      closeModal(); toast("Programme created. Now invite a driver and coaches."); go(`#/p/${r.id}`);
    });
  },
  editProgram(el) {
    const p = program(el.dataset.pid);
    modal(programForm(p), d => $("#pf", d).onsubmit = async e => {
      e.preventDefault(); await save("programs", p.id, { name: $("#pn", d).value.trim(), description: $("#pdsc", d).value.trim(), start_date: $("#ps", d).value || null, end_date: $("#pe", d).value || null });
      closeModal(); render();
    });
  },
  async delProgram(el) { if (!confirmAsk("Delete this programme with all its grids, players, sessions and chat? This cannot be undone.")) return; await del("programs", el.dataset.pid); closeModal(); go("#/groups"); },
  invite(el) {
    const pid = el.dataset.pid, gs = DB.groups.filter(g => g.program_id === pid);
    modal(`<form id="if">${dhead("Invite", esc(program(pid).name))}
      <label class="l" for="ie">Email</label><input id="ie" type="email" required placeholder="coach@example.org">
      <label class="l">Role</label>${isAdmin() ? chips("role", { coach: "Grid coach", driver: "Driver" }, "coach") : `<p>Grid coach</p>`}
      <label class="l" for="ig">Grid (optional)</label><select id="ig"><option value="">No grid yet</option>${gs.map(g => `<option value="${g.id}">${esc(g.name)}</option>`).join("")}</select>
      <p class="mute small">They sign in to Khelum Huddle with this email and join right away. Send them the app link from the Me tab.</p>
      <div class="acts"><button class="btn go">Invite</button></div></form>`, d => $("#if", d).onsubmit = async e => {
      e.preventDefault();
      const email = $("#ie", d).value.trim().toLowerCase(), role = isAdmin() ? chipVal(d, "role") : "coach", gid = $("#ig", d).value || null;
      const known = DB.profiles.find(p => (p.email || "").toLowerCase() === email);
      const member = known && DB.program_members.find(m => m.program_id === pid && m.user_id === known.id);
      if (member && gid && role === "coach") { await add("group_coaches", { group_id: gid, user_id: known.id }); }
      else await add("invites", { email, program_id: pid, role, group_id: gid });
      if (API.mode === "demo") await refresh(true);
      closeModal(); toast(`Invited ${email}`); render();
    });
  },
  async uninvite(el) { await del("invites", el.dataset.id); render(); },
  async release(el) {
    const m = DB.program_members.find(x => x.id === el.dataset.id);
    if (!confirmAsk(`Release ${nameOf(m.user_id)} from this programme? They lose access to its grids and chat.`)) return;
    await del("program_members", m.id); await refresh(true); render(); toast("Released");
  },
  async assign(el) { await add("group_coaches", { group_id: el.dataset.gid, user_id: $("#addC").value }); render(); },
  async unassign(el) {
    const c = DB.group_coaches.find(x => x.group_id === el.dataset.gid && x.user_id === el.dataset.uid);
    if (c && confirmAsk(`Remove ${nameOf(c.user_id)} from this grid?`)) { await del("group_coaches", c.id); render(); }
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
    if (v === "cancelled" && !confirmAsk("Cancel this session?")) return;
    if (v === "done" && !present(s) && playersOf(s.group_id).length && !confirmAsk("No attendance marked. Mark as done anyway?")) return;
    await save("sessions", s.id, { status: v }); toast(v === "done" ? "Session done. Well coached!" : STATUS[v]); render();
  },
  async delSession(el) { const s = DB.sessions.find(x => x.id === el.dataset.sid); if (!confirmAsk("Delete this session?")) return; await del("sessions", s.id); go(`#/g/${s.group_id}`); },
  async fullPlan(el) { const s = DB.sessions.find(x => x.id === el.dataset.sid); const p = newPlan({ ...s, plan: { topic: $("#ptopic").value, theme: $("#ptheme").value } }, true); await setPlan(s, p); },
  async pickPlan(el) { const s = DB.sessions.find(x => x.id === el.dataset.sid); const p = newPlan({ ...s, plan: { topic: $("#ptopic").value, theme: $("#ptheme").value } }, false); await save("sessions", s.id, { plan: p }); render(); A.addAct({ dataset: { sid: s.id, slot: "warm" } }); },
  replan(el) {
    const s = DB.sessions.find(x => x.id === el.dataset.sid), p = s.plan || {};
    modal(`<form id="rf">${dhead("Topic and plan")}<label class="l" for="rt">Life skill</label><select id="rt">${opts(Object.fromEntries(TOPICS.map(t => [t, t])), p.topic)}</select>
      <label class="l" for="rh">Football theme</label><select id="rh">${opts(Object.fromEntries(K.themes.map(t => [t, t])), p.theme)}</select>
      <label class="l" for="rl">Length</label><select id="rl">${opts({ 45: "45 min", 60: "60 min", 75: "75 min", 90: "90 min" }, String(p.length || 60))}</select>
      <div class="acts"><button class="btn go" name="keep">Keep my drills</button><button class="btn" name="full" value="1">Build a new full plan</button><button class="btn danger" name="clear" value="1">Clear plan</button></div></form>`, d => $("#rf", d).onsubmit = async e => {
      e.preventDefault(); const b = e.submitter && e.submitter.name, base = { ...s, plan: { topic: $("#rt", d).value, theme: $("#rh", d).value, length: +$("#rl", d).value } };
      let np;
      if (b === "clear") np = null;
      else if (b === "full") np = newPlan(base, true);
      else { np = planOf(s); Object.assign(np, base.plan); const t = newPlan(base, false); np.questions = t.questions; np.takeaway = t.takeaway; }
      closeModal(); if (np) await setPlan(s, np); else { await save("sessions", s.id, { plan: null, status: (s.attachments || []).length ? s.status : "unplanned" }); render(); }
    });
  },
  addAct(el) {
    const s = DB.sessions.find(x => x.id === el.dataset.sid), slot = el.dataset.slot, g = group(s.group_id);
    const age = planAge(g.age_group);
    const f = { q: "", age: agesOf(g).length === 1 ? age : "", theme: "", mine: false };
    modal(`${dhead(slot === "warm" ? "Add a warm-up" : "Add a core activity", f.age ? `Showing drills for ${age === "U13" ? "U13 and older" : AGE_LABEL[age]}. Tap one to add it.` : `For ${esc(ageText(g))}. Tap a drill to add it.`)}${libBar(f)}<div class="libgrid" id="pg"></div>`, d => {
      const draw = () => { const list = filterActs(f).filter(a => slot === "core" || ["Warm-up", "Fun Game"].includes(a.kind)); $("#pg", d).innerHTML = list.map(a => libCard(a, true)).join("") || empty("Nothing matches."); fillFiles(d); };
      bindLibBar(f, draw, d); draw();
      A.pickAct = async b => { const a = act(b.dataset.id), p = planOf(DB.sessions.find(x => x.id === s.id)); p[slot].push({ id: a.id, title: a.title, min: a.minutes || 10 }); closeModal(); await setPlan(s, p); toast(`${a.title} added`); };
    });
  },
  showAct(el) { const a = act(el.dataset.id); if (!a) return toast("This drill is no longer in the library"); modal(actDetail(a), fillFiles); },
  async mins(el) { const s = DB.sessions.find(x => x.id === el.dataset.sid), p = planOf(s), it = p[el.dataset.slot][+el.dataset.i]; it.min = Math.max(5, Math.min(60, it.min + +el.dataset.d)); await save("sessions", s.id, { plan: p }); render(); },
  async rmAct(el) { const s = DB.sessions.find(x => x.id === el.dataset.sid), p = planOf(s); p[el.dataset.slot].splice(+el.dataset.i, 1); await save("sessions", s.id, { plan: p }); render(); },
  async swap(el) {
    const s = DB.sessions.find(x => x.id === el.dataset.sid), p = planOf(s), slot = el.dataset.slot, i = +el.dataset.i, g = group(s.group_id);
    const used = [...p.warm, ...p.core].map(x => x.id), c = candidates(slot, { ...p, age: g.age_group }).find(a => !used.includes(a.id));
    if (!c) return toast("No other drill fits"); p[slot][i] = { id: c.id, title: c.title, min: p[slot][i].min }; await save("sessions", s.id, { plan: p }); render();
  },
  async rmFile(el) { const s = DB.sessions.find(x => x.id === el.dataset.sid), a = (s.attachments || []).slice(); a.splice(+el.dataset.i, 1); await save("sessions", s.id, { attachments: a }); render(); },
  async mark(el) { const s = DB.sessions.find(x => x.id === el.dataset.sid), a = { ...(s.attendance || {}) }; if (el.checked) a[el.dataset.pid] = true; else delete a[el.dataset.pid]; await save("sessions", s.id, { attendance: a }); const big = $(".big"); if (big) big.innerHTML = `${present(DB.sessions.find(x => x.id === s.id))}<small>/${playersOf(s.group_id).length}</small>`; },
  async allHere(el) { const s = DB.sessions.find(x => x.id === el.dataset.sid); await save("sessions", s.id, { attendance: Object.fromEntries(playersOf(s.group_id).map(p => [p.id, true])) }); render(); },
  async noneHere(el) { await save("sessions", el.dataset.sid, { attendance: {} }); render(); },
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
  async delNote(el) { if (!confirmAsk("Delete this note?")) return; await del("player_notes", el.dataset.id); closeModal(); render(); },
  sharePlan(el) {
    const s = DB.sessions.find(x => x.id === el.dataset.sid), g = group(s.group_id), p = s.plan;
    const lines = [`Khelum Huddle · ${g.name} · ${nice(s.date)} ${s.start_time} · ${KINDS[s.kind]}`];
    if (p) { lines.push(`Topic: ${p.topic} · Theme: ${p.theme}`, "", "1. Warm-up", ...p.warm.map(x => `  • ${x.title} (${x.min} min)`), "2. Core", ...p.core.map(x => `  • ${x.title} (${x.min} min)`), `3. Reflection (${p.refMin} min)`, ...(p.questions || []).map(q => `  • ${q}`), `4. Takeaway: "${p.takeaway}"`); }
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
  async rmPlayer(el) { const p = DB.players.find(x => x.id === el.dataset.id); if (!confirmAsk(`Remove ${p.full_name}? Their notes are kept with past sessions.`)) return; await save("players", p.id, { active: false }); closeModal(); go(`#/g/${p.group_id}/players`); },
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
  async delLib(el) { if (!confirmAsk("Remove this from the library? Plans that use it keep its name.")) return; await del("library_items", el.dataset.id); closeModal(); render(); },
  async delMsg(el) { if (!confirmAsk("Delete this message?")) return; try { await API.chatRemove(el.dataset.id); chatScreen.del(el.dataset.id); } catch (e) { toast(e.message); } },
};

document.addEventListener("click", e => {
  const chip = e.target.closest(".chip");
  if (chip) {
    const box = chip.closest("[data-chips]");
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
  if (el.dataset.act === "mark") A.mark(el);
  if (el.dataset.act === "planFiles") {
    const s = DB.sessions.find(x => x.id === el.dataset.sid), g = group(s.group_id);
    const up = await uploadFiles(el, `programs/${g.program_id}/sessions/${s.id}`, RX_PLAN);
    if (up.length) { const now = DB.sessions.find(x => x.id === s.id); await save("sessions", s.id, { attachments: [...(now.attachments || []), ...up], ...(now.status === "unplanned" ? { status: "planned" } : {}) }); render(); }
  }
});
$("#dlg").addEventListener("click", e => { if (e.target.id === "dlg") closeModal(); });

// ================= routing and start =================
function setNav() {
  const tab = { home: "home", groups: "groups", p: "groups", g: "groups", s: "groups", pl: "groups", lib: "lib", chat: "chat", me: "me" }[ROUTE[0]] || "home";
  $$("#tabs a").forEach(a => a.setAttribute("aria-current", a.dataset.tab === tab ? "page" : "false"));
}
function render() {
  if (!ME) return signInScreen();
  document.body.dataset.auth = "in";
  if (!myProfile().full_name) return nameScreen();
  ROUTE = location.hash.replace(/^#\/?/, "").split("/").filter(Boolean);
  if (ROUTE[0] !== "chat" && chatOff) { chatOff(); chatOff = null; }
  setNav(); syncPill();
  const [r, a, b] = ROUTE, y = window.scrollY, same = render.last === location.hash;
  ({ home: homeScreen, groups: groupsScreen, p: () => programScreen(a), g: () => groupScreen(a, b), s: () => sessionScreen(a), pl: () => playerScreen(a), lib: libraryScreen, chat: () => a ? chatScreen(a) : chatListScreen(), me: meScreen }[r] || homeScreen)();
  fillFiles(view);
  if (same) window.scrollTo(0, y); else window.scrollTo(0, 0);
  render.last = location.hash;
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
}
window.addEventListener("hashchange", render);
window.addEventListener("online", syncPill); window.addEventListener("offline", syncPill);
API.on(w => {
  if (w && w.error) toast(w.error, 6000);
  if (w === "sync") syncPill();
  if (w === "signedout") { ME = null; render(); }
  if (w === "signedin" && !ME) start();
});
document.addEventListener("visibilitychange", () => { if (!document.hidden && ME && API.mode === "live" && ROUTE[0] !== "chat") refresh(true).then(() => { if (!$("#dlg").open && !document.activeElement.matches("textarea,input")) render(); }); });
start();
})();
