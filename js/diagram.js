// Khelum activity diagrams: one simple, consistent picture per activity.
// Same symbols everywhere: pitch with its size, cones, markers, players (blue / red),
// chasers (yellow), keepers (purple), coach (C), balls, goals, gates, hoops.
// Lines: run = dotted, dribble = wavy, pass = solid, shot = thick yellow.
//
// A diagram is a short script, one command per ";" (x and y go 0-100 across the pitch):
//   A x y [b]   blue player (b = with a ball)     B   red player      N   chaser / it (yellow)
//   K x y [b]   keeper                            C x y   coach        o x y   ball
//   c x y  cone      m x y  marker      h x y  hoop      T x y  gate across   V x y  gate up-down
//   G x y l|r|t|b  goal on that side    g x y l|r|t|b  mini goal
//   z x y w h  zone    L x1 y1 x2 y2  line    O cx cy r  circle    t x y text  label
//   r / d / p / s  x y x y [x y …]  run / dribble / pass / shot (3 points bend, more go straight)
(function () {
  const W = 320, H = 240, X0 = 20, Y0 = 20, PW = 280, PH = 184;
  const X = x => +(X0 + x * PW / 100).toFixed(1), Y = y => +(Y0 + y * PH / 100).toFixed(1);
  const COL = { A: "#1f6fe5", B: "#e5432d", N: "#ffd21f", K: "#8b5cf6" };
  const LINE = { r: "#ffffff", d: "#ffffff", p: "#ffffff", s: "#ffd21f" };

  // ---------- drawing ----------
  function samples(pts) { // pixel points along the path
    if (pts.length === 3) { const out = []; for (let i = 0; i <= 24; i++) { const t = i / 24, u = 1 - t;
      out.push([u * u * pts[0][0] + 2 * u * t * pts[1][0] + t * t * pts[2][0], u * u * pts[0][1] + 2 * u * t * pts[1][1] + t * t * pts[2][1]]); } return out; }
    const out = []; for (let i = 0; i < pts.length - 1; i++) { const [a, b] = [pts[i], pts[i + 1]], n = Math.max(2, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 3));
      for (let j = i ? 1 : 0; j <= n; j++) out.push([a[0] + (b[0] - a[0]) * j / n, a[1] + (b[1] - a[1]) * j / n]); } return out;
  }
  function wave(ps) { // wavy copy of a path, flat at both ends
    let L = 0; const acc = [0]; for (let i = 1; i < ps.length; i++) acc.push(L += Math.hypot(ps[i][0] - ps[i - 1][0], ps[i][1] - ps[i - 1][1]));
    return ps.map((p, i) => { const a = ps[Math.max(0, i - 1)], b = ps[Math.min(ps.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1;
      const k = Math.min(1, acc[i] / 8, (L - acc[i]) / 10), off = 2.6 * k * Math.sin(acc[i] / 3.2); return [p[0] - dy / l * off, p[1] + dx / l * off]; });
  }
  function arrow(kind, raw) {
    const pts = []; for (let i = 0; i + 1 < raw.length; i += 2) pts.push([X(+raw[i]), Y(+raw[i + 1])]);
    if (pts.length < 2) return "";
    let ps = samples(pts); const end = ps[ps.length - 1];
    // stop the line short of the arrow tip
    let back = ps.length - 1; while (back > 0 && Math.hypot(end[0] - ps[back][0], end[1] - ps[back][1]) < 7) back--;
    const tail = ps[back], ang = Math.atan2(end[1] - tail[1], end[0] - tail[0]);
    let line = ps.slice(0, back + 1); if (kind === "d") line = wave(line);
    const c = LINE[kind], w = kind === "s" ? 3 : 2;
    const d = "M" + line.map(p => p[0].toFixed(1) + " " + p[1].toFixed(1)).join("L");
    const hl = kind === "s" ? 9 : 8, hw = kind === "s" ? 5 : 4.2;
    const tip = `${end[0].toFixed(1)},${end[1].toFixed(1)} ${(end[0] - hl * Math.cos(ang) + hw * Math.sin(ang)).toFixed(1)},${(end[1] - hl * Math.sin(ang) - hw * Math.cos(ang)).toFixed(1)} ${(end[0] - hl * Math.cos(ang) - hw * Math.sin(ang)).toFixed(1)},${(end[1] - hl * Math.sin(ang) + hw * Math.cos(ang)).toFixed(1)}`;
    const dash = kind === "r" ? ` stroke-dasharray="0.1 5"` : "";
    return `<path d="${d}" fill="none" stroke="#0b2e1a" stroke-opacity=".35" stroke-width="${w + 2}" stroke-linecap="round" stroke-linejoin="round"${dash}/><path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${dash}/><polygon points="${tip}" fill="${c}" stroke="#0b2e1a" stroke-opacity=".4" stroke-width=".8"/>`;
  }
  const ball = (x, y) => `<circle cx="${x}" cy="${y}" r="3.6" fill="#fff" stroke="#14202b" stroke-width="1.2"/><circle cx="${x}" cy="${y}" r="1.2" fill="#14202b"/>`;
  const person = (x, y, fill, label, dark) => `<circle cx="${x}" cy="${y + 1}" r="7.4" fill="#0b2e1a" opacity=".25"/><circle cx="${x}" cy="${y}" r="7" fill="${fill}" stroke="#fff" stroke-width="1.8"/>${label ? `<text x="${x}" y="${y + 3.3}" text-anchor="middle" font-size="9.5" font-weight="800" fill="${dark ? "#14202b" : "#fff"}">${label}</text>` : ""}`;
  const cone = (x, y) => `<polygon points="${x},${y - 6} ${x + 4.6},${y + 3.6} ${x - 4.6},${y + 3.6}" fill="#ff8a1f" stroke="#7a3a00" stroke-width=".9" stroke-linejoin="round"/><line x1="${x - 2.6}" y1="${y - .6}" x2="${x + 2.6}" y2="${y - .6}" stroke="#fff" stroke-width="1.2"/>`;
  const marker = (x, y) => `<ellipse cx="${x}" cy="${y}" rx="4.4" ry="2.6" fill="#ffe14d" stroke="#8a6d00" stroke-width=".9"/>`;
  function goal(x, y, side, mini) {
    const L = mini ? 22 : 40, D = mini ? 6 : 8; // length along the line, depth
    if (side === "l" || side === "r") { const s = side === "l" ? -1 : 1, x2 = x + s * D;
      return `<rect x="${Math.min(x, x2)}" y="${y - L / 2}" width="${D}" height="${L}" fill="#fff" fill-opacity=".3" stroke="#fff" stroke-width="2.2"/>`; }
    const s = side === "t" ? -1 : 1, y2 = y + s * D;
    return `<rect x="${x - L / 2}" y="${Math.min(y, y2)}" width="${L}" height="${D}" fill="#fff" fill-opacity=".3" stroke="#fff" stroke-width="2.2"/>`;
  }

  function draw(spec, label) {
    const cmds = String(spec.d || "").split(";").map(s => s.trim()).filter(Boolean).map(s => s.split(/\s+/));
    const under = [], mid = [], lines = [], top = [];
    for (const [k, ...a] of cmds) {
      const x = X(+a[0]), y = Y(+a[1]);
      if (k === "z") under.push(`<rect x="${x}" y="${y}" width="${(+a[2] * PW / 100).toFixed(1)}" height="${(+a[3] * PH / 100).toFixed(1)}" rx="3" fill="#fff" fill-opacity=".13" stroke="#fff" stroke-opacity=".7" stroke-width="1.4" stroke-dasharray="5 4"/>`);
      else if (k === "L") under.push(`<line x1="${x}" y1="${y}" x2="${X(+a[2])}" y2="${Y(+a[3])}" stroke="#fff" stroke-opacity=".85" stroke-width="1.8"/>`);
      else if (k === "O") under.push(`<ellipse cx="${x}" cy="${y}" rx="${(+a[2] * PW / 100).toFixed(1)}" ry="${(+a[2] * PW / 100).toFixed(1)}" fill="#fff" fill-opacity=".08" stroke="#fff" stroke-opacity=".75" stroke-width="1.6" stroke-dasharray="6 4"/>`);
      else if (k === "c") mid.push(cone(x, y));
      else if (k === "m") mid.push(marker(x, y));
      else if (k === "h") mid.push(`<circle cx="${x}" cy="${y}" r="9" fill="none" stroke="#c03cf0" stroke-width="2.6"/>`);
      else if (k === "T") mid.push(cone(x - 8, y) + cone(x + 8, y));
      else if (k === "V") mid.push(cone(x, y - 8) + cone(x, y + 8));
      else if (k === "G" || k === "g") mid.push(goal(x, y, a[2], k === "g"));
      else if ("rdps".includes(k) && k.length === 1) lines.push(arrow(k, a));
      else if (k === "o") top.push(ball(x, y));
      else if (k === "C") top.push(person(x, y, "#10243a", "C"));
      else if ("ABNK".includes(k) && k.length === 1) top.push(person(x, y, COL[k], "", k === "N") + (a[2] === "b" ? ball(x + 6.5, y + 5.5) : ""));
      else if (k === "t") top.push(`<text x="${x}" y="${y}" text-anchor="middle" font-size="10" font-weight="700" fill="#fff" stroke="#0b2e1a" stroke-width="2.6" paint-order="stroke">${esc(a.slice(2).join(" "))}</text>`);
    }
    const stripes = [0, 1, 2, 3, 4, 5, 6].map(i => i % 2 ? "" : `<rect x="${X0 + i * PW / 7}" y="${Y0}" width="${PW / 7}" height="${PH}" fill="#fff" fill-opacity=".05"/>`).join("");
    const box = spec.box === false ? "" : `<rect x="${X0}" y="${Y0}" width="${PW}" height="${PH}" fill="none" stroke="#fff" stroke-width="2.2" rx="2"/>`;
    const size = spec.s ? `<g><rect x="${W / 2 - 34}" y="${H - 16}" width="68" height="14" rx="7" fill="#0b2e1a" fill-opacity=".55"/><text x="${W / 2}" y="${H - 5.6}" text-anchor="middle" font-size="9.5" font-weight="700" fill="#fff">↔ ${esc(spec.s)}</text></g>` : "";
    return `<svg class="diag" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(label ? `Set-up: ${label}` : "Set-up diagram")}" font-family="system-ui,sans-serif">
<rect width="${W}" height="${H}" rx="14" fill="#2f8a47"/>${stripes}${box}${under.join("")}${mid.join("")}${lines.join("")}${top.join("")}${size}</svg>`;
  }
  function esc(s) { return String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]); }

  // ---------- templates ----------
  const SC = [[16, 20], [44, 14], [76, 18], [88, 50], [62, 46], [32, 48], [14, 80], [44, 84], [74, 80], [86, 86], [54, 26], [26, 30]];
  const DRIB = [[16, 20, 28, 34, 36, 24], [62, 46, 70, 60, 58, 66], [14, 80, 22, 66, 32, 70], [76, 18, 66, 30, 56, 22]];
  const ppl = (n, code = "A", ball = true, from = 0) => SC.slice(from, from + n).map(([x, y]) => `${code} ${x} ${y}${ball ? " b" : ""}`).join(";");
  const dribs = (n = 3) => DRIB.slice(0, n).map(([a, b, c, d, e, f]) => `d ${a + 3} ${b + 4} ${c} ${d} ${e} ${f}`).join(";");
  const scatter = (code, pts) => pts.map(([x, y]) => `${code} ${x} ${y}`).join(";");
  const CONES = [[30, 30], [56, 18], [70, 36], [44, 60], [24, 64], [80, 68], [58, 82], [12, 44]];
  const GATES = [[28, 26], [66, 30], [48, 54], [22, 70], [78, 70], [56, 86]];
  const T = {
    // everyone with a ball in a square, moving freely
    free: (o = {}) => `${ppl(o.n || 8)};${dribs(o.dr || 3)};C 50 -6${o.x ? ";" + o.x : ""}`,
    // free dribbling with chasers who have no ball
    chase: (o = {}) => `${ppl(o.n || 7)};${scatter("N", (o.it || [[50, 66], [72, 64]]))};${(o.it || [[50, 66], [72, 64]]).map(([x, y], i) => `r ${x - 3} ${y - 4} ${x - 10} ${y - 14} ${SC[i ? 4 : 5][0] + 4} ${SC[i ? 4 : 5][1] + 5}`).join(";")};${dribs(2)};C 50 -6${o.x ? ";" + o.x : ""}`,
    // relay lines at one end, a course in front
    relay: (o = {}) => { const lanes = o.lanes || 3, xs = lanes === 2 ? [30, 70] : lanes === 4 ? [16, 39, 61, 84] : [20, 50, 80];
      return xs.map((x, i) => `A ${x} 92 b;A ${x} 102;${o.course === "zig" ? `c ${x - 6} 70;c ${x + 6} 52;c ${x - 6} 34;m ${x} 12;${i === 0 ? `d ${x + 2} 86 ${x - 10} 70 ${x + 10} 52 ${x - 10} 34 ${x} 16` : ""}` : o.course === "slalom" ? `c ${x} 72;c ${x} 54;c ${x} 36;m ${x} 14;${i === 0 ? `d ${x + 3} 86 ${x + 8} 72 ${x - 8} 54 ${x + 8} 36 ${x} 18` : ""}` : `m ${x} 14;${i === 0 ? `d ${x} 84 ${x} 18` : ""}`}`).join(";") + `;C 50 -6${o.x ? ";" + o.x : ""}`; },
    // pairs passing across a gap
    pairs: (o = {}) => [[18, 22], [52, 22], [18, 54], [52, 54], [18, 86], [52, 86]].slice(0, o.n || 3 * 2).filter((_, i) => i % 2 === 0).map(([x, y], i) => `A ${x} ${y} b;A ${x + 50} ${y};${o.gate !== false ? `V ${x + 25} ${y}` : ""};${i === 0 ? `p ${x + 7} ${y - 2} ${x + 43} ${y - 2};r ${x + 50} ${y + 7} ${x + 56} ${y + 14} ${x + 44} ${y + 16}` : i === 1 ? `p ${x + 43} ${y + 3} ${x + 7} ${y + 3}` : ""}`).join(";") + ";C -2 -6" + (o.x ? ";" + o.x : ""),
    // small-sided game, two teams
    game: (o = {}) => { const ends = o.ends || "goals", n = o.n || 4;
      const A = [[30, 30], [22, 70], [44, 52], [40, 14]].slice(0, n), B = [[62, 36], [70, 66], [56, 80], [80, 16]].slice(0, n);
      let s = scatter("A", A) + ";" + scatter("B", B) + ";o 47 56";
      if (ends === "goals") s += ";G 100 50 r;G 0 50 l";
      if (ends === "mini2") s += ";g 100 22 r;g 100 78 r;g 0 22 l;g 0 78 l";
      if (ends === "mini") s += ";g 100 50 r;g 0 50 l";
      if (ends === "line") s += ";L 100 0 100 100;L 0 0 0 100";
      if (ends === "zone") s += ";z 88 0 12 100;z 0 0 12 100";
      if (ends === "cones") s += ";c 98 25;c 98 50;c 98 75;c 2 25;c 2 50;c 2 75";
      if (ends === "target") s += ";A 103 50;B -3 50";
      s += ";p 47 54 66 46 86 42;r 22 70 46 82 66 76";
      if (ends === "goals" || ends === "mini" || ends === "mini2") s += `;s 86 42 ${ends === "mini2" ? "99 26" : "99 46"}`;
      else if (ends === "line" || ends === "zone") s += ";d 86 42 94 34 99 32";
      return s + ";C 50 -6" + (o.x ? ";" + o.x : ""); },
    // keep-ball: players on the edges, defenders inside
    rondo: (o = {}) => { const a = o.a || 4, b = o.b || 1, P = [[50, 4], [96, 50], [50, 96], [4, 50], [86, 12]].slice(0, a), D = [[46, 44], [60, 60]].slice(0, b);
      return scatter("A", P) + ";" + scatter("B", D) + `;o 54 10;p 54 8 88 44;p 92 56 56 92;r 8 56 18 82 40 92;r 42 50 70 30 88 40;C -2 -6` + (o.x ? ";" + o.x : ""); },
    // one against one in lanes
    duel: (o = {}) => `L 0 50 100 50;A 10 25 b;B 54 25;d 16 30 34 40 46 20 ${o.end || 96} 28;r 50 30 40 34;A 10 75 b;B 54 75;d 16 80 30 66 52 82 ${o.end || 96} 76;r 50 70 42 74;L 100 0 100 100;C -2 -6` + (o.x ? ";" + o.x : ""),
    // keeper in goal
    keeper: (o = {}) => `G 50 0 t;K 50 10;C 50 64 b;A 22 58 b;A 78 58 b;s 48 58 50 16;p 24 52 36 32 46 14;${o.x || ""}`,
    // circle of players
    ring: (o = {}) => `O 50 50 28;${[0, 45, 90, 135, 180, 225, 270, 315].slice(0, o.n || 8).map(d => `A ${(50 + 28 * Math.cos(d * Math.PI / 180)).toFixed(0)} ${(50 + 44 * Math.sin(d * Math.PI / 180)).toFixed(0)}${o.ball ? " b" : ""}`).join(";")};C 50 -6` + (o.x ? ";" + o.x : ""),
  };

  // ---------- one diagram per activity ----------
  const D = {
    directions: { s: "20 × 15 m", d: "L 50 0 50 100;A 50 14 b;A 50 32 b;A 50 50 b;A 50 68 b;A 50 86 b;d 56 50 74 44 96 50;d 56 14 70 8 96 14;L 0 0 0 100;t 8 -4 LEFT;t 92 -4 RIGHT;C 50 -6" },
    caterpillar: { s: "20 × 20 m", d: `${ppl(7)};N 46 62;N 54 64;N 62 66;r 44 56 40 48 35 50;${dribs(2)};C 50 -6;t 54 78 chain` },
    "dribbling-through-the-gates": { s: "20 × 20 m", d: `${GATES.map(([x, y]) => `T ${x} ${y}`).join(";")};${ppl(6)};d 19 25 24 28 28 34;d 65 50 54 52 48 60;d 17 84 20 74 22 72;C 50 -6` },
    "warm-up-ball-mastery": { s: "20 × 20 m", d: `L 0 92 100 92;${[10, 28, 46, 64, 82].map(x => `A ${x} 92 b`).join(";")};d 13 86 20 60 12 36;d 49 86 60 60 46 30;d 85 86 92 60 80 40;C 50 -6` },
    "catch-the-stars": { s: "20 × 20 m", d: "z 0 0 22 22;z 78 0 22 22;z 0 78 22 22;z 78 78 22 22;o 46 46;o 54 46;o 46 54;o 54 54;o 50 50;A 10 10;A 16 16;B 90 10;B 84 16;A 10 90;A 16 84;B 90 90;B 84 84;r 18 20 30 32 44 44;d 82 82 70 64 86 86;C 50 -6" },
    "lock-and-key": { s: "20 × 20 m", d: `${ppl(7)};N 52 66;r 50 60 42 54 34 52;A 76 62 b;t 76 74 frozen;d 66 50 70 58 76 64;${dribs(2)};C 50 -6` },
    "flip-the-markers": { s: "20 × 20 m", d: `${scatter("m", [[24, 22], [50, 30], [76, 24], [30, 56], [62, 60], [84, 52], [20, 84], [50, 86], [78, 82]])};A 16 34 b;A 40 72 b;A 66 40 b;B 86 70 b;B 30 14 b;B 58 76 b;d 19 38 24 30 26 24;d 69 44 62 52 62 58;d 55 80 52 84 50 84;C 50 -6` },
    "zig-zag-dribbling": { s: "25 × 15 m", d: "A 8 30 b;A -2 30;A 8 70 b;A -2 70;m 26 22;m 40 38;m 54 22;m 68 38;m 26 62;m 40 78;m 54 62;m 68 78;m 90 30;m 90 70;d 14 34 26 30 40 30 54 30 68 30 86 30;C 50 -6" },
    "speed-agility-quickness-saq": { s: "20 × 15 m", d: `${[20, 50, 80].map(x => `A ${x} 94;A ${x} 104;m ${x} 70;m ${x} 50;m ${x} 30;c ${x} 10`).join(";")};r 20 86 20 72 20 50 20 30 20 14;r 50 86 44 70 56 50 44 30 50 14;C 98 -6` },
    "dinosaur-tag": { s: "20 × 20 m", d: `${scatter("m", [[30, 26], [70, 30], [50, 52], [26, 72], [72, 76]])};A 16 20 b;N 22 40;r 20 34 18 28 18 26;A 82 44 b;N 70 52;r 74 48 78 46 80 46;A 46 82 b;N 40 64;r 42 70 44 76 44 78;d 20 16 30 10 40 14;d 88 40 92 30 86 22;C 50 -6` },
    "gates-dribbling-drill": { s: "20 × 20 m", d: `${GATES.map(([x, y]) => `T ${x} ${y}`).join(";")};${ppl(5)};d 19 24 22 26 28 26;d 65 50 56 50 48 54;d 17 84 20 76 22 70;C 50 -6` },
    "beating-the-opponent": { s: "18 × 15 m", d: `${[20, 50, 80].map(x => `m ${x} 94;A ${x} 102 b;c ${x} 50;m ${x} 6`).join(";")};d 24 96 26 70 18 56 10 50 16 40 22 10;d 54 96 56 70 60 56 62 50 56 40 52 10;C 98 -6` },
    "distance-gates-passing": { s: "15 × 15 m", d: "V 50 20;V 50 50;V 50 80;A 22 20 b;A 78 20;A 22 50;A 78 50 b;A 22 80 b;A 78 80;p 28 18 72 18;p 72 52 28 52;p 28 78 72 78;C -2 -6" },
    "passing-through-the-gates": { s: "20 × 20 m", d: `${GATES.map(([x, y]) => `T ${x} ${y}`).join(";")};A 16 24 b;A 40 30;A 60 18;A 84 44;A 30 52 b;A 70 58;A 40 86;A 86 84;p 22 26 28 26 38 30;r 60 24 66 28 64 34;p 34 56 48 56 66 58;r 40 80 48 86 56 86;C 50 -6` },
    "receiving-on-the-move": { s: "20 × 10 m", d: "A 6 50 b;A 50 72;A 94 50;m 50 46;m 36 50;m 64 50;p 12 50 44 46;r 50 66 50 54 50 50;p 56 46 88 50;C 50 -6" },
    "give-take": { s: "20 × 20 m", d: `A 50 -3 b;A 102 30 b;A 102 70 b;A 50 103 b;A -2 30 b;A -2 70 b;B 30 34;B 66 30;B 44 64;B 72 66;p 50 2 50 18 34 28;r 30 40 28 54 38 58;p 98 70 86 70 76 66;p 40 64 20 58 2 70;r 66 36 76 44 74 56;C 92 -6` },
    "pass-receive-and-move": { s: "15 × 10 m", d: "T 50 32;A 10 32 b;A 0 32;A 90 32;p 16 30 84 30;r 12 40 50 46 84 40;T 50 72;A 10 72 b;A 0 72;A 90 72;p 16 70 84 70;r 12 80 50 86 84 80;C 50 -6" },
    "distance-gates-passing-both-feet": { s: "15 × 15 m", d: "V 50 20;V 50 50;V 50 80;A 14 20 b;A 86 20;A 14 50;A 86 50 b;A 14 80 b;A 86 80;p 20 18 80 18;p 80 52 20 52;p 20 78 80 78;t 50 -4 left · right;C -2 -6" },
    "pass-and-support-play-3v1": { s: "12 × 12 m", d: "A 10 10 b;A 90 10;A 10 90;B 50 50;p 16 12 84 12;r 10 82 18 46 10 22;r 48 44 64 30 80 18;C 50 -6" },
    "1v1-attacking-beating-the-defender": { s: "15 × 10 m", d: T.duel({ end: 98 }) },
    "2v1-to-2v2-attacking": { s: "20 × 15 m", d: "A -2 30 b;A 30 62;A 44 26;B 70 46;B 102 70;p 2 30 22 34 40 28;d 46 32 58 44 54 70;r 30 56 52 48 72 22;r 98 70 92 64 80 60;g 100 50 r;g 0 50 l;C 50 -6" },
    "mirror-mirror": { s: "15 × 15 m", d: "L 50 0 50 100;A 42 18;B 58 18;A 42 42;B 58 42;A 42 66;B 58 66;A 42 90;B 58 90;r 34 18 28 26 34 32;r 66 18 72 26 66 32;C -2 -6" },
    "knee-taps": { s: "10 × 10 m", d: "A 30 26;B 44 26;A 64 30;B 78 30;A 26 70;B 40 70;A 62 74;B 76 74;r 30 34 34 44 42 34;r 66 38 70 46 78 38;C 50 -6" },
    "basic-defending-stance": { s: "24 × 15 m", d: `${[16, 38, 62, 84].map(x => `m ${x} 4;B ${x} -4;m ${x} 96;A ${x} 104;o ${x} 50`).join(";")};r 16 4 16 38;r 38 96 38 62;r 62 4 62 38;r 84 96 84 62;C -2 -6` },
    "1v1-defending": { s: "15 × 10 m", d: "L 0 50 100 50;A 8 25 b;B 60 25;d 14 30 30 34 50 26;r 56 25 46 25 40 25;A 8 75 b;B 60 75;d 14 80 30 84 48 76;r 56 75 46 75 42 75;g 0 25 l;g 0 75 l;L 100 0 100 100;C -2 -6" },
    "2v2-defending": { s: "20 × 15 m", d: "A 14 30 b;A 14 72;B 54 36;B 66 62;p 20 34 26 52 18 66;r 52 40 40 46 30 48;r 66 56 58 54 52 52;g 100 50 r;L 0 0 0 100;C 50 -6" },
    "press-cover-balance": { s: "30 × 20 m", d: "A 18 16;A 14 50 b;A 18 84;A 40 50;B 36 34;B 52 48;B 56 72;B 70 26;r 34 40 28 48 22 50;r 52 52 48 46 42 40;r 58 66 60 58 58 54;G 100 50 r;t 30 22 press;t 52 36 cover;t 62 82 balance;C 50 -6" },
    "gk-ball-feelings": { s: "15 × 15 m", d: "K 18 24 b;K 72 18;K 30 72 b;K 80 66;p 24 26 50 14 66 18;p 36 72 58 82 74 68;r 72 24 60 36 52 46;r 30 66 42 54 42 46;C 50 -6" },
    "gk-handball-game": { s: "24 × 18 m", d: "z 0 0 12 100;z 88 0 12 100;A 30 30;A 24 70;A 46 52 b;B 60 36;B 70 66;B 56 80;p 50 50 64 22 80 22;A 80 22;r 24 66 44 80 64 82;C 50 -6" },
    "gk-ball-handling-techniques": { s: "24 × 18 m", d: T.keeper() },
    "gk-ball-distribution": { s: "24 × 18 m", d: "G 50 0 t;K 50 12 b;A 18 70;A 50 86;A 84 70;p 46 18 30 40 20 62;p 50 20 50 78;p 54 18 70 40 82 62;C 92 -6" },
    "red-light-green-light-yellow-light": { s: "20 × 20 m", d: `L 0 6 100 6;L 0 94 100 94;${[12, 30, 50, 70, 88].map(x => `A ${x} 94 b`).join(";")};d 15 88 18 60 14 30;d 53 88 58 60 50 34;d 91 88 94 70 88 52;C -2 -6;t 22 0 GO;t 50 0 SLOW;t 78 0 STOP` },
    "island-hopping": { s: "20 × 20 m", d: `z 0 0 22 22;z 78 0 22 22;z 0 78 22 22;z 78 78 22 22;${ppl(6, "A", true, 4)};N 44 30;N 56 70;r 44 36 44 44 34 48;r 56 64 62 56 62 50;d 77 82 82 84 86 86;d 17 84 14 88 12 90;C 50 -6` },
    "fox-tail": { s: "20 × 20 m", d: `${ppl(4, "A")};${ppl(4, "B", true, 4)};r 34 50 36 40 44 22;d 19 24 28 32 30 40;d 65 50 76 56 72 66;C 50 -6;t 16 8 tail` },
    "defend-your-ball": { s: "Ø 20 m", box: false, d: `O 50 50 34;A 38 30 b;A 62 28 b;A 30 56 b;A 52 54 b;A 70 64 b;A 46 80 b;d 41 34 36 44 32 50;d 73 68 80 56 74 46;r 52 48 58 38 60 32;C 50 -6` },
    "hand-goal": { s: "24 × 18 m", d: T.game({ ends: "zone", n: 4 }) },
    "the-hulk-game-shielding": { s: "15 × 15 m", d: "A 26 30 b;B 40 22;r 40 28 36 32 34 34;A 68 32 b;B 80 40;A 30 72 b;B 18 64;A 72 74 b;B 84 66;r 82 46 78 44 76 40;C 50 -6" },
    "hand-to-hand-circle": { s: "Ø 10 m", box: false, d: T.ring() + ";o 76 24;p 74 22 52 6 30 12" },
    "opposite-ball-hold-race": { s: "15 × 10 m", d: "L 6 0 6 100;L 94 0 94 100;A 10 22;B 16 22;o 13 22;A 10 52;B 16 52;o 13 52;A 10 82;B 16 82;o 13 82;r 20 22 92 22;r 20 52 92 52;r 20 82 92 82;t 94 -4 FINISH;C 50 -6" },
    twins: { s: "20 × 15 m", d: "A 26 30;A 31 30;o 36 36;A 24 66;A 29 66;B 64 34;B 69 34;B 70 70;B 75 70;c 98 25;c 98 50;c 98 75;c 2 25;c 2 50;c 2 75;d 38 38 60 52 74 50;p 74 50 96 50;C 50 -6;t 28 18 tied" },
    "move-the-hoops": { s: "20 × 15 m", d: "h 30 30;h 54 62;h 26 76;z 80 30 20 40;A 24 36;A 50 70;A 20 82;A 60 20;d 34 36 52 42 82 48;d 58 64 70 62 82 58;C 50 -6;t 90 26 target" },
    "in-out-spin-and-jump": { s: "15 × 15 m", d: "h 22 26;h 50 26;h 78 26;h 22 72;h 50 72;h 78 72;A 22 26;A 50 26;A 78 26;A 22 72;A 50 72;A 78 72;r 32 26 36 36 30 40;C 50 -6" },
    "protect-the-egg": { s: "20 × 20 m", d: `${scatter("A", [[16, 20], [44, 14], [76, 18], [88, 50], [32, 48], [14, 80], [44, 84], [74, 80]])};o 22 16;o 50 10;o 82 14;o 38 44;o 20 76;o 50 80;o 80 76;N 60 52;r 58 46 54 40 46 46;r 30 54 22 62 20 70;C 50 -6;t 60 66 it` },
    "musical-cones": { s: "Ø 12 m", box: false, d: `O 50 50 26;${[0, 60, 120, 180, 240, 300].map(d => `c ${(50 + 26 * Math.cos(d * Math.PI / 180)).toFixed(0)} ${(50 + 40 * Math.sin(d * Math.PI / 180)).toFixed(0)}`).join(";")};${[30, 90, 150, 210, 270, 330, 0].map(d => `A ${(50 + 34 * Math.cos(d * Math.PI / 180)).toFixed(0)} ${(50 + 52 * Math.sin(d * Math.PI / 180)).toFixed(0)}`).join(";")};r 84 50 84 30 76 16;C 94 -6` },
    "6-balls": { s: "15 × 15 m", d: "o 46 44;o 54 44;o 50 50;o 46 56;o 54 56;o 50 38;c 10 10;c 90 10;c 10 90;c 90 90;A 16 16;B 84 16;A 16 84;B 84 84;r 20 22 32 30 42 40;d 58 58 74 72 86 84;C 50 -6" },
    "traffic-jam": { s: "10 × 10 m", d: `${scatter("c", CONES)};${ppl(6)};d 19 24 22 32 28 40;d 65 50 74 56 70 64;d 17 84 30 88 40 78;C 50 -6` },
    "avoid-the-cones": { s: "20 × 20 m", d: `${scatter("c", CONES)};${ppl(6)};N 50 70;N 70 52;r 48 64 40 56 34 52;r 68 48 64 42 64 50;d 19 24 22 34 18 40;C 50 -6` },
    "dodge-dash": { s: "20 × 20 m", d: `${ppl(7, "A", false)};N 50 66;N 74 60;p 48 62 40 56 34 50;p 72 56 70 52 64 48;r 16 26 24 34 20 42;r 76 24 84 30 80 36;C 50 -6;t 50 80 throw bibs` },
    "dribble-clean-the-house": { s: "20 × 20 m", d: "L 50 0 50 100;A 20 22 b;A 30 56 b;A 18 82 b;o 10 40;o 36 30;B 80 22 b;B 70 52 b;B 82 80 b;o 90 64;o 64 84;d 24 26 34 30 64 22;d 66 56 56 62 36 66;C 50 -6" },
    "dribble-snake": { s: "20 × 20 m", d: "A 70 30 b;A 56 36 b;A 42 44 b;A 30 56 b;A 22 70 b;d 76 34 86 24 82 12;r 30 52 36 42 42 38;C 50 -6;t 76 18 head" },
    "traffic-jam-advanced": { s: "24 × 18 m", d: `${scatter("c", [...CONES, [36, 40], [66, 60], [86, 26]])};${ppl(7)};d 19 24 22 32 28 40;d 65 50 74 56 70 64;d 17 84 30 88 40 78;C 50 -6` },
    "the-human-shield": { s: "10 × 10 m", d: "O 50 46 10;A 42 38;A 58 38;A 42 56;A 58 56;N 26 72;r 26 66 24 54 32 40;t 50 82 protect the one in red;B 50 46;C 50 -6" },
    "xo-relay-speed": { s: "15 × 10 m", d: `L 30 20 70 20;L 30 46 70 46;L 30 72 70 72;${[0, 1, 2].flatMap(i => [0, 1, 2].map(j => `m ${36 + i * 14} ${8 + j * 26}`)).join(";")};A 22 96;A 22 106;B 78 96;B 78 106;r 24 90 30 64 36 40;r 76 90 70 60 64 14;C 50 -6` },
    "blindfold-ball-guiding": { s: "20 × 20 m", d: "o 24 22;o 70 18;o 50 52;o 82 64;o 30 80;A 16 60;B 22 70;r 18 54 20 40 24 28;A 70 82;B 80 90;r 72 76 78 70 80 68;C 50 -6;t 22 86 guide" },
    "piggy-in-the-middle": { s: "10 × 10 m", d: "A 10 50 b;N 50 50;A 90 50;p 16 46 50 24 84 46;r 50 44 50 34 52 30;C 50 -6" },
  };

  // ---------- one diagram per problem-fix activity ----------
  const F = {
    treasure: { s: "20 × 20 m", d: T.free({ x: "t 50 104 sole · knee · bottom" }) },
    traffic: { s: "20 × 20 m", d: T.free({ x: "t 18 104 GO;t 50 104 SLOW;t 82 104 STOP" }) },
    bothfeet: { s: "15 × 15 m", d: T.free({ n: 8, dr: 2, x: "t 50 104 left · right" }) },
    sharks: { s: "25 × 15 m", d: "L 0 0 0 100;L 100 0 100 100;A 6 20 b;A 6 44 b;A 6 68 b;A 6 90 b;N 50 34;N 54 70;d 12 24 30 10 94 18;d 12 48 34 56 94 52;r 50 40 44 46 40 50;C 50 -6" },
    gates: { s: "20 × 20 m", d: `${GATES.map(([x, y]) => `T ${x} ${y}`).join(";")};${ppl(6)};d 19 25 24 28 28 34;d 65 50 54 52 48 60;d 17 84 20 74 22 72;C 50 -6` },
    kingring: { s: "Ø 15 m", box: false, d: "O 50 50 34;A 34 30 b;A 60 26 b;A 28 58 b;A 52 50 b;A 72 62 b;A 46 78 b;d 55 54 50 36 60 30;d 31 62 38 72 44 76;C 50 -6" },
    oneone: { s: "15 × 10 m", d: "L 0 50 100 50;A 8 25 b;B 54 25;d 14 30 32 40 48 18 98 26;r 50 30 40 34;A 8 75 b;B 54 75;d 14 80 30 68 52 84 98 78;r 50 70 42 74;L 100 0 100 100;L 0 0 0 100;C -2 -6" },
    fingers: { s: "20 × 20 m", d: T.free({ x: "t 50 104 how many fingers?" }) },
    fourgoal: { s: "30 × 20 m", d: T.game({ ends: "mini2" }) },
    endzone: { s: "30 × 20 m", d: T.game({ ends: "zone" }) },
    namepass: { s: "15 × 15 m", d: "A 18 22 b;A 50 14;A 80 26;A 84 70;A 50 84;A 16 72 b;p 24 22 36 16 44 14;r 18 30 30 40 34 46;p 20 68 36 80 44 84;C 50 -6" },
    pairgates: { s: "20 × 20 m", d: `${GATES.map(([x, y]) => `T ${x} ${y}`).join(";")};A 16 26 b;A 42 26;p 22 26 36 26;r 42 32 52 44 48 50;A 34 56 b;A 62 54;p 40 56 56 54;A 70 88 b;A 86 70;p 74 84 84 76;C 50 -6` },
    rondo: { s: "12 × 12 m", d: T.rondo() },
    triangles: { s: "8 steps", box: false, d: "c 20 84;c 80 84;c 50 12;A 20 84 b;A 80 84;A 50 12;p 26 82 74 82;r 22 76 40 70 76 76;p 78 76 52 20;C -2 -6" },
    giveandgo: { s: "20 × 15 m", d: "g 100 50 r;A 20 30 b;A 34 70;B 62 46;p 26 32 40 56 32 64;r 20 36 44 16 74 30;p 38 64 56 30 70 30;s 76 32 98 48;C 50 -6" },
    passmove: { s: "10 × 10 m", d: "m 10 10;m 90 10;m 90 90;m 10 90;A 10 10 b;A 90 10;A 90 90;A 10 90;p 16 10 84 10;r 12 18 50 22 84 16;C 50 -6" },
    gallery: { s: "20 × 15 m", d: "g 0 50 l;g 100 50 r;L 50 0 50 100;A 38 24 b;A 40 50 b;A 36 76 b;B 62 24 b;B 60 50 b;B 64 76 b;s 32 26 2 46;s 68 52 98 52;C 50 -6" },
    shootout: { s: "20 × 15 m", d: "G 50 0 t;K 50 10;C 50 88;o 56 92;A 8 92;A 0 100;B 92 92;B 100 100;p 54 86 50 60;r 12 92 30 76 46 62;r 88 92 70 76 56 62;s 50 56 46 14" },
    cones: { s: "15 × 10 m", d: "c 50 20;c 50 40;c 50 60;c 50 80;A 10 24 b;A 10 64 b;B 90 34 b;B 90 76 b;p 16 24 46 22;p 84 76 54 78;C 50 -6" },
    jockey: { s: "15 × 10 m", d: "L 0 50 100 50;A 20 25 b;B 36 25;d 26 30 50 34 74 26;r 42 25 60 22 76 22;A 20 75 b;B 36 75;d 26 80 50 84 74 76;r 42 75 60 72 76 72;C -2 -6" },
    pirates: { s: "20 × 20 m", d: `z 80 80 20 20;t 90 76 ship;${ppl(6)};N 50 66;N 70 56;r 48 60 40 54 34 52;d 72 62 80 74 88 90;C 50 -6` },
    transition: { s: "30 × 20 m", d: T.game({ ends: "mini", x: "t 50 104 win it back in 5" }) },
    cover: { s: "20 × 15 m", d: "L 100 0 100 100;A 14 30 b;A 14 72;B 46 34;B 62 56;r 44 38 32 36 24 34;r 62 50 54 44 48 42;p 20 34 26 52 18 66;d 22 74 60 86 98 76;t 46 22 press;t 66 70 cover;C 50 -6" },
    keeper: { s: "15 × 10 m", d: T.keeper() },
    statues: { s: "20 × 20 m", d: T.free({ x: "t 50 104 freeze: foot on the ball" }) },
    countup: { s: "pairs", d: T.pairs({ gate: false }) },
    buddies: { s: "20 × 20 m", d: "A 20 24 b;A 12 36;d 26 28 40 30 54 22;r 14 30 22 34 30 32;A 60 60 b;A 50 72;d 66 64 78 58 86 44;r 54 66 60 68 64 66;C 50 -6" },
    lineball: { s: "25 × 20 m", d: T.game({ ends: "line" }) },
    conegame: { s: "25 × 20 m", d: T.game({ ends: "cones" }).replace(/s 86 42 99 46|d 86 42 94 34 99 32/, "") + ";p 86 42 97 48" },
    narrowfield: { s: "36 × 12 m", d: "z 0 28 100 44;g 100 50 r;g 0 50 l;A 14 40;A 30 60;A 46 44 b;A 64 62;B 36 40;B 56 54;B 74 42;B 88 58;p 52 46 70 34 82 34;r 64 56 78 64 92 54;C 50 -6" },
    targetgame: { s: "25 × 20 m", d: T.game({ ends: "target" }).replace(/;p 47 54 66 46 86 42;r 22 70 46 82 66 76/, ";p 47 54 76 52 97 50;r 22 70 46 82 66 76") },
    waves: { s: "25 × 20 m", d: "g 100 50 r;g 0 50 l;A 30 30;A 40 66 b;A 50 46;B 64 34;B 70 62;B 60 82;B 74 -3;B 84 -3;B 94 -3;d 46 70 60 74 74 70;p 54 46 72 22 84 26;s 84 28 98 46;t 84 9 next;C -2 -6" },
    bells: { s: "15 × 15 m", d: T.free({ n: 8, dr: 1, x: "t 50 104 bells · sole rolls" }) },
    farfoot: { s: "15 × 10 m", d: "A 6 50 b;A 50 50;A 94 50;V 42 50;V 58 50;c 50 26;c 50 74;p 12 48 42 40 46 46;d 56 56 66 64 76 52;p 78 50 88 50;C 50 -6" },
    triangle: { s: "15 × 15 m", d: "A 50 6 b;A 94 50;A 50 94;A 6 50;B 50 46;B 66 62;p 54 10 88 44;r 8 56 20 30 42 14;L 50 6 94 50;L 50 6 6 50;C -2 -6" },
  };

  // ---------- guess a picture for anything else (coach-added, helper, own titles) ----------
  const GUESS = [
    [/four goals|two (small )?goals at each end/i, { s: "30 × 20 m", d: T.game({ ends: "mini2" }) }],
    [/end.?zone/i, { s: "30 × 20 m", d: T.game({ ends: "zone" }) }],
    [/target player/i, { s: "25 × 20 m", d: T.game({ ends: "target" }) }],
    [/over the (end )?line|line ball/i, { s: "25 × 20 m", d: T.game({ ends: "line" }) }],
    [/free play|scrimmage|\b[4-9]v[3-9]\b/i, { s: "30 × 20 m", d: T.game() }],
    [/\bkeeper\b|goalkeep|\bgk\b|catch/i, { s: "15 × 10 m", d: T.keeper() }],
    [/shoot|shot|finish|score/i, { s: "20 × 15 m", d: "G 50 0 t;K 50 10;A 22 70 b;A 78 70 b;A 50 90 b;d 26 64 30 48 40 36;s 42 32 48 12;C 94 -6" }],
    [/rondo|keep.?ball|piggy|middle/i, { s: "12 × 12 m", d: T.rondo() }],
    [/\b[123]v[123]\b|defend|tackle|press/i, { s: "15 × 10 m", d: T.duel() }],
    [/match|game|\dv\d|small.?sided|scrimmage/i, { s: "30 × 20 m", d: T.game() }],
    [/pass|receiv|first touch|throw/i, { s: "15 × 15 m", d: T.pairs() }],
    [/relay|race|line|sprint|speed|agility/i, { s: "20 × 15 m", d: T.relay({ course: "slalom" }) }],
    [/circle|ring/i, { s: "Ø 10 m", box: false, d: T.ring({ ball: true }) }],
    [/tag|chase|zombie|pirate|shark|it\b/i, { s: "20 × 20 m", d: T.chase() }],
    [/gate/i, { s: "20 × 20 m", d: F.gates.d }],
  ];
  function specFor(a) {
    if (!a) return { s: "20 × 20 m", d: T.free() };
    const id = String(a.id || "");
    if (D[id]) return D[id];
    if (id.startsWith("fx:") && F[id.slice(3)]) return F[id.slice(3)];
    const text = [a.title, a.kind, ...(a.categories || []), ...(a.instructions || []).slice(0, 3), a.how || ""].join(" ");
    for (const t of [a.title || "", text]) for (const [re, sp] of GUESS) if (re.test(t)) return sp;
    return { s: "20 × 20 m", d: T.free() };
  }
  const svg = (a, label) => draw(specFor(a), label || (a && a.title));
  const KEY = [["A", "Player"], ["B", "Other team"], ["N", "Chaser"], ["C", "Coach"], ["o", "Ball"], ["c", "Cone"], ["m", "Marker"], ["r", "Run"], ["d", "Dribble"], ["p", "Pass"], ["s", "Shot"]];
  function legend() {
    const one = ([k, label]) => { let g;
      if ("rdps".includes(k)) { const d = `M4 9 L32 9`, wv = "M4 9 Q7 5 10 9 T16 9 T22 9 T28 9";
        g = `<path d="${k === "d" ? wv : d}" fill="none" stroke="${LINE[k] === "#ffffff" ? "currentColor" : "#e0a800"}" stroke-width="${k === "s" ? 3 : 2}" stroke-linecap="round"${k === "r" ? ' stroke-dasharray="0.1 4.5"' : ""}/><polygon points="38,9 31,5 31,13" fill="${LINE[k] === "#ffffff" ? "currentColor" : "#e0a800"}"/>`; }
      else if (k === "o") g = `<circle cx="20" cy="9" r="4.5" fill="#fff" stroke="#14202b" stroke-width="1.4"/>`;
      else if (k === "c") g = `<polygon points="20,2 26,15 14,15" fill="#ff8a1f" stroke="#7a3a00"/>`;
      else if (k === "m") g = `<ellipse cx="20" cy="10" rx="7" ry="4" fill="#ffe14d" stroke="#8a6d00"/>`;
      else g = `<circle cx="20" cy="9" r="7" fill="${k === "C" ? "#10243a" : COL[k]}" stroke="#fff" stroke-width="1.4"/>${k === "C" ? `<text x="20" y="12.4" text-anchor="middle" font-size="9" font-weight="800" fill="#fff">C</text>` : ""}`;
      return `<span><svg viewBox="0 0 40 18" width="34" height="16" aria-hidden="true" font-family="system-ui,sans-serif">${g}</svg>${label}</span>`; };
    return `<div class="dkey" aria-label="Diagram key">${KEY.map(one).join("")}</div>`;
  }
  window.KHELUM_DIAGRAM = { svg, legend, specFor, draw, ids: () => [...Object.keys(D), ...Object.keys(F).map(k => "fx:" + k)] };
})();
