// Sample people and data for demo mode only. Never sent anywhere.
(() => {
const ds = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const id = n => `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`;
let seq = 1000;
const nid = () => id(seq++);
const t0 = new Date().toISOString();
const stamp = o => ({ created_at: t0, updated_at: t0, ...o });

window.HubSeed = function () {
  const today = new Date(); today.setHours(12, 0, 0, 0);
  const mon = new Date(today); mon.setDate(mon.getDate() - ((mon.getDay() + 6) % 7) - 7); // Monday last week
  const ADMIN = id(1), DRIVER = id(2), PEMA = id(3), KARMA = id(4), DAWA = id(5);
  const PROG = id(100), G1 = id(201), G2 = id(202);
  const end = new Date(mon); end.setDate(end.getDate() + 7 * 7);
  const db = {
    v: 1,
    profiles: [
      stamp({ id: ADMIN, email: "admin@khelum.demo", full_name: "Sonam Admin", phone: "", is_admin: true }),
      stamp({ id: DRIVER, email: "tenzing@khelum.demo", full_name: "Tenzing Bhutia", phone: "+91 98000 00002", is_admin: false }),
      stamp({ id: PEMA, email: "pema@khelum.demo", full_name: "Pema Lepcha", phone: "+91 98000 00003", is_admin: false }),
      stamp({ id: KARMA, email: "karma@khelum.demo", full_name: "Karma Sherpa", phone: "", is_admin: false }),
      stamp({ id: DAWA, email: "dawa@khelum.demo", full_name: "Dawa Tamang", phone: "", is_admin: false }),
    ],
    programs: [stamp({ id: PROG, name: "Winter MCFC Program TNA", description: "Winter camp for school children in Gangtok, three sessions a week.", start_date: ds(mon), end_date: ds(end), created_by: ADMIN,
      details: { venue: "Paljor Stadium, Gangtok", map: { text: "27.3314, 88.6138", lat: 27.3314, lng: 88.6138, link: "" }, schedule: "Mon, Wed, Fri · 4–5 pm",
        goals: ["Every child plays and touches the ball often", "Players can name one life skill they practised each week", "80% attendance across the camp"],
        principles: ["Ask, don't tell: players find the answer", "Games first, drills second", "Praise effort, not only goals"],
        musts: ["Start on time, every time", "Attendance taken at every session", "No shouting at children", "Water break every 20 minutes"] } }),
      // a finished programme, so the admin can try archiving
      stamp({ id: id(101), name: "Summer Football Camp 2026", description: "Two-week summer camp.", start_date: "2026-06-01", end_date: "2026-06-14", created_by: ADMIN, archived: false, details: { venue: "Namchi ground" } })],
    // a finished programme, so the admin can try archiving
    program_members: [
      stamp({ id: nid(), program_id: PROG, user_id: DRIVER, role: "driver" }),
      stamp({ id: nid(), program_id: PROG, user_id: PEMA, role: "coach" }),
      stamp({ id: nid(), program_id: PROG, user_id: KARMA, role: "coach" }),
    ],
    groups: [
      stamp({ id: G1, program_id: PROG, name: "Snow Leopards", age_group: "U8,U10", grade: "Class 2–4", gender: "mixed", max_players: 16, level: "beginner", venue: "Paljor Stadium, ground B", created_by: DRIVER }),
      stamp({ id: G2, program_id: PROG, name: "Red Pandas", age_group: "U12", gender: "girls", max_players: 14, level: "foundation", venue: "School ground", created_by: DRIVER }),
    ],
    group_coaches: [stamp({ id: nid(), group_id: G1, user_id: PEMA }), stamp({ id: nid(), group_id: G2, user_id: KARMA })],
    invites: [stamp({ id: nid(), email: "dawa@khelum.demo", program_id: PROG, role: "coach", group_id: G1, invited_by: DRIVER, accepted_at: null, full_name: "Dawa Tamang", phone: "+91 98000 00005" })],
    program_roles: [
      stamp({ id: nid(), program_id: PROG, title: "Kit lead", expect: "Bibs, balls and cones ready before every session", due: ds(new Date(mon.getTime() + 2 * 864e5)), user_id: PEMA, email: "", done: false, created_by: DRIVER }),
      stamp({ id: nid(), program_id: PROG, title: "Parent contact", expect: "Sends families a short update every week", due: ds(new Date(mon.getTime() + 9 * 864e5)), user_id: KARMA, email: "", done: false, created_by: DRIVER }),
      stamp({ id: nid(), program_id: PROG, title: "Photos and stories", expect: "Shares three photos and one player story each week", due: ds(new Date(mon.getTime() + 12 * 864e5)), user_id: null, email: "dawa@khelum.demo", done: false, created_by: DRIVER }),
    ],
    players: [], sessions: [], player_notes: [],
    library_items: [stamp({ id: id(300), title: "Rondo 4 v 1", kind: "Technical", categories: ["Passing & Receiving"], ages: ["U10", "U12", "U13"], minutes: 15,
      equipment: ["markers", "1 ball", "bibs"], instructions: ["Mark a 10 x 10 m square.", "Four players on the outside keep the ball from one defender in the middle.", "The player who loses the ball goes in the middle."],
      coaching: ["Open body to receive", "Call a name before passing", "Two touches at most"], files: [], created_by: DRIVER })],
  };
  const boys = ["Aarav Rai", "Bibek Gurung", "Chiran Subba", "Dorjee Bhutia", "Hemant Chettri", "Karan Pradhan", "Lakpa Sherpa", "Nima Lepcha"];
  const girls = ["Anisha Rai", "Bhumika Gurung", "Diki Bhutia", "Grace Lepcha", "Jyoti Tamang", "Mingma Sherpa", "Pooja Chettri", "Rinzing Lepcha", "Sanju Subba", "Tashi Doma", "Usha Pradhan", "Yangchen Bhutia"];
  const add = (g, name, gender) => { const p = stamp({ id: nid(), group_id: g, full_name: name, gender, active: true }); db.players.push(p); return p; };
  boys.forEach(n => add(G1, n, "male")); girls.slice(0, 5).forEach(n => add(G1, n, "female"));
  girls.forEach(n => add(G2, n, "female"));
  // calendar: Mon, Wed, Fri at 4 pm, 18 sessions, first is onboarding, every third Friday a game day
  const cal = (g, total, hour) => {
    const days = [1, 3, 5]; let n = 0; const d = new Date(mon);
    while (n < total) {
      if (days.includes(d.getDay())) {
        n++;
        const date = ds(d), past = date < ds(today);
        const kind = n === 1 ? "onboarding" : (d.getDay() === 5 && n % 3 === 0 ? "gameday" : "training");
        const s = stamp({ id: nid(), group_id: g, date, start_time: `${hour}:00`, end_time: `${hour + 1}:00`, kind, status: "unplanned", plan: null, attendance: {}, attachments: [], notes: "", created_by: DRIVER });
        if (past) {
          const ps = db.players.filter(p => p.group_id === g);
          ps.forEach((p, i) => { if ((i * 7 + n) % 9) s.attendance[p.id] = true; });
          s.status = "done";
          s.plan = { topic: ["Teamwork", "Respect", "Focus", "Communication"][n % 4], theme: "Ball Mastery", length: 60, refMin: 10, closeMin: 5,
            warm: [{ id: "directions", title: "Directions", min: 15 }], core: [{ id: "caterpillar", title: "Caterpillar", min: 30 }] };
          s.notes = n === 1 ? "Names, rules and a fun game. Good energy." : "";
        }
        db.sessions.push(s);
      }
      d.setDate(d.getDate() + 1);
    }
  };
  cal(G1, 18, 16); cal(G2, 18, 17);
  const p1 = db.players[0], p2 = db.players.find(p => p.group_id === G2);
  const past = db.sessions.filter(s => s.status === "done");
  if (past[0]) {
    db.player_notes.push(stamp({ id: nid(), player_id: p1.id, group_id: G1, date: past[0].date, note: "Shy at first, joined in by the end. Pair with Bibek next time.", author_id: PEMA }));
    db.player_notes.push(stamp({ id: nid(), player_id: p2.id, group_id: G2, date: past[0].date, note: "Strong left foot. Helped others with the rules.", author_id: KARMA }));
  }
  // stars and moons: one player close to a check-in, a few stars for good play and behaviour
  db.player_marks = [];
  const g1done = past.filter(s => s.group_id === G1), kid = db.players.find(p => p.full_name === "Hemant Chettri"), star = db.players.find(p => p.full_name === "Anisha Rai");
  const mark = (p, s, kind, tags, note, i) => db.player_marks.push({ id: nid(), player_id: p.id, group_id: G1, session_id: s.id, date: s.date, kind, tags, note, author_id: PEMA, created_at: new Date(Date.parse(s.date) + i * 1000).toISOString(), updated_at: t0 });
  g1done.slice(-3).forEach((s, i) => { if (kid) mark(kid, s, "moon", [["tired", "alone", "upset"][i]], i === 2 ? "Sat out twice, did not want to talk." : "", i); });
  g1done.slice(-4).forEach((s, i) => { if (star) mark(star, s, "star", [["teamwork"], ["leadership", "communication"], ["skill"], ["kindness", "teamwork"]][i], i === 1 ? "Organised her team at kick-off." : "", i); });
  if (g1done[0]) mark(db.players[1], g1done[0], "star", ["effort"], "", 0);
  return db;
};

window.HubSeedChat = function (db) {
  const p = db.programs[0]; if (!p) return [];
  const at = h => new Date(Date.now() - h * 3600e3).toISOString();
  return [
    { id: id(900), program_id: p.id, user_id: id(2), body: "Welcome to the winter camp chat. Post plans, photos and questions here.", file: null, created_at: at(50) },
    { id: id(901), program_id: p.id, user_id: id(3), body: "Snow Leopards had 13 of 13 today. Great start!", file: null, created_at: at(26) },
    { id: id(902), program_id: p.id, user_id: id(4), body: "Can someone bring extra bibs on Friday?", file: null, created_at: at(3) },
  ];
};
})();
