{
const K = window.KHELUM, ACTS = window.KHELUM_ACTIVITIES || [], S = window.KStore;
const byId = Object.fromEntries(ACTS.map(a => [a.id, a]));
const $ = s => document.querySelector(s);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const ageOf = id => K.ages.find(a => a.id === id) || K.ages[1];
const LENGTHS = [45, 60, 75, 90];
const KIND_LABEL = { "Warm-up": "Warm-up", "Fun Game": "Fun game", "Technical": "Technical" };
const TOPICS = Object.keys(K.topics);
const DAYS = [1, 2, 3, 4, 5, 6, 0], DN = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const STATUS = { unplanned: "Not planned", planned: "Planned", done: "Done", cancelled: "Cancelled" };

// ---------- dates (local, never UTC) ----------
const ds = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const pd = s => { const [y, m, d] = String(s).split("-").map(Number); return new Date(y, (m || 1) - 1, d || 1); };
const today = () => ds(new Date());
const addDays = (s, n) => { const d = pd(s); d.setDate(d.getDate() + n); return ds(d); };
const monday = s => { const d = pd(s); return addDays(s, -((d.getDay() + 6) % 7)); };
const nice = s => { const d = pd(s); return `${DN[d.getDay()]} ${d.getDate()} ${MONTHS[d.getMonth()]}`; };
const daysBetween = (a, b) => Math.round((pd(b) - pd(a)) / 864e5);
const clock = iso => { const d = new Date(iso); return `${nice(ds(d))} at ${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`; };

function toast(msg) { const t = $("#toast"); t.textContent = msg; t.classList.add("on"); clearTimeout(toast.h); toast.h = setTimeout(() => t.classList.remove("on"), msg.length > 40 ? 4000 : 1800); }

// ---------- choosing activities ----------
function candidates(slot, p) {
  const young = ageOf(p.age).young, inTheme = a => a.categories.includes(p.theme);
  return ACTS.filter(a => a.ages.includes(p.age)).map(a => {
    let s = Math.random();
    if (slot === "warm") {
      if (!(a.kind === "Warm-up" || a.kind === "Fun Game")) return null;
      s += (a.kind === "Warm-up" ? 2 : 0) + (inTheme(a) ? 3 : 0) + (a.categories.includes("Fun Games") ? 1 : 0);
    } else {
      if (a.kind === "Warm-up" && !inTheme(a)) return null;
      s += (inTheme(a) ? 6 : 0) + (a.kind === "Technical" ? (young ? 0 : 2) : (young ? 2 : 0));
    }
    return { a, s };
  }).filter(Boolean).sort((x, y) => y.s - x.s).map(x => x.a);
}
const usedIds = p => [...p.warm, ...p.core].map(x => x.id);
const pickFor = (slot, p, ex) => candidates(slot, p).find(a => !ex.includes(a.id));
const item = (a, min) => ({ id: a.id, title: a.title, min });

function topicBits(p) {
  const t = K.topics[p.topic] || K.topics.Teamwork;
  p.questions = (ageOf(p.age).young ? t.young : t.older).slice(0, p.age === "U8" ? 2 : 3);
  p.takeaway = t.takeaway;
}
function emptyPlan(base) {
  const p = Object.assign({ age: "U10", topic: "Teamwork", theme: "Ball Mastery", length: 60 }, base);
  p.refMin = p.age === "U8" ? 5 : 10; p.closeMin = 5; p.warm = []; p.core = []; p.auto = false;
  topicBits(p); return p;
}
function fullPlan(base) {
  const p = emptyPlan(base); p.auto = true;
  const warmMin = p.length <= 45 ? 10 : 15, coreMin = p.length - warmMin - p.refMin - p.closeMin;
  const w = pickFor("warm", p, []); if (w) p.warm.push(item(w, warmMin));
  for (let i = 0, n = coreMin >= 30 ? 2 : 1; i < n; i++) { const c = pickFor("core", p, usedIds(p)); if (c) p.core.push(item(c, 0)); }
  const each = Math.max(5, Math.round(coreMin / Math.max(1, p.core.length) / 5) * 5);
  p.core.forEach((c, i) => c.min = i === p.core.length - 1 ? Math.max(5, coreMin - each * (p.core.length - 1)) : each);
  return p;
}
const total = p => [...p.warm, ...p.core].reduce((s, x) => s + x.min, 0) + p.refMin + p.closeMin;

// ---------- groups, terms, schedule ----------
function termWeek(g, date) {
  const t = g.term;
  if (t && t.start && date >= t.start) { const w = Math.floor(daysBetween(t.start, date) / 7); if (t.weeks[w]) return { ...t.weeks[w], week: w + 1 }; }
  return { topic: g.topic || "Teamwork", theme: g.theme || "Ball Mastery", week: 0 };
}
function occurrences(groups, from, to) {
  const out = [];
  for (let d = from; d <= to; d = addDays(d, 1)) {
    const wd = pd(d).getDay();
    for (const g of groups) if (!g.deleted && (g.days || []).includes(wd) && (!g.since || d >= g.since)) out.push({ id: `s_${g.id}_${d}`, groupId: g.id, coachId: g.coachId, date: d });
  }
  return out;
}
function sessionFor(o) {
  const g = S.group(o.groupId);
  return S.session(o.id) || { id: o.id, coachId: S.db.profile?.id, groupId: o.groupId, date: o.date, time: g?.time || "", status: "unplanned", plan: null, attendance: {}, notes: "", deleted: false };
}
const groupName = (g, s) => g ? g.name : (s?.plan?.group || "No group");

// ---------- state ----------
let view = "schedule", weekStart = monday(today()), cur = null, plan = null, pendingShared = null, dashRange = "week", dashFrom = "", dashTo = "", dashCoach = "", dashSrc = "";
const prof = () => S.db.profile;
const isHead = () => prof()?.role === "head";

function saveCur() {
  if (!cur) return;
  if (plan) { plan.warm.concat(plan.core).forEach(x => x.title = byId[x.id]?.title || x.title); cur.plan = plan; }
  S.saveSession(cur);
}

// ---------- header sync pill ----------
function renderPill() {
  const p = $("#syncPill"), sy = S.db.sync, n = S.pending();
  let cls = "", txt = "Saved on this phone";
  if (S.canSync()) {
    if (!navigator.onLine) { cls = "off"; txt = n ? `Offline · ${n} change${n > 1 ? "s" : ""} waiting` : "Offline · all saved"; }
    else if (S.busy) { cls = "wait"; txt = "Syncing…"; }
    else if (sy.lastError) { cls = "err"; txt = "Sync problem · tap for details"; }
    else if (n) { cls = "wait"; txt = `${n} change${n > 1 ? "s" : ""} to sync`; }
    else if (sy.lastSync) { const m = Math.round((Date.now() - Date.parse(sy.lastSync)) / 60000); txt = `Synced ${m < 1 ? "just now" : m < 60 ? m + " min ago" : nice(ds(new Date(sy.lastSync)))}`; }
  }
  p.className = "pill " + cls; p.querySelector("span").textContent = (prof() ? prof().name + " · " : "") + txt;
  p.hidden = !prof();
}

// ---------- schedule ----------
function renderSchedule() {
  const end = addDays(weekStart, 6), groups = S.groups();
  $("#weekTitle").textContent = `${pd(weekStart).getDate()} ${MONTHS[pd(weekStart).getMonth()]} – ${nice(end).slice(4)}`;
  const occ = occurrences(groups, weekStart, end), extra = S.sessions().filter(s => s.date >= weekStart && s.date <= end && !occ.some(o => o.id === s.id));
  const all = [...occ.map(sessionFor).filter(s => !s.deleted), ...extra];
  let html = "";
  if (!groups.length) html += `<div class="note"><b>Add the groups you coach</b> with their training days and a term plan of topics. Their sessions then appear here every week. <button class="btn sm" type="button" data-go="groups">Add a group</button></div>`;
  for (let i = 0; i < 7; i++) {
    const d = addDays(weekStart, i), list = all.filter(s => s.date === d).sort((a, b) => (a.time || "").localeCompare(b.time || ""));
    html += `<div class="day ${d === today() ? "today" : ""}"><h3>${nice(d)}</h3>${list.map(s => {
      const g = S.group(s.groupId), tw = g ? termWeek(g, d) : null, p = s.plan;
      const topic = p ? `${p.topic} · ${p.theme}` : tw ? `${tw.topic} · ${tw.theme}${tw.week ? ` · term week ${tw.week}` : ""}` : "";
      const att = Object.values(s.attendance || {}).filter(Boolean).length, sq = g?.players?.length;
      return `<button type="button" class="sess ${s.status}" data-open-s="${esc(s.id)}" data-g="${esc(s.groupId || "")}" data-d="${d}"><time>${esc(s.time || g?.time || "")}</time>
        <div><b>${esc(groupName(g, s))}${g ? ` <span>${esc(ageOf(g.age).label)}</span>` : ""}</b><span>${esc(topic)}${s.status === "done" && sq ? ` · ${att}/${sq} came` : ""}</span></div>
        <span class="st ${s.status}">${STATUS[s.status]}</span></button>`;
    }).join("") || `<div class="nodays">No sessions</div>`}</div>`;
  }
  $("#days").innerHTML = html;
}
function openSessionFromCard(b) {
  const id = b.dataset.openS;
  cur = S.session(id) || sessionFor({ id, groupId: b.dataset.g, date: b.dataset.d });
  plan = cur.plan ? structuredClone(cur.plan) : null;
  go("session"); scrollTo(0, 0);
}

// ---------- session ----------
function stripHTML(p) {
  const segs = [
    { c: "w", b: "Warm-up", min: p.warm.reduce((s, x) => s + x.min, 0), n: p.warm.map(x => byId[x.id]?.title).join(", "), to: "b-warm" },
    { c: "c", b: "Core activity", min: p.core.reduce((s, x) => s + x.min, 0), n: p.core.map(x => byId[x.id]?.title).join(" + "), to: "b-core" },
    { c: "r", b: "Reflect", min: p.refMin, n: p.topic, to: "b-ref" },
    { c: "t", b: "Close", min: p.closeMin, n: "", to: "b-close" }];
  const t = total(p), diff = t - p.length;
  return `<div class="strip">${segs.map(s => `<button type="button" class="seg ${s.c}" style="flex:${Math.max(s.min, 4)} 1 0" data-to="${s.to}"><b>${esc(s.b)}</b><span>${esc(s.n || " ")}</span><em>${s.min}′</em></button>`).join("")}</div>
  <div class="tally"><span>${esc(ageOf(p.age).label)} · ${esc(p.topic)} · ${esc(p.theme)}</span><span class="${diff > 0 ? "over" : ""}">${t} of ${p.length} min planned${diff > 0 ? ` (${diff} over)` : diff < 0 ? ` (${-diff} free)` : ""}</span></div>`;
}
function chips(items, curv, key) { return items.map(([v, l]) => `<button type="button" class="chip" data-k="${key}" data-v="${esc(v)}" aria-pressed="${String(v) === String(curv)}">${esc(l)}</button>`).join(""); }
function thumb(a) { return a.images?.[0] ? `<img src="${esc(a.images[0])}" alt="Set-up diagram for ${esc(a.title)}" loading="lazy">` : `<div class="noimg">${esc(a.kind)}</div>`; }
function stepper(slot, i, min) { return `<div class="mins"><button class="btn sm" type="button" data-step="${slot}" data-i="${i}" data-d="-5" aria-label="5 minutes less">−</button><output>${min}′</output><button class="btn sm" type="button" data-step="${slot}" data-i="${i}" data-d="5" aria-label="5 minutes more">+</button></div>`; }
function actCard(slot, x, i) {
  const a = byId[x.id]; if (!a) return "";
  return `<div class="card">${thumb(a)}<div><div class="bh"><h3>${esc(a.title)}</h3>${stepper(slot, i, x.min)}</div>
    <div class="meta"><span class="tag k">${esc(KIND_LABEL[a.kind])}</span>${a.equipment.length ? "Equipment: " + esc(a.equipment.join(", ")) : ""}</div>
    ${a.coaching.length ? `<div class="meta">Coaching points: ${esc(a.coaching.slice(0, 4).join(" · "))}</div>` : ""}
    <div class="cbtns"><button class="btn sm" type="button" data-open="${esc(a.id)}">How to run it</button><button class="btn sm" type="button" data-swap="${slot}" data-i="${i}">Swap</button><button class="btn sm" type="button" data-del="${slot}" data-i="${i}">Remove</button></div></div></div>`;
}

function renderSession() {
  if (!cur) { go("schedule"); return; }
  const g = S.group(cur.groupId), tw = g ? termWeek(g, cur.date) : { topic: "Teamwork", theme: "Ball Mastery" };
  const groupOpts = `<option value="">No group</option>` + S.groups().map(x => `<option value="${esc(x.id)}" ${x.id === cur.groupId ? "selected" : ""}>${esc(x.name)}</option>`).join("");
  $("#sessBand").innerHTML = `<div class="row"><div><h2>${esc(groupName(g, cur))}</h2>
    <p class="meta">${nice(cur.date)}${cur.time || g?.time ? " · " + esc(cur.time || g.time) : ""}${g ? ` · ${esc(ageOf(g.age).label)} · ${(g.players || []).length} players` : ""}${tw.week ? ` · Term week ${tw.week}` : ""}</p></div>
    <div class="row">${plan ? `<select id="sStatus" aria-label="Status">${["planned", "done", "cancelled"].map(k => `<option value="${k}" ${k === cur.status ? "selected" : ""}>${STATUS[k]}</option>`).join("")}</select>` : ""}
    ${g ? "" : `<select id="sGroup" aria-label="Group">${groupOpts}</select>`}</div></div>
    ${plan ? stripHTML(plan) : ""}`;
  if (!plan) {
    const base = { age: g?.age || "U10", topic: tw.topic, theme: tw.theme, length: g?.length || 60 };
    $("#sessBody").innerHTML = `<div class="choice">
      <button type="button" data-mode="full"><b>Complete session plan</b>A full ${base.length}-minute session for ${esc(ageOf(base.age).label)} on ${esc(base.topic)}, with ${esc(base.theme)} activities. You can still swap anything.</button>
      <button type="button" data-mode="pick"><b>Pick and choose</b>Start with the four parts empty and add the warm-up and core activities you want from the activity library.</button></div>
      ${cur.status !== "cancelled" ? `<div class="acts"><button class="btn" type="button" id="bCancelSess">Session cancelled</button></div>` : `<p class="meta">This session is marked as cancelled.</p>`}`;
    $("#sessBody").dataset.base = JSON.stringify(base);
    return;
  }
  const a = ageOf(plan.age), t = K.topics[plan.topic] || K.topics.Teamwork, players = g?.players || [], att = cur.attendance || {};
  const came = players.filter(n => att[n]).length;
  $("#sessBody").innerHTML = `<div class="grid"><div id="sideCol">
    <div class="panel"><label class="l">Age group</label><div class="chips">${chips(K.ages.map(x => [x.id, x.label]), plan.age, "age")}</div>
      <label class="l">Life-skill topic</label><div class="chips">${chips(TOPICS.map(x => [x, x]), plan.topic, "topic")}</div>
      <label class="l">Football theme</label><div class="chips">${chips(K.themes.map(x => [x, x]), plan.theme, "theme")}</div>
      <label class="l">Session length</label><div class="chips">${chips(LENGTHS.map(n => [n, n + " min"]), plan.length, "length")}</div>
      <div class="acts"><button class="btn go" type="button" data-mode="full">Rebuild full plan</button><button class="btn" type="button" data-mode="pick">Clear activities</button></div></div>
    <div class="panel focus"><h3>${esc(a.label)} · ${esc(a.years)}</h3><p>Core focus: <b>${esc(a.focus)}</b></p>
      <details><summary>Outcomes for players</summary><ul>${a.outcomes.map(o => `<li>${esc(o)}</li>`).join("")}</ul></details>
      <details><summary>Coach emphasis</summary><ul>${a.emphasis.map(o => `<li>${esc(o)}</li>`).join("")}</ul></details></div></div>
  <div>
    <div class="blk" id="b-warm"><div class="bh"><div><h2>1 · Warm-up and connection</h2><small>Greet every player, set the topic: “Today we practise ${esc(plan.topic.toLowerCase())}.”</small></div><button class="btn sm" type="button" data-add="warm">+ Add activity</button></div>
      ${plan.warm.map((x, i) => actCard("warm", x, i)).join("") || `<p class="empty">No warm-up yet. Press “+ Add activity”.</p>`}</div>
    <div class="blk" id="b-core"><div class="bh"><div><h2>2 · Core activity: ${esc(plan.theme)}</h2><small>Watch for ${esc(plan.topic.toLowerCase())}: ${esc(t.look.join("; ").toLowerCase())}.</small></div><button class="btn sm" type="button" data-add="core">+ Add activity</button></div>
      ${plan.core.map((x, i) => actCard("core", x, i)).join("") || `<p class="empty">No core activity yet. Press “+ Add activity”.</p>`}</div>
    <div class="blk r" id="b-ref"><div class="bh"><div><h2>3 · Reflection and discussion</h2><small>Sit in a circle. Ask, listen, praise honest answers.${a.young ? " Keep it short and simple." : " Link it to school and home."}</small></div>${stepper("ref", 0, plan.refMin)}</div>
      <ol class="q">${plan.questions.map((q, i) => `<li><input aria-label="Question ${i + 1}" data-q="${i}" value="${esc(q)}"></li>`).join("")}</ol>
      <button class="btn sm" type="button" id="bMoreQ">+ Add question</button></div>
    <div class="blk t" id="b-close"><div class="bh"><div><h2>4 · Closing takeaway</h2><small>One line every player repeats. End with high fives.</small></div>${stepper("close", 0, plan.closeMin)}</div>
      <input id="fTake" aria-label="Takeaway" value="${esc(plan.takeaway)}" class="take"></div>
    <div class="panel"><div class="row"><h3>Attendance</h3><span class="meta">${players.length ? `${came} of ${players.length} came` : ""}</span></div>
      ${players.length ? `<div class="cbtns"><button class="btn sm" type="button" data-attall="1">All present</button><button class="btn sm" type="button" data-attall="0">Clear</button></div>
        <div class="att">${players.map((n, i) => `<label><input type="checkbox" data-att="${i}" ${att[n] ? "checked" : ""}>${esc(n)}</label>`).join("")}</div>`
        : `<p class="meta">${g ? `Add player names to ${esc(g.name)} on the Groups page to tick attendance.` : "Pick a group at the top to take attendance."}</p>
           <label class="l" for="fSquad">Number of players who came</label><input id="fSquad" type="number" min="0" max="80" inputmode="numeric" value="${esc(cur.squad ?? "")}" style="max-width:140px">`}
      <label class="l" for="fNotes">Notes after the session</label>
      <textarea id="fNotes" placeholder="What went well? Who stood out for effort or kindness? What to change next time?">${esc(cur.notes || "")}</textarea>
      <div class="acts"><button class="btn go" type="button" id="bDone">${cur.status === "done" ? "Done ✓" : "Mark as done"}</button>
        <button class="btn" type="button" id="bSharePlan">Share plan</button><button class="btn" type="button" id="bCopy">Copy as text</button>
        <button class="btn" type="button" id="bDelSess">Delete</button></div></div>
  </div></div>`;
}
function refreshSession() { saveCur(); renderSession(); }

// ---------- activity detail & picker ----------
const dlg = $("#dlg");
const close = () => { if (dlg.open) dlg.close(); };
function list(title, arr, tag = "ul") { return arr.length ? `<h4>${title}</h4><${tag}>${arr.map(l => `<li>${esc(l)}</li>`).join("")}</${tag}>` : ""; }
function openAct(id) {
  const a = byId[id]; if (!a) return;
  const canAdd = !!(cur && plan);
  dlg.innerHTML = `<div class="dhead"><div><h2>${esc(a.title)}</h2><div class="meta">${esc(KIND_LABEL[a.kind])} · ${esc(a.durations.join(" / "))} min · ${esc(a.ages.map(x => ageOf(x).label).join(", "))}</div></div><button class="btn" type="button" data-close>Close</button></div>
  <div class="dlg">${a.categories.map(c => `<span class="tag">${esc(c)}</span>`).join("")}${a.images.map(s => `<img src="${esc(s)}" alt="Set-up diagram">`).join("")}
    ${a.equipment.length ? `<h4>Equipment</h4><p>${esc(a.equipment.join(", "))}</p>` : ""}
    ${list("How to run it", a.instructions, "ol")}${list("Coaching points", a.coaching)}${list("Progressions", a.progression)}
    ${a.links.map(l => `<p><a href="${esc(l)}" target="_blank" rel="noopener">Watch example video</a></p>`).join("")}
    ${a.credits.length ? `<p class="meta">From the logbook of ${esc(a.credits.join(", "))}.</p>` : ""}
    ${canAdd ? `<div class="acts"><button class="btn go" type="button" data-addact="${esc(a.id)}" data-slot="warm">Add to warm-up</button><button class="btn go" type="button" data-addact="${esc(a.id)}" data-slot="core">Add to core</button></div><p class="meta">Adds to ${esc(groupName(S.group(cur.groupId), cur))}, ${nice(cur.date)}.</p>`
      : `<p class="meta">To use it, open a session from your Schedule and press “+ Add activity”.</p>`}</div>`;
  if (!dlg.open) dlg.showModal(); dlg.scrollTop = 0;
}
function openPicker(slot) {
  const used = usedIds(plan), c = candidates(slot, plan).filter(a => !used.includes(a.id)).sort((x, y) => x.title.localeCompare(y.title));
  const th = c.filter(a => a.categories.includes(plan.theme)), other = c.filter(a => !a.categories.includes(plan.theme));
  const row = a => `<button type="button" class="lib" data-open="${esc(a.id)}">${thumb(a)}<h3>${esc(a.title)}</h3><span class="meta">${esc(KIND_LABEL[a.kind])} · ${a.minutes} min</span></button>`;
  dlg.innerHTML = `<div class="dhead"><div><h2>Add to ${slot === "warm" ? "warm-up" : "core activity"}</h2><div class="meta">Suitable for ${esc(ageOf(plan.age).label)}. Tap one to read it, then add it.</div></div><button class="btn" type="button" data-close>Close</button></div>
  <div class="dlg">${th.length ? `<h4>${esc(plan.theme)}</h4><div class="libgrid">${th.map(row).join("")}</div>` : ""}${other.length ? `<h4>Other ideas</h4><div class="libgrid">${other.map(row).join("")}</div>` : ""}
  ${c.length ? "" : `<p class="empty">Every suitable activity is already in this plan.</p>`}</div>`;
  dlg.showModal(); dlg.scrollTop = 0;
}
function addAct(id, slot) {
  if (!plan) return;
  if (usedIds(plan).includes(id)) { toast("Already in this session"); return; }
  plan[slot].push(item(byId[id], Math.min(byId[id].minutes, slot === "warm" ? 15 : 20))); plan.auto = false;
  if (cur.status === "unplanned") cur.status = "planned";
  close(); saveCur(); go("session"); toast(`Added ${byId[id].title}`);
}

// ---------- text, share ----------
function planText(s) {
  const p = s.plan, g = S.group(s.groupId) || (S.db.team?.groups || []).find(x => x.id === s.groupId), a = ageOf(p.age), L = [];
  L.push("KHELUM SESSION PLAN", `${groupName(g, s)} · ${nice(s.date)} · ${a.label}`, `Topic: ${p.topic} · Theme: ${p.theme} · ${total(p)} min · ${STATUS[s.status] || ""}`, "");
  const acts = (h, arr) => { L.push(h); arr.forEach(x => { const t = byId[x.id]; L.push(`- ${t?.title || x.title || x.id} (${x.min} min)`); if (t?.equipment.length) L.push(`  Equipment: ${t.equipment.join(", ")}`); if (t?.coaching.length) L.push(`  Coaching points: ${t.coaching.slice(0, 5).join("; ")}`); }); L.push(""); };
  acts("1. WARM-UP AND CONNECTION", p.warm); acts(`2. CORE ACTIVITY (${p.theme})`, p.core);
  L.push(`3. REFLECTION (${p.refMin} min)`, ...p.questions.filter(Boolean).map(q => `- ${q}`), "", `4. CLOSING TAKEAWAY (${p.closeMin} min)`, `"${p.takeaway}"`);
  if (s.notes) L.push("", `Notes: ${s.notes}`);
  return L.join("\n");
}
async function copyText(txt) {
  try { await navigator.clipboard.writeText(txt); toast("Copied. Paste it into WhatsApp or email."); }
  catch { dlg.innerHTML = `<div class="dhead"><h2>Copy this text</h2><button class="btn" type="button" data-close>Close</button></div><div class="dlg"><textarea id="copyBox" style="min-height:50vh">${esc(txt)}</textarea></div>`; dlg.showModal(); $("#copyBox").select(); }
}
const PUBLIC_URL = "https://designili.github.io/khelum_coaching_session_plan/";
const onPublicSite = location.protocol === "https:" && location.hostname.endsWith("github.io");
const APP_URL = onPublicSite ? location.origin + location.pathname : PUBLIC_URL;
const b64 = s => btoa(unescape(encodeURIComponent(s))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const unb64 = s => decodeURIComponent(escape(atob(s.replace(/-/g, "+").replace(/_/g, "/"))));
const SHARE_KEYS = ["age", "topic", "theme", "length", "warm", "core", "refMin", "closeMin", "questions", "takeaway"];
function planLink(p, date) { const o = { date, by: prof()?.name || "" }; SHARE_KEYS.forEach(k => o[k] = p[k]); return APP_URL + "#p=" + b64(JSON.stringify(o)); }
function readShared(hash) {
  const m = hash.match(/^#p=([\w-]+)/); if (!m) return null;
  try {
    const o = JSON.parse(unb64(m[1])); if (!K.topics[o.topic]) return null;
    const p = emptyPlan({ age: o.age, topic: o.topic, theme: o.theme, length: o.length });
    SHARE_KEYS.forEach(k => { if (o[k] !== undefined) p[k] = o[k]; });
    p.warm = p.warm.filter(x => byId[x.id]); p.core = p.core.filter(x => byId[x.id]); p.auto = false; p.group = o.by ? `Shared by ${o.by}` : "Shared plan";
    return { plan: p, date: o.date && o.date >= today() ? o.date : today(), by: o.by };
  } catch { return null; }
}
function importShared(sh) {
  cur = { id: "s" + S.uid(), coachId: prof().id, groupId: null, date: sh.date, time: "", status: "planned", plan: sh.plan, attendance: {}, notes: "", deleted: false };
  plan = structuredClone(sh.plan); saveCur();
  try { history.replaceState(null, "", location.pathname + location.search + "#session"); } catch {}
  show();
  toast(`Opened a plan${sh.by ? " from " + sh.by : ""}. Pick a group for it at the top.`);
}
let qrLib;
const loadQR = () => qrLib || (qrLib = new Promise((ok, no) => { const s = document.createElement("script"); s.src = "lib/qrcode.js"; s.onload = ok; s.onerror = no; document.head.appendChild(s); }));
function shareDialog(title, intro, url, extra = "") {
  dlg.innerHTML = `<div class="dhead"><h2>${esc(title)}</h2><button class="btn" type="button" data-close>Close</button></div>
  <div class="dlg"><p>${intro}</p><input id="shareUrl" readonly value="${esc(url)}" aria-label="Link">
  <div class="acts"><button class="btn go" type="button" id="bCopyLink">Copy link</button><button class="btn" type="button" id="bNative">Share…</button></div>
  <div class="qr" id="qr"></div>${extra}</div>`;
  dlg.showModal();
  if (!navigator.share) $("#bNative").hidden = true;
  $("#bCopyLink").onclick = async () => { try { await navigator.clipboard.writeText(url); toast("Link copied"); } catch { $("#shareUrl").select(); toast("Select the link and copy it"); } };
  $("#bNative").onclick = async () => { try { await navigator.share({ title: "Khelum session planner", url }); } catch {} };
  loadQR().then(() => { const q = qrcode(0, "L"); q.addData(url); q.make(); $("#qr").innerHTML = q.createImgTag(6, 0, "QR code for the link"); }).catch(() => { $("#qr").hidden = true; });
}
const INSTALL = `<h4>Put it on your phone</h4><ol class="steps">
  <li><b>Android (Chrome):</b> open the link, tap the ⋮ menu, then <i>Add to Home screen</i> or <i>Install app</i>.</li>
  <li><b>iPhone (Safari):</b> open the link, tap the Share button, then <i>Add to Home Screen</i>.</li></ol>
  <p class="meta">After the first visit it works offline on the field. Each coach creates their own profile.</p>`;

// ---------- groups ----------
function renderGroups() {
  const gs = S.groups();
  $("#groupList").innerHTML = gs.map(g => {
    const tw = termWeek(g, today()), days = DAYS.filter(d => (g.days || []).includes(d)).map(d => DN[d]).join(", ");
    return `<button type="button" class="gcard" data-edit-g="${esc(g.id)}"><h3>${esc(g.name)}</h3><p class="meta">${esc(ageOf(g.age).label)} · ${esc(days || "No days set")}${g.time ? " · " + esc(g.time) : ""} · ${(g.players || []).length} players</p>
      <p>${tw.week ? `Term week ${tw.week}: <b>${esc(tw.topic)}</b> · ${esc(tw.theme)}` : `Topic: <b>${esc(tw.topic)}</b> · ${esc(tw.theme)}`}</p>${g.venue ? `<p class="meta">${esc(g.venue)}</p>` : ""}</button>`;
  }).join("") || `<p class="empty">No groups yet. Add each team or class you coach.</p>`;
}
let editG = null;
function termRows() {
  const t = editG.term;
  return t.weeks.map((w, i) => `<tr><td>${i + 1}</td><td>${t.start ? nice(addDays(t.start, i * 7)).slice(4) : ""}</td>
    <td><select data-tw="${i}" data-f="topic" aria-label="Week ${i + 1} topic">${TOPICS.map(x => `<option ${x === w.topic ? "selected" : ""}>${x}</option>`).join("")}</select></td>
    <td><select data-tw="${i}" data-f="theme" aria-label="Week ${i + 1} theme">${K.themes.map(x => `<option ${x === w.theme ? "selected" : ""}>${x}</option>`).join("")}</select></td></tr>`).join("");
}
function autoTerm(n, start) {
  const weeks = []; for (let i = 0; i < n; i++) weeks.push({ topic: TOPICS[Math.floor(i / 2) % TOPICS.length], theme: K.themes[Math.floor(i / 2) % (K.themes.length - 1)] });
  return { start, weeks };
}
function openGroup(id) {
  const g = id ? S.group(id) : null;
  editG = structuredClone(g || { name: "", venue: "", age: "U10", days: [], time: "16:00", length: 60, theme: "Ball Mastery", topic: "Teamwork", players: [], term: autoTerm(8, monday(today())) });
  editG.term = editG.term || autoTerm(8, monday(today())); editG.days = editG.days || [];
  const gc = (k, items, curv) => items.map(([v, l]) => `<button type="button" class="chip" data-gk="${k}" data-v="${v}" aria-pressed="${Array.isArray(curv) ? curv.includes(v) : String(curv) === String(v)}">${esc(l)}</button>`).join("");
  dlg.innerHTML = `<div class="dhead"><h2>${g ? "Edit group" : "New group"}</h2><button class="btn" type="button" data-close>Close</button></div>
  <form class="dlg" id="gForm">
    <label class="l" for="gName">Group name</label><input id="gName" required value="${esc(editG.name)}" placeholder="e.g. Grade 4 Boys">
    <label class="l" for="gVenue">School or ground</label><input id="gVenue" value="${esc(editG.venue)}">
    <label class="l">Age group</label><div class="chips">${gc("age", K.ages.map(a => [a.id, a.label]), editG.age)}</div>
    <label class="l">Training days</label><div class="chips">${gc("day", DAYS.map(d => [d, DN[d]]), editG.days)}</div>
    <div class="row2"><div><label class="l" for="gTime">Start time</label><input id="gTime" type="time" value="${esc(editG.time)}"></div>
      <div><label class="l" for="gLen">Session length</label><select id="gLen">${LENGTHS.map(n => `<option value="${n}" ${n == editG.length ? "selected" : ""}>${n} min</option>`).join("")}</select></div></div>
    <label class="l" for="gPlayers">Players (one name per line)</label><textarea id="gPlayers" rows="6">${esc((editG.players || []).join("\n"))}</textarea>
    <h3 style="margin-top:18px">Term plan</h3><p class="meta">Choose the life-skill topic and football theme for each week. New sessions use that week's topic.</p>
    <div class="row2"><div><label class="l" for="tStart">Term starts</label><input id="tStart" type="date" value="${esc(editG.term.start)}"></div>
      <div><label class="l" for="tWeeks">Weeks</label><select id="tWeeks">${[4, 6, 8, 10, 12, 14, 16].map(n => `<option ${n === editG.term.weeks.length ? "selected" : ""}>${n}</option>`).join("")}</select></div></div>
    <div class="acts"><button class="btn sm" type="button" id="bTermFill">Fill: each topic for 2 weeks</button></div>
    <div class="scroll"><table class="weeks"><thead><tr><th>Wk</th><th>From</th><th>Topic</th><th>Theme</th></tr></thead><tbody id="termBody">${termRows()}</tbody></table></div>
    <div class="acts"><button class="btn go" type="submit">Save group</button>${g ? `<button class="btn" type="button" id="bDelGroup">Delete group</button>` : ""}</div>
  </form>`;
  dlg.dataset.gid = id || "";
  dlg.showModal(); dlg.scrollTop = 0;
}
function readGroupForm() {
  editG.name = $("#gName").value.trim(); editG.venue = $("#gVenue").value.trim(); editG.time = $("#gTime").value; editG.length = +$("#gLen").value;
  editG.players = $("#gPlayers").value.split("\n").map(x => x.trim()).filter(Boolean);
  editG.term.start = $("#tStart").value;
}

// ---------- library ----------
function renderLibrary() {
  const q = $("#lQ").value.trim().toLowerCase(), age = $("#lAge").value, th = $("#lTheme").value, k = $("#lKind").value;
  const res = ACTS.filter(a => (!age || a.ages.includes(age)) && (!th || a.categories.includes(th)) && (!k || a.kind === k) && (!q || [a.title, ...a.instructions, ...a.coaching, ...a.equipment].join(" ").toLowerCase().includes(q)));
  $("#lCount").textContent = `${res.length} of ${ACTS.length} activities`;
  const n = $("#libNote"); n.hidden = !(cur && plan);
  if (cur && plan) n.innerHTML = `Adding to <b>${esc(groupName(S.group(cur.groupId), cur))}</b>, ${nice(cur.date)}. Tap an activity, then “Add”. <button class="btn sm" type="button" data-go="session">Back to session</button>`;
  $("#libGrid").innerHTML = res.map(a => `<button type="button" class="lib" data-open="${esc(a.id)}">${thumb(a)}<h3>${esc(a.title)}</h3>
    <span>${a.categories.map(c => `<span class="tag">${esc(c)}</span>`).join("")}<span class="tag k">${esc(KIND_LABEL[a.kind])}</span></span>
    <span class="meta">${a.minutes} min · ${esc(a.ages.map(x => ageOf(x).label).join(", "))}</span></button>`).join("") || `<p class="empty">No activity matches. Try clearing a filter.</p>`;
}
$("#lAge").innerHTML = `<option value="">All ages</option>` + K.ages.map(a => `<option value="${a.id}">${esc(a.label)}</option>`).join("");
$("#lTheme").innerHTML = `<option value="">All themes</option>` + K.themes.map(t => `<option>${esc(t)}</option>`).join("");
for (const id of ["#lQ", "#lAge", "#lTheme", "#lKind"]) $(id).addEventListener("input", renderLibrary);

// ---------- dashboard ----------
function rangeDates() {
  const t = today();
  if (dashRange === "today") return [t, t];
  if (dashRange === "week") return [monday(t), addDays(monday(t), 6)];
  if (dashRange === "lastweek") return [addDays(monday(t), -7), addDays(monday(t), -1)];
  if (dashRange === "month") { const d = pd(t); return [ds(new Date(d.getFullYear(), d.getMonth(), 1)), ds(new Date(d.getFullYear(), d.getMonth() + 1, 0))]; }
  if (dashRange === "term") return [addDays(t, -90), t];
  return [dashFrom || addDays(t, -30), dashTo || t];
}
const cameOf = s => Object.values(s.attendance || {}).filter(Boolean).length || +s.squad || 0;
function renderDashboard() {
  const team = isHead() && S.db.team && dashSrc !== "me";
  const src = team ? S.db.team : { coaches: prof() ? [prof()] : [], groups: S.db.groups, sessions: S.db.sessions };
  const [from, to] = rangeDates(), t = today(), upto = to < t ? to : t;
  let groups = src.groups.filter(g => !g.deleted), sessions = src.sessions.filter(s => !s.deleted && s.date >= from && s.date <= to);
  if (team && dashCoach) { groups = groups.filter(g => g.coachId === dashCoach); sessions = sessions.filter(s => s.coachId === dashCoach); }
  const occ = from <= upto ? occurrences(groups, from, upto) : [], byS = Object.fromEntries(sessions.map(s => [s.id, s]));
  const done = sessions.filter(s => s.status === "done");
  const missed = occ.filter(o => o.date < t && !["done", "cancelled"].includes(byS[o.id]?.status));
  const ahead = sessions.filter(s => s.status === "planned" && s.date >= t);
  const gOf = id => src.groups.find(g => g.id === id), cOf = id => src.coaches.find(c => c.id === id);
  const attPct = ss => { let a = 0, n = 0; ss.forEach(s => { const sq = gOf(s.groupId)?.players?.length; if (sq) { a += cameOf(s); n += sq; } }); return n ? Math.round(a / n * 100) : null; };
  const reached = done.reduce((m, s) => m + cameOf(s), 0), mins = done.reduce((m, s) => m + (s.plan ? total(s.plan) : 0), 0);
  const cancelledOcc = occ.filter(o => byS[o.id]?.status === "cancelled").length;
  const exp = occ.length - cancelledOcc + done.filter(s => s.date <= upto && !occ.some(o => o.id === s.id)).length;
  const doneSoFar = done.filter(s => s.date <= upto).length;
  const ap = attPct(done);
  const count = key => { const c = {}; done.forEach(s => { const k = s.plan?.[key]; if (k) c[k] = (c[k] || 0) + 1; }); return c; };
  const bars = (obj, keys) => { const mx = Math.max(1, ...Object.values(obj)); return `<div class="bars">${keys.map(k => `<div class="br"><span>${esc(k)}</span><div class="tr"><div class="fl" style="width:${(obj[k] || 0) / mx * 100}%"></div></div><em>${obj[k] || 0}</em></div>`).join("")}</div>`; };
  const coachRows = src.coaches.filter(c => (!dashCoach || !team || c.id === dashCoach) && (c.role !== "head" || src.groups.some(g => !g.deleted && g.coachId === c.id))).map(c => {
    const cg = groups.filter(g => g.coachId === c.id), cs = sessions.filter(s => s.coachId === c.id), cd = cs.filter(s => s.status === "done");
    const ce = (from <= upto ? occurrences(cg, from, upto).filter(o => byS[o.id]?.status !== "cancelled").length : 0) + cd.filter(s => s.date <= upto && !s.id.startsWith("s_")).length;
    const last = cd.map(s => s.date).sort().pop(), a = attPct(cd);
    return `<tr><td data-l="Coach"><b>${esc(c.name)}</b>${c.role === "head" ? " (head)" : ""}</td><td data-l="Groups" class="n">${cg.length}</td><td data-l="Done" class="n">${cd.length} of ${ce}</td><td data-l="Done %" class="n">${ce ? Math.round(cd.filter(s => s.date <= upto).length / ce * 100) + "%" : "–"}</td><td data-l="Attendance" class="n">${a == null ? "–" : a + "%"}</td><td data-l="Last session" class="n">${last ? nice(last) : "–"}</td></tr>`;
  }).join("");
  const rows = [...sessions, ...missed.filter(o => !byS[o.id]).map(o => ({ ...o, status: "missed" }))].sort((a, b) => b.date.localeCompare(a.date) || (a.coachId || "").localeCompare(b.coachId || ""));
  const needSetup = isHead() && !(S.db.sync.url && S.db.sync.headKey);
  $("#dash").innerHTML = `
    <div class="row"><h2>${team ? "Team dashboard" : "My sessions"}</h2>
      <div class="cbtns">${isHead() && S.db.team ? `<button class="btn sm" type="button" data-dsrc="${team ? "me" : "team"}">${team ? "Show only mine" : "Show whole team"}</button>` : ""}${isHead() && !needSetup ? `<button class="btn sm go" type="button" id="bTeamRefresh">Refresh team data</button>` : ""}</div></div>
    ${needSetup ? `<p class="note">To see every coach's sessions here, add the sync link and the head coach code on your <a href="#profile">Profile</a>.</p>` : ""}
    ${team ? `<p class="meta">Team data from ${esc(clock(S.db.team.at))} · ${src.coaches.length} coaches · ${src.groups.filter(g => !g.deleted).length} groups</p>` : ""}
    <div class="chips" style="margin-top:10px">${[["today", "Today"], ["week", "This week"], ["lastweek", "Last week"], ["month", "This month"], ["term", "Last 90 days"], ["custom", "Dates…"]].map(([v, l]) => `<button type="button" class="chip" data-range="${v}" aria-pressed="${dashRange === v}">${l}</button>`).join("")}</div>
    ${dashRange === "custom" ? `<div class="row2" style="max-width:420px"><div><label class="l" for="dFrom">From</label><input type="date" id="dFrom" value="${from}"></div><div><label class="l" for="dTo">To</label><input type="date" id="dTo" value="${to}"></div></div>` : ""}
    ${team ? `<label class="l" for="dCoach">Coach</label><select id="dCoach" style="max-width:320px"><option value="">All coaches</option>${src.coaches.map(c => `<option value="${esc(c.id)}" ${c.id === dashCoach ? "selected" : ""}>${esc(c.name)}</option>`).join("")}</select>` : ""}
    <p class="meta">${nice(from)} – ${nice(to)}</p>
    <div class="kpis">
      <div class="kpi"><b>${done.length}</b><span>sessions done</span></div>
      <div class="kpi"><b>${exp ? Math.round(doneSoFar / exp * 100) + "%" : "–"}</b><span>done of ${exp} due so far</span></div>
      <div class="kpi"><b>${missed.length}</b><span>past, not marked done</span></div>
      <div class="kpi"><b>${ahead.length}</b><span>planned ahead</span></div>
      <div class="kpi"><b>${ap == null ? "–" : ap + "%"}</b><span>attendance</span></div>
      <div class="kpi"><b>${reached}</b><span>player visits · ${Math.round(mins / 60)} h coached</span></div>
    </div>
    ${team || src.coaches.length > 1 ? `<div class="panel"><h3>By coach</h3><div class="scroll"><table class="t stack"><thead><tr><th>Coach</th><th class="n">Groups</th><th class="n">Done</th><th class="n">Done %</th><th class="n">Attendance</th><th class="n">Last session</th></tr></thead><tbody>${coachRows}</tbody></table></div></div>` : ""}
    <div class="two" style="margin-top:16px"><div class="panel"><h3>Life-skill topics covered</h3>${bars(count("topic"), TOPICS)}</div><div class="panel"><h3>Football themes covered</h3>${bars(count("theme"), K.themes)}</div></div>
    <div class="panel" style="margin-top:16px"><h3>Sessions</h3><div class="scroll"><table class="t stack"><thead><tr><th>Date</th>${team ? "<th>Coach</th>" : ""}<th>Group</th><th>Topic</th><th>Theme</th><th>Status</th><th class="n">Came</th></tr></thead><tbody>
      ${rows.map(s => { const g = gOf(s.groupId), c = cOf(s.coachId);
        return `<tr ${s.plan ? `data-sid="${esc(s.id)}"` : ""}><td data-l="Date">${nice(s.date)}</td>${team ? `<td data-l="Coach">${esc(c?.name || "")}</td>` : ""}<td data-l="Group">${esc(groupName(g, s))}</td><td data-l="Topic">${esc(s.plan?.topic || (g ? termWeek(g, s.date).topic : ""))}</td><td data-l="Theme">${esc(s.plan?.theme || "")}</td>
        <td data-l="Status">${s.status === "missed" ? `<span class="warn">Not marked</span>` : `<span class="st ${s.status}">${STATUS[s.status]}</span>`}</td><td data-l="Came" class="n">${s.status === "done" ? cameOf(s) + (g?.players?.length ? " of " + g.players.length : "") : ""}</td></tr>`; }).join("") || `<tr><td colspan="7" class="meta">No sessions in these dates.</td></tr>`}
    </tbody></table></div><p class="meta">Tap a session to read its plan and notes.</p></div>`;
}
function showSessionText(id) {
  const src = (isHead() && S.db.team && dashSrc !== "me") ? S.db.team.sessions : S.db.sessions, s = src.find(x => x.id === id);
  if (!s?.plan) return;
  dlg.innerHTML = `<div class="dhead"><h2>Session plan</h2><button class="btn" type="button" data-close>Close</button></div><div class="dlg"><pre style="white-space:pre-wrap;font:15px/1.5 Barlow,sans-serif">${esc(planText(s))}</pre></div>`;
  dlg.showModal();
}

// ---------- profile ----------
function renderProfile() {
  const p = prof(), sy = S.db.sync;
  $("#prof").innerHTML = `<div class="grid"><div>
    <div class="panel"><h2>My profile</h2>
      <label class="l" for="pName">Name</label><input id="pName" value="${esc(p.name)}">
      <label class="l">Role</label><div class="chips"><button type="button" class="chip" data-prole="coach" aria-pressed="${p.role !== "head"}">Coach</button><button type="button" class="chip" data-prole="head" aria-pressed="${p.role === "head"}">Head coach</button></div>
      <label class="l" for="pCentre">Programme or centre</label><input id="pCentre" value="${esc(p.centre || "")}">
      <label class="l" for="pPhone">Phone</label><input id="pPhone" type="tel" value="${esc(p.phone || "")}">
      <label class="l">Coach code</label><p><code style="font-size:18px">${esc(p.id)}</code><br><span class="meta">Use it to restore your profile on a new phone.</span></p>
      <div class="acts"><button class="btn go" type="button" id="bSaveProf">Save profile</button><button class="btn" type="button" id="bShareApp">Share the app</button></div></div>
    <div class="panel"><h3>Backup</h3><p class="meta">Copy everything on this phone as text, or paste a backup to restore it.</p>
      <div class="acts"><button class="btn" type="button" id="bBackup">Copy backup</button><button class="btn" type="button" id="bImport">Restore from backup</button></div></div>
  </div><div>
    <div class="panel"><h2>Sync with the head coach</h2>
      <p class="meta">Your sessions are always saved on this phone. With the sync link and team code from your head coach, they are also sent to the Khelum sheet whenever you have internet.</p>
      <label class="l" for="yUrl">Sync link</label><input id="yUrl" inputmode="url" value="${esc(sy.url)}" placeholder="https://script.google.com/macros/s/…/exec">
      <label class="l" for="yTeam">Team code</label><input id="yTeam" value="${esc(sy.teamKey)}" autocapitalize="characters">
      ${p.role === "head" ? `<label class="l" for="yHead">Head coach code</label><input id="yHead" value="${esc(sy.headKey)}" autocapitalize="characters">` : ""}
      <div class="acts"><button class="btn go" type="button" id="bSaveSync">Save and sync now</button></div>
      <p>${S.canSync() ? (sy.lastError ? `<span class="warn">Last try failed: ${esc(sy.lastError)}</span>` : sy.lastSync ? `Last synced ${esc(clock(sy.lastSync))}.` : "Not synced yet.") + ` ${S.pending()} change(s) waiting.` : "Sync is off: everything stays on this phone."}</p>
    </div></div></div>`;
}

// ---------- guide ----------
$("#flowList").innerHTML = K.flow.map(f => `<li>${esc(f)}</li>`).join("");
$("#laws").innerHTML = K.laws.map((l, i) => `<div class="law"><b class="n">${i + 1}</b><div><b>${esc(l[0])}</b><p>${esc(l[1])}</p><p><i>Why it matters:</i> ${esc(l[2])}</p></div></div>`).join("");
$("#ageGuide").innerHTML = K.ages.map(a => `<details><summary>${esc(a.label)} · ${esc(a.focus)}</summary><ul>${a.outcomes.map(o => `<li>${esc(o)}</li>`).join("")}</ul><p class="meta">Coach emphasis</p><ul>${a.emphasis.map(o => `<li>${esc(o)}</li>`).join("")}</ul></details>`).join("");

// ---------- routing ----------
const VIEWS = ["start", "schedule", "session", "groups", "library", "dashboard", "profile", "guide"];
function go(v) { if (location.hash !== "#" + v) location.hash = v; else show(); }
function show() {
  const sh = readShared(location.hash);
  if (sh) { if (prof()) { importShared(sh); return; } pendingShared = sh; }
  let v = location.hash.slice(1); if (!VIEWS.includes(v)) v = "schedule";
  if (!prof()) v = "start"; else if (v === "start") v = "schedule";
  if (v === "session" && !cur) v = "schedule";
  view = v;
  VIEWS.forEach(x => $("#v-" + x).classList.toggle("on", x === v));
  $("#nav").hidden = !prof();
  document.querySelectorAll("nav a").forEach(a => a.dataset.v === v || (v === "session" && a.dataset.v === "schedule") ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current"));
  ({ schedule: renderSchedule, session: renderSession, groups: renderGroups, library: renderLibrary, dashboard: renderDashboard, profile: renderProfile })[v]?.();
  renderPill();
}
addEventListener("hashchange", show);
S.onChange(() => { renderPill(); if (view === "schedule") renderSchedule(); });

// ---------- events ----------
document.addEventListener("click", async e => {
  const b = e.target.closest("button,[data-sid]"); if (!b) return;
  const d = b.dataset;
  if (d.go) { close(); go(d.go); }
  else if (d.role) document.querySelectorAll("#sRole .chip").forEach(c => c.setAttribute("aria-pressed", c === b));
  else if (d.week) { weekStart = d.week === "0" ? monday(today()) : addDays(weekStart, 7 * +d.week); renderSchedule(); }
  else if (d.openS) openSessionFromCard(b);
  else if (d.mode) {
    const base = plan ? { age: plan.age, topic: plan.topic, theme: plan.theme, length: plan.length } : JSON.parse($("#sessBody").dataset.base);
    plan = d.mode === "full" ? fullPlan(base) : emptyPlan(base);
    if (cur.status === "unplanned" || cur.status === "cancelled") cur.status = "planned";
    refreshSession(); toast(d.mode === "full" ? "Full session ready. Swap anything you like." : "Now add the activities you want.");
  }
  else if (d.k) {
    const v = d.k === "length" ? +d.v : d.v, old = plan[d.k]; if (old === v) return;
    plan[d.k] = v;
    if (d.k === "topic" || d.k === "age") topicBits(plan);
    if (d.k === "age") plan.refMin = v === "U8" ? 5 : 10;
    if (plan.auto) plan = fullPlan({ age: plan.age, topic: plan.topic, theme: plan.theme, length: plan.length });
    else if (d.k === "theme" || d.k === "age") toast("Your activities are kept. Press “Rebuild full plan” for new ones.");
    refreshSession();
  }
  else if (d.to) document.getElementById(d.to)?.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  else if (d.step) {
    const n = +d.d;
    if (d.step === "ref") plan.refMin = Math.max(0, plan.refMin + n); else if (d.step === "close") plan.closeMin = Math.max(0, plan.closeMin + n);
    else { const x = plan[d.step][+d.i]; x.min = Math.max(5, x.min + n); }
    plan.auto = false; refreshSession();
  }
  else if (d.swap) { const x = plan[d.swap][+d.i], c = pickFor(d.swap, plan, usedIds(plan)); if (c) { x.id = c.id; x.title = c.title; plan.auto = false; refreshSession(); toast(`Swapped in ${c.title}`); } else toast("No other suitable activity"); }
  else if (d.del) { plan[d.del].splice(+d.i, 1); plan.auto = false; refreshSession(); }
  else if (d.add) openPicker(d.add);
  else if (d.open) openAct(d.open);
  else if (d.addact) addAct(d.addact, d.slot);
  else if ("close" in d) close();
  else if (d.attall) { const g = S.group(cur.groupId); (g?.players || []).forEach(n => cur.attendance[n] = d.attall === "1"); cur.squad = d.attall === "1" ? g.players.length : 0; refreshSession(); }
  else if (d.editG !== undefined) openGroup(d.editG);
  else if (d.gk === "age") { editG.age = d.v; document.querySelectorAll('[data-gk="age"]').forEach(c => c.setAttribute("aria-pressed", c === b)); }
  else if (d.gk === "day") { const n = +d.v, i = editG.days.indexOf(n); if (i >= 0) editG.days.splice(i, 1); else editG.days.push(n); b.setAttribute("aria-pressed", i < 0); }
  else if (d.range) { dashRange = d.range; renderDashboard(); }
  else if (d.dsrc) { dashSrc = d.dsrc; renderDashboard(); }
  else if (d.sid) showSessionText(d.sid);
  else if (d.prole) document.querySelectorAll("[data-prole]").forEach(c => c.setAttribute("aria-pressed", c === b));
  else switch (b.id) {
    case "bAddGroup": openGroup(""); break;
    case "bTermFill": readGroupForm(); editG.term = autoTerm(editG.term.weeks.length, editG.term.start || monday(today())); $("#termBody").innerHTML = termRows(); break;
    case "bDelGroup": { const g = S.group(dlg.dataset.gid); if (g) { S.removeGroup(g); close(); toast("Group deleted"); renderGroups(); } break; }
    case "bAddSession":
      dlg.innerHTML = `<div class="dhead"><h2>Add a session</h2><button class="btn" type="button" data-close>Close</button></div><form class="dlg" id="addSForm">
        <label class="l" for="aG">Group</label><select id="aG">${S.groups().map(g => `<option value="${esc(g.id)}">${esc(g.name)}</option>`).join("")}<option value="">No group</option></select>
        <div class="row2"><div><label class="l" for="aD">Date</label><input type="date" id="aD" value="${today() >= weekStart && today() <= addDays(weekStart, 6) ? today() : weekStart}" required></div><div><label class="l" for="aT">Time</label><input type="time" id="aT"></div></div>
        <div class="acts"><button class="btn go" type="submit">Add session</button></div></form>`;
      dlg.showModal(); break;
    case "bMoreQ": plan.questions.push(""); refreshSession(); document.querySelector(`[data-q="${plan.questions.length - 1}"]`)?.focus(); break;
    case "bDone": cur.status = "done"; refreshSession(); toast("Marked as done. Well coached!"); break;
    case "bCancelSess": cur.status = "cancelled"; saveCur(); renderSession(); toast("Marked as cancelled"); break;
    case "bDelSess": if (S.session(cur.id)) S.removeSession(cur); cur = null; plan = null; go("schedule"); toast("Session deleted"); break;
    case "bCopy": copyText(planText({ ...cur, plan })); break;
    case "bSharePlan": shareDialog("Share this plan", "Another coach who opens this link gets a copy of this session to use with their own group. Attendance and notes are not included.", planLink(plan, cur.date)); break;
    case "bShareApp": shareDialog("Share the planner", "Send this link to other coaches. It opens in any phone or computer browser, with no sign-in.", APP_URL, INSTALL); break;
    case "bSaveProf": S.saveProfile({ name: $("#pName").value.trim() || prof().name, role: document.querySelector('[data-prole][aria-pressed="true"]').dataset.prole, centre: $("#pCentre").value.trim(), phone: $("#pPhone").value.trim() }); renderProfile(); toast("Profile saved"); break;
    case "bSaveSync":
      S.db.sync.url = $("#yUrl").value.trim(); S.db.sync.teamKey = $("#yTeam").value.trim(); if ($("#yHead")) S.db.sync.headKey = $("#yHead").value.trim();
      S.touch("profile", prof()); await S.syncNow(); renderProfile();
      toast(!S.canSync() ? "Saved" : S.db.sync.lastError ? "Could not sync: " + S.db.sync.lastError : "Synced"); break;
    case "bTeamRefresh": b.disabled = true; try { await S.fetchTeam(); dashSrc = "team"; toast("Team data updated"); } catch (err) { toast("Could not load team data: " + (err.message || err)); } finally { renderDashboard(); } break;
    case "bBackup": copyText(S.backup()); break;
    case "bImport": dlg.innerHTML = `<div class="dhead"><h2>Restore from backup</h2><button class="btn" type="button" data-close>Close</button></div><div class="dlg"><p class="warn">This replaces everything on this phone.</p><textarea id="impBox" style="min-height:40vh" placeholder="Paste the backup text here"></textarea><div class="acts"><button class="btn go" type="button" id="bImportGo">Restore</button></div></div>`; dlg.showModal(); break;
    case "bImportGo": try { S.importBackup($("#impBox").value); close(); toast("Backup restored"); go("schedule"); } catch (err) { toast(err.message || "That is not a backup"); } break;
    case "bRestore":
      S.db.sync.url = $("#rUrl").value.trim(); S.db.sync.teamKey = $("#rTeam").value.trim(); $("#rMsg").textContent = "Restoring…";
      try { await S.restore($("#rCoach").value.trim()); go("schedule"); toast(`Welcome back, ${prof().name}`); } catch (err) { $("#rMsg").textContent = "Could not restore: " + (err.message || err); }
      break;
  }
});
document.addEventListener("submit", e => {
  e.preventDefault();
  if (e.target.id === "startForm") {
    S.saveProfile({ name: $("#sName").value.trim(), role: document.querySelector('#sRole [aria-pressed="true"]').dataset.role, centre: $("#sCentre").value.trim(), phone: $("#sPhone").value.trim() });
    toast(`Welcome, ${prof().name}! Add the groups you coach.`);
    if (pendingShared) { const sh = pendingShared; pendingShared = null; importShared(sh); } else go("groups");
  } else if (e.target.id === "gForm") {
    readGroupForm(); if (!editG.name) return;
    if (!editG.days.length) { toast("Pick at least one training day"); return; }
    const g = dlg.dataset.gid ? Object.assign(S.group(dlg.dataset.gid), editG) : editG;
    if (!dlg.dataset.gid) g.since = editG.term.start && editG.term.start < monday(today()) ? editG.term.start : monday(today());
    S.saveGroup(g); close(); renderGroups(); toast("Group saved. Its sessions are on your schedule.");
  } else if (e.target.id === "addSForm") {
    const gid = $("#aG").value || null, date = $("#aD").value, g = S.group(gid);
    const occId = `s_${gid}_${date}`, isOcc = g && (g.days || []).includes(pd(date).getDay());
    cur = (isOcc && S.session(occId)) || { id: isOcc ? occId : "s" + S.uid(), coachId: prof().id, groupId: gid, date, time: $("#aT").value || g?.time || "", status: "unplanned", plan: null, attendance: {}, notes: "", deleted: false };
    if (cur.deleted) cur.deleted = false;
    plan = cur.plan ? structuredClone(cur.plan) : null; close(); go("session");
  }
});
document.addEventListener("input", e => {
  const t = e.target;
  if (view === "session" && cur) {
    if (t.id === "fNotes") { cur.notes = t.value; saveCur(); }
    else if (t.id === "fSquad") { cur.squad = t.value; saveCur(); }
    else if (t.id === "fTake") { plan.takeaway = t.value; saveCur(); }
    else if (t.dataset.q !== undefined) { plan.questions[+t.dataset.q] = t.value; saveCur(); }
  }
});
document.addEventListener("change", e => {
  const t = e.target;
  if (t.dataset.att !== undefined) { const g = S.group(cur.groupId), n = g.players[+t.dataset.att]; cur.attendance[n] = t.checked; cur.squad = g.players.filter(x => cur.attendance[x]).length; refreshSession(); }
  else if (t.id === "sStatus") { cur.status = t.value; refreshSession(); }
  else if (t.id === "sGroup") { const g = S.group(t.value); cur.groupId = t.value || null; if (g && !cur.time) cur.time = g.time; refreshSession(); }
  else if (t.dataset.tw !== undefined) editG.term.weeks[+t.dataset.tw][t.dataset.f] = t.value;
  else if (t.id === "tWeeks") { readGroupForm(); const n = +t.value, w = editG.term.weeks, auto = autoTerm(n, "").weeks; while (w.length < n) w.push({ ...auto[w.length] }); w.length = n; $("#termBody").innerHTML = termRows(); }
  else if (t.id === "tStart") { editG.term.start = t.value; $("#termBody").innerHTML = termRows(); }
  else if (t.id === "dCoach") { dashCoach = t.value; renderDashboard(); }
  else if (t.id === "dFrom" || t.id === "dTo") { dashFrom = $("#dFrom").value; dashTo = $("#dTo").value; renderDashboard(); }
});
dlg.addEventListener("click", e => { if (e.target === dlg) close(); });
if ("serviceWorker" in navigator && onPublicSite) navigator.serviceWorker.register("sw.js").catch(() => {});

show();
S.schedule(800);
}
