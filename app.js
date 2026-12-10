{
const K = window.KHELUM, ACTS = window.KHELUM_ACTIVITIES || [];
const byId = Object.fromEntries(ACTS.map(a => [a.id, a]));
const $ = s => document.querySelector(s);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const LS = {
  get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} },
};
const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`; };
const ageOf = id => K.ages.find(a => a.id === id) || K.ages[0];
const LENGTHS = [45, 60, 75, 90];
const KIND_LABEL = { "Warm-up": "Warm-up", "Fun Game": "Fun game", "Technical": "Technical" };

function toast(msg) { const t = $("#toast"); t.textContent = msg; t.classList.add("on"); clearTimeout(toast.h); toast.h = setTimeout(() => t.classList.remove("on"), msg.length > 40 ? 4000 : 1800); }
function shuffle(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

// ---------- choosing activities ----------
function candidates(slot, p) {
  const fits = a => a.ages.includes(p.age);
  const inTheme = a => a.categories.includes(p.theme);
  const young = ageOf(p.age).young;
  let list = ACTS.filter(fits).map(a => {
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
  return list;
}

function pickFor(slot, p, exclude) {
  return candidates(slot, p).find(a => !exclude.includes(a.id));
}

function usedIds(p) { return [...p.warm, ...p.core].map(x => x.id); }

function newPlan(base) {
  const p = Object.assign({ age: "U10", topic: "Teamwork", theme: "Dribbling", length: 60, date: today(), players: "", coach: "", group: "", notes: "" }, base || {});
  p.id = "p" + Date.now();
  const young = ageOf(p.age).young;
  p.refMin = p.age === "U8" ? 5 : 10;
  p.closeMin = 5;
  const warmMin = p.length <= 45 ? 10 : 15;
  const coreMin = p.length - warmMin - p.refMin - p.closeMin;
  p.warm = []; p.core = [];
  const w = pickFor("warm", p, []);
  if (w) p.warm.push({ id: w.id, min: warmMin });
  const n = coreMin >= 30 ? 2 : 1;
  for (let i = 0; i < n; i++) {
    const c = pickFor("core", p, usedIds(p));
    if (c) p.core.push({ id: c.id, min: 0 });
  }
  const each = Math.max(5, Math.round(coreMin / Math.max(1, p.core.length) / 5) * 5);
  p.core.forEach((c, i) => c.min = i === p.core.length - 1 ? Math.max(5, coreMin - each * (p.core.length - 1)) : each);
  const t = K.topics[p.topic];
  p.questions = (young ? t.young : t.older).slice(0, p.age === "U8" ? 2 : 3);
  p.takeaway = t.takeaway;
  return p;
}

// ---------- state ----------
let plan = LS.get("khelum.draft", null);
if (!plan || !plan.warm) { const prefs = LS.get("khelum.prefs", {}); plan = newPlan(prefs); }
const save = () => LS.set("khelum.draft", plan);
const total = p => [...p.warm, ...p.core].reduce((s, x) => s + x.min, 0) + p.refMin + p.closeMin;

// ---------- render: header strip ----------
function renderStrip() {
  const segs = [
    { c: "w", b: "Warm-up", min: plan.warm.reduce((s, x) => s + x.min, 0), n: plan.warm.map(x => byId[x.id]?.title).join(", "), to: "b-warm" },
    { c: "c", b: "Core activity", min: plan.core.reduce((s, x) => s + x.min, 0), n: plan.core.map(x => byId[x.id]?.title).join(" + "), to: "b-core" },
    { c: "r", b: "Reflect", min: plan.refMin, n: plan.topic, to: "b-ref" },
    { c: "t", b: "Close", min: plan.closeMin, n: "", to: "b-close" },
  ];
  $("#strip").innerHTML = segs.map(s => `<button type="button" class="seg ${s.c}" style="flex:${Math.max(s.min, 4)} 1 0" data-to="${s.to}" title="${esc(s.b)}: ${esc(s.n)}"><b>${esc(s.b)}</b><span>${esc(s.n || " ")}</span><em>${s.min}′</em></button>`).join("");
  const t = total(plan), diff = t - plan.length, a = ageOf(plan.age);
  $("#tally").innerHTML = `<span>${esc(a.label)} · ${esc(plan.topic)} · ${esc(plan.theme)}</span><span class="${diff > 0 ? "over" : ""}">${t} of ${plan.length} min planned${diff > 0 ? ` (${diff} over)` : diff < 0 ? ` (${-diff} free)` : ""}</span>`;
}

// ---------- render: settings ----------
function chips(el, items, cur, key) {
  $(el).innerHTML = items.map(([v, l]) => `<button type="button" class="chip" data-k="${key}" data-v="${esc(v)}" aria-pressed="${String(v) === String(cur)}">${esc(l)}</button>`).join("");
}
function renderSettings() {
  chips("#ageChips", K.ages.map(a => [a.id, `${a.label}`]), plan.age, "age");
  chips("#topicChips", Object.keys(K.topics).map(t => [t, t]), plan.topic, "topic");
  chips("#themeChips", K.themes.map(t => [t, t]), plan.theme, "theme");
  chips("#lenChips", LENGTHS.map(n => [n, `${n} min`]), plan.length, "length");
  for (const [id, k] of [["#fDate", "date"], ["#fPlayers", "players"], ["#fCoach", "coach"], ["#fGroup", "group"], ["#fNotes", "notes"]]) $(id).value = plan[k] ?? "";
  const a = ageOf(plan.age);
  $("#ageFocus").innerHTML = `<h3>${esc(a.label)} · ${esc(a.years)}</h3><p>Core focus: <b>${esc(a.focus)}</b></p>
    <details open><summary>Outcomes for players</summary><ul>${a.outcomes.map(o => `<li>${esc(o)}</li>`).join("")}</ul></details>
    <details><summary>Coach emphasis</summary><ul>${a.emphasis.map(o => `<li>${esc(o)}</li>`).join("")}</ul></details>`;
}

// ---------- render: plan blocks ----------
function thumb(a) { return a.images?.[0] ? `<img src="${esc(a.images[0])}" alt="Set-up diagram for ${esc(a.title)}" loading="lazy">` : `<div class="noimg">${esc(a.kind)}</div>`; }
function stepper(slot, i, min) {
  return `<div class="mins"><button class="btn sm" type="button" data-step="${slot}" data-i="${i}" data-d="-5" aria-label="5 minutes less">−</button><output>${min}′</output><button class="btn sm" type="button" data-step="${slot}" data-i="${i}" data-d="5" aria-label="5 minutes more">+</button></div>`;
}
function actCard(slot, x, i) {
  const a = byId[x.id];
  if (!a) return "";
  return `<div class="card">${thumb(a)}<div>
    <div class="bh"><h3>${esc(a.title)}</h3>${stepper(slot, i, x.min)}</div>
    <div class="meta"><span class="tag k">${esc(KIND_LABEL[a.kind])}</span>${a.equipment.length ? "Equipment: " + esc(a.equipment.join(", ")) : ""}</div>
    ${a.coaching.length ? `<div class="meta">Coaching points: ${esc(a.coaching.slice(0, 4).join(" · "))}</div>` : ""}
    <div class="cbtns"><button class="btn sm" type="button" data-open="${esc(a.id)}">How to run it</button><button class="btn sm" type="button" data-swap="${slot}" data-i="${i}">Swap</button><button class="btn sm" type="button" data-del="${slot}" data-i="${i}">Remove</button></div>
  </div></div>`;
}
function renderBlocks() {
  const t = K.topics[plan.topic], a = ageOf(plan.age);
  $("#blocks").innerHTML = `
  <div class="blk" id="b-warm"><div class="bh"><div><h2>1 · Warm-up and connection</h2><small>Greet every player, set the topic: “Today we practise ${esc(plan.topic.toLowerCase())}.”</small></div>
    <button class="btn sm" type="button" data-add="warm">+ Add activity</button></div>
    ${plan.warm.map((x, i) => actCard("warm", x, i)).join("") || `<p class="empty">No warm-up yet.</p>`}</div>
  <div class="blk" id="b-core"><div class="bh"><div><h2>2 · Core activity: ${esc(plan.theme)}</h2><small>Watch for ${esc(plan.topic.toLowerCase())}: ${esc(t.look.join("; ").toLowerCase())}.</small></div>
    <button class="btn sm" type="button" data-add="core">+ Add activity</button></div>
    ${plan.core.map((x, i) => actCard("core", x, i)).join("") || `<p class="empty">No core activity yet.</p>`}</div>
  <div class="blk r" id="b-ref"><div class="bh"><div><h2>3 · Reflection and discussion</h2><small>Sit in a circle. Ask, listen, praise honest answers.${a.young ? " Keep it short and simple." : " Link it to school and home."}</small></div>${stepper("ref", 0, plan.refMin)}</div>
    <ol class="q">${plan.questions.map((q, i) => `<li><input aria-label="Question ${i + 1}" data-q="${i}" value="${esc(q)}"></li>`).join("")}</ol>
    <button class="btn sm" type="button" id="bMoreQ">+ Add question</button></div>
  <div class="blk t" id="b-close"><div class="bh"><div><h2>4 · Closing takeaway</h2><small>One line every player repeats. End with high fives.</small></div>${stepper("close", 0, plan.closeMin)}</div>
    <input id="fTake" aria-label="Takeaway" value="${esc(plan.takeaway)}" class="take"></div>`;
}

function renderPlan() { renderStrip(); renderSettings(); renderBlocks(); save(); }
function refresh() { renderStrip(); renderBlocks(); save(); }

// ---------- activity detail & picker ----------
const dlg = $("#dlg");
function list(title, arr, tag = "ul") { return arr.length ? `<h4>${title}</h4><${tag}>${arr.map(l => `<li>${esc(l)}</li>`).join("")}</${tag}>` : ""; }
function openAct(id) {
  const a = byId[id]; if (!a) return;
  dlg.innerHTML = `<div class="dhead"><div><h2>${esc(a.title)}</h2><div class="meta">${esc(KIND_LABEL[a.kind])} · ${esc(a.durations.join(" / "))} min · ${esc(a.ages.map(x => ageOf(x).label).join(", "))}</div></div><button class="btn" type="button" data-close>Close</button></div>
  <div class="dlg">
    ${a.categories.map(c => `<span class="tag">${esc(c)}</span>`).join("")}
    ${a.images.map(s => `<img src="${esc(s)}" alt="Set-up diagram">`).join("")}
    ${a.equipment.length ? `<h4>Equipment</h4><p>${esc(a.equipment.join(", "))}</p>` : ""}
    ${list("How to run it", a.instructions, "ol")}${list("Coaching points", a.coaching)}${list("Progressions", a.progression)}
    ${a.links.map(l => `<p><a href="${esc(l)}" target="_blank" rel="noopener">Watch example video</a></p>`).join("")}
    ${a.credits.length ? `<p class="meta">From the logbook of ${esc(a.credits.join(", "))}.</p>` : ""}
    <div class="acts"><button class="btn go" type="button" data-addact="${esc(a.id)}" data-slot="warm">Add to warm-up</button><button class="btn go" type="button" data-addact="${esc(a.id)}" data-slot="core">Add to core</button></div>
  </div>`;
  dlg.showModal(); dlg.scrollTop = 0;
}
function openPicker(slot) {
  const used = usedIds(plan);
  const c = candidates(slot, plan).filter(a => !used.includes(a.id)).sort((x, y) => x.title.localeCompare(y.title));
  const themed = c.filter(a => a.categories.includes(plan.theme)), other = c.filter(a => !a.categories.includes(plan.theme));
  const row = a => `<button type="button" class="lib" data-open="${esc(a.id)}">${thumb(a)}<h3>${esc(a.title)}</h3><span class="meta">${esc(KIND_LABEL[a.kind])} · ${a.minutes} min</span></button>`;
  dlg.innerHTML = `<div class="dhead"><div><h2>Add to ${slot === "warm" ? "warm-up" : "core activity"}</h2><div class="meta">Suitable for ${esc(ageOf(plan.age).label)}</div></div><button class="btn" type="button" data-close>Close</button></div>
  <div class="dlg">${themed.length ? `<h4>${esc(plan.theme)}</h4><div class="libgrid">${themed.map(row).join("")}</div>` : ""}
  ${other.length ? `<h4>Other ideas</h4><div class="libgrid">${other.map(row).join("")}</div>` : ""}
  ${c.length ? "" : `<p class="empty">Every suitable activity is already in this plan.</p>`}</div>`;
  dlg.dataset.slot = slot;
  dlg.showModal(); dlg.scrollTop = 0;
}
function addAct(id, slot) {
  if (usedIds(plan).includes(id)) { toast("Already in this plan"); return; }
  plan[slot].push({ id, min: Math.min(byId[id].minutes, slot === "warm" ? 15 : 20) });
  dlg.close(); go("plan"); refresh(); toast(`Added ${byId[id].title}`);
}

// ---------- text export ----------
function planText(p) {
  const a = ageOf(p.age), L = [];
  L.push(`KHELUM SESSION PLAN`, `${a.label} (${a.years}) · Topic: ${p.topic} · Theme: ${p.theme}`);
  L.push([p.date, p.coach && `Coach: ${p.coach}`, p.group, p.players && `${p.players} players`, `${total(p)} min`].filter(Boolean).join(" · "), "");
  const acts = (title, arr) => { L.push(title); arr.forEach(x => { const t = byId[x.id]; if (!t) return; L.push(`- ${t.title} (${x.min} min)`); if (t.equipment.length) L.push(`  Equipment: ${t.equipment.join(", ")}`); if (t.coaching.length) L.push(`  Coaching points: ${t.coaching.slice(0, 5).join("; ")}`); }); L.push(""); };
  acts(`1. WARM-UP AND CONNECTION`, p.warm);
  acts(`2. CORE ACTIVITY (${p.theme})`, p.core);
  L.push(`3. REFLECTION (${p.refMin} min)`, ...p.questions.filter(Boolean).map(q => `- ${q}`), "");
  L.push(`4. CLOSING TAKEAWAY (${p.closeMin} min)`, `"${p.takeaway}"`);
  if (p.notes) L.push("", `Notes: ${p.notes}`);
  return L.join("\n");
}
async function copyText(txt) {
  try { await navigator.clipboard.writeText(txt); toast("Copied. Paste it into WhatsApp or email."); }
  catch {
    dlg.innerHTML = `<div class="dhead"><h2>Copy this plan</h2><button class="btn" type="button" data-close>Close</button></div><div class="dlg"><textarea id="copyBox" style="min-height:50vh">${esc(txt)}</textarea></div>`;
    dlg.showModal(); const b = $("#copyBox"); b.focus(); b.select();
  }
}

// ---------- library ----------
function renderLibrary() {
  const q = $("#lQ").value.trim().toLowerCase(), age = $("#lAge").value, th = $("#lTheme").value, k = $("#lKind").value;
  const res = ACTS.filter(a => (!age || a.ages.includes(age)) && (!th || a.categories.includes(th)) && (!k || a.kind === k) &&
    (!q || [a.title, ...a.instructions, ...a.coaching, ...a.equipment].join(" ").toLowerCase().includes(q)));
  $("#lCount").textContent = `${res.length} of ${ACTS.length} activities`;
  $("#libGrid").innerHTML = res.map(a => `<button type="button" class="lib" data-open="${esc(a.id)}">${thumb(a)}<h3>${esc(a.title)}</h3>
    <span>${a.categories.map(c => `<span class="tag">${esc(c)}</span>`).join("")}<span class="tag k">${esc(KIND_LABEL[a.kind])}</span></span>
    <span class="meta">${a.minutes} min · ${esc(a.ages.map(x => ageOf(x).label).join(", "))}</span></button>`).join("") || `<p class="empty">No activity matches. Try clearing a filter.</p>`;
}
$("#lAge").innerHTML = `<option value="">All ages</option>` + K.ages.map(a => `<option value="${a.id}">${esc(a.label)}</option>`).join("");
$("#lTheme").innerHTML = `<option value="">All themes</option>` + K.themes.map(t => `<option>${esc(t)}</option>`).join("");
for (const id of ["#lQ", "#lAge", "#lTheme", "#lKind"]) $(id).addEventListener("input", renderLibrary);

// ---------- saved ----------
function renderSaved() {
  const all = LS.get("khelum.plans", []);
  $("#savedList").innerHTML = all.length ? all.map((p, i) => `<div class="panel sv"><div><h3>${esc(p.date)} · ${esc(ageOf(p.age).label)} · ${esc(p.topic)}</h3>
    <div class="meta">${esc(p.theme)} · ${esc([...p.warm, ...p.core].map(x => byId[x.id]?.title).filter(Boolean).join(", "))}${p.group ? " · " + esc(p.group) : ""}</div></div>
    <div class="cbtns"><button class="btn sm" type="button" data-load="${i}">Open</button><button class="btn sm" type="button" data-copyp="${i}">Copy</button><button class="btn sm" type="button" data-rm="${i}">Delete</button></div></div>`).join("")
    : `<p class="empty">No saved plans yet. Build one on the Plan tab and press “Save plan”.</p>`;
}

// ---------- guide ----------
$("#flowList").innerHTML = K.flow.map(f => `<li>${esc(f)}</li>`).join("");
$("#laws").innerHTML = K.laws.map((l, i) => `<div class="law"><b class="n">${i + 1}</b><div><b>${esc(l[0])}</b><p>${esc(l[1])}</p><p><i>Why it matters:</i> ${esc(l[2])}</p></div></div>`).join("");


// ---------- sharing ----------
const PUBLIC_URL = "https://designili.github.io/khelum_coaching_session_plan/";
const onPublicSite = location.protocol === "https:" && location.hostname.endsWith("github.io");
const APP_URL = onPublicSite ? location.origin + location.pathname : PUBLIC_URL;
const b64 = s => btoa(unescape(encodeURIComponent(s))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const unb64 = s => decodeURIComponent(escape(atob(s.replace(/-/g, "+").replace(/_/g, "/"))));
const SHARE_KEYS = ["age", "topic", "theme", "length", "date", "coach", "group", "warm", "core", "refMin", "closeMin", "questions", "takeaway"];
function planLink(p) { const o = {}; SHARE_KEYS.forEach(k => o[k] = p[k]); return APP_URL + "#p=" + b64(JSON.stringify(o)); }
function readSharedPlan() {
  const m = location.hash.match(/^#p=([\w-]+)/); if (!m) return null;
  try {
    const o = JSON.parse(unb64(m[1])), p = newPlan({ age: o.age, topic: o.topic, theme: o.theme, length: o.length });
    SHARE_KEYS.forEach(k => { if (o[k] !== undefined) p[k] = o[k]; });
    p.warm = (p.warm || []).filter(x => byId[x.id]); p.core = (p.core || []).filter(x => byId[x.id]);
    if (!ageOf(p.age) || !K.topics[p.topic]) return null;
    p.notes = ""; return p;
  } catch { return null; }
}
let qrLib;
function loadQR() {
  return qrLib || (qrLib = new Promise((ok, no) => { const s = document.createElement("script"); s.src = "lib/qrcode.js"; s.onload = ok; s.onerror = no; document.head.appendChild(s); }));
}
function shareDialog(title, intro, url, extra = "") {
  dlg.innerHTML = `<div class="dhead"><h2>${esc(title)}</h2><button class="btn" type="button" data-close>Close</button></div>
  <div class="dlg"><p>${intro}</p><input id="shareUrl" readonly value="${esc(url)}" aria-label="Link">
  <div class="acts"><button class="btn go" type="button" id="bCopyLink">Copy link</button><button class="btn" type="button" id="bNative">Share…</button></div>
  <div class="qr" id="qr" aria-label="QR code for the link"></div>${extra}</div>`;
  dlg.showModal();
  if (!navigator.share) $("#bNative").hidden = true;
  $("#bCopyLink").onclick = async () => { try { await navigator.clipboard.writeText(url); toast("Link copied"); } catch { const i = $("#shareUrl"); i.focus(); i.select(); toast("Select the link and copy it"); } };
  $("#bNative").onclick = async () => { try { await navigator.share({ title: "Khelum session planner", url }); } catch {} };
  loadQR().then(() => { const q = qrcode(0, "L"); q.addData(url); q.make(); $("#qr").innerHTML = q.createImgTag(6, 0, "QR code for the link"); })
    .catch(() => { $("#qr").hidden = true; });
}
const INSTALL = `<h4>Put it on your phone</h4><ol class="steps">
  <li><b>Android (Chrome):</b> open the link, tap the ⋮ menu, then <i>Add to Home screen</i> or <i>Install app</i>.</li>
  <li><b>iPhone (Safari):</b> open the link, tap the Share button, then <i>Add to Home Screen</i>.</li></ol>
  <p class="meta">After the first visit it works offline on the field, diagrams included. Saved plans stay on each coach's own phone.</p>`;

// ---------- routing ----------
const VIEWS = ["plan", "library", "saved", "guide"];
function go(v) { if (location.hash !== "#" + v) location.hash = v; else show(); }
function show() {
  const v = VIEWS.includes(location.hash.slice(1)) ? location.hash.slice(1) : "plan";
  VIEWS.forEach(x => $("#v-" + x).classList.toggle("on", x === v));
  document.querySelectorAll("nav a").forEach(a => a.dataset.v === v ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current"));
  if (v === "library") { if (!show.lib) { $("#lAge").value = plan.age; show.lib = 1; } renderLibrary(); }
  if (v === "saved") renderSaved();
}
addEventListener("hashchange", () => { const sp = readSharedPlan(); if (sp) { plan = sp; renderPlan(); location.hash = "plan"; toast("Opened a shared plan. Press “Save plan” to keep it."); } else show(); });

// ---------- events ----------
document.addEventListener("click", e => {
  const b = e.target.closest("button,[data-to]"); if (!b) return;
  const d = b.dataset;
  if (d.k) {
    const v = d.k === "length" ? +d.v : d.v;
    const prefs = { age: plan.age, topic: plan.topic, theme: plan.theme, length: plan.length, [d.k]: v };
    plan = newPlan({ ...prefs, date: plan.date, players: plan.players, coach: plan.coach, group: plan.group, notes: plan.notes });
    LS.set("khelum.prefs", { ...prefs, coach: plan.coach, group: plan.group });
    renderPlan();
  } else if (d.to) { go("plan"); document.getElementById(d.to)?.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" }); }
  else if (d.step) {
    const n = +d.d;
    if (d.step === "ref") plan.refMin = Math.max(0, plan.refMin + n);
    else if (d.step === "close") plan.closeMin = Math.max(0, plan.closeMin + n);
    else { const x = plan[d.step][+d.i]; x.min = Math.max(5, x.min + n); }
    refresh();
  } else if (d.swap) {
    const x = plan[d.swap][+d.i], c = pickFor(d.swap, plan, usedIds(plan));
    if (c) { x.id = c.id; refresh(); toast(`Swapped in ${c.title}`); } else toast("No other suitable activity");
  } else if (d.del) { plan[d.del].splice(+d.i, 1); refresh(); }
  else if (d.add) openPicker(d.add);
  else if (d.open) openAct(d.open);
  else if (d.addact) addAct(d.addact, d.slot);
  else if ("close" in d) dlg.close();
  else if (b.id === "bBuild") { plan = newPlan({ age: plan.age, topic: plan.topic, theme: plan.theme, length: plan.length, date: plan.date, players: plan.players, coach: plan.coach, group: plan.group }); renderPlan(); toast("Fresh session ideas"); }
  else if (b.id === "bMoreQ") { plan.questions.push(""); refresh(); document.querySelector(`[data-q="${plan.questions.length - 1}"]`)?.focus(); }
  else if (b.id === "bSave") {
    const all = LS.get("khelum.plans", []), i = all.findIndex(p => p.id === plan.id);
    if (i >= 0) all[i] = structuredClone(plan); else all.unshift(structuredClone(plan));
    LS.set("khelum.plans", all); toast("Plan saved on this device");
  } else if (b.id === "bCopy") copyText(planText(plan));
  else if (b.id === "bShareApp") shareDialog("Share the planner", "Send this link to other coaches. It opens in any phone or computer browser, with no sign-in.", APP_URL, INSTALL);
  else if (b.id === "bSharePlan") shareDialog("Share this plan", `Anyone who opens this link gets a copy of this session (${esc(ageOf(plan.age).label)}, ${esc(plan.topic)}, ${esc(plan.theme)}). Your notes are not included.`, planLink(plan));
  else if (b.id === "bPrint") { try { window.print(); } catch { toast("Printing is not available here"); } }
  else if (d.load) { plan = structuredClone(LS.get("khelum.plans", [])[+d.load]); go("plan"); renderPlan(); }
  else if (d.copyp) copyText(planText(LS.get("khelum.plans", [])[+d.copyp]));
  else if (d.rm) { const all = LS.get("khelum.plans", []); all.splice(+d.rm, 1); LS.set("khelum.plans", all); renderSaved(); toast("Deleted"); }
});
dlg.addEventListener("click", e => { if (e.target === dlg) dlg.close(); });
document.addEventListener("input", e => {
  const t = e.target, map = { fDate: "date", fPlayers: "players", fCoach: "coach", fGroup: "group", fNotes: "notes", fTake: "takeaway" };
  if (map[t.id]) { plan[map[t.id]] = t.value; if (t.id === "fCoach" || t.id === "fGroup") LS.set("khelum.prefs", { ...LS.get("khelum.prefs", {}), [map[t.id]]: t.value }); save(); if (t.id === "fDate") renderStrip(); }
  else if (t.dataset.q !== undefined) { plan.questions[+t.dataset.q] = t.value; save(); }
});
if (window.self !== window.top) $("#bPrint").hidden = true;

const shared = readSharedPlan();
if (shared) { plan = shared; try { history.replaceState(null, "", location.pathname + location.search + "#plan"); } catch {} }
renderPlan(); show();
if (shared) toast(`Opened a shared plan${shared.coach ? " from " + shared.coach : ""}. Press “Save plan” to keep it.`);
if ("serviceWorker" in navigator && onPublicSite) navigator.serviceWorker.register("sw.js").catch(() => {});
}
