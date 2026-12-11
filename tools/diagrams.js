// Draws original set-up diagrams (replacing watermarked ones) and renders them to JPG.
// Usage: node tools/diagrams.js   (from the repo root; needs Playwright)
const { chromium } = require("playwright");
const W = 900, H = 600;

const att = (x, y, n = "") => `<g><circle cx="${x}" cy="${y}" r="13" fill="#2b6fd6" stroke="#fff" stroke-width="2.5"/><text x="${x}" y="${y + 5}" font-size="13" text-anchor="middle" fill="#fff" font-weight="700">${n}</text></g>`;
const def = (x, y, n = "") => `<g><path d="M${x} ${y - 15} L${x + 14} ${y + 11} L${x - 14} ${y + 11} Z" fill="#e0392b" stroke="#fff" stroke-width="2.5"/><text x="${x}" y="${y + 7}" font-size="12" text-anchor="middle" fill="#fff" font-weight="700">${n}</text></g>`;
const ball = (x, y) => `<circle cx="${x}" cy="${y}" r="6" fill="#fff" stroke="#222" stroke-width="1.5"/>`;
const cone = (x, y) => `<path d="M${x} ${y - 8} L${x + 6} ${y + 5} L${x - 6} ${y + 5} Z" fill="#f5c518" stroke="#7a6000" stroke-width="1"/>`;
const goal = (x, y, up) => `<rect x="${x - 30}" y="${up ? y - 10 : y}" width="60" height="10" fill="#fff" stroke="#333" stroke-width="1.5"/>`;
const pass = (x1, y1, x2, y2) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#111" stroke-width="3" stroke-dasharray="10 7" marker-end="url(#a)"/>`;
const run = (x1, y1, x2, y2, c = "#e0392b") => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="3.5" marker-end="url(#a${c === "#e0392b" ? "r" : "b"})"/>`;
function dribble(x1, y1, x2, y2) {
  const n = 7, pts = [];
  for (let i = 0; i <= n * 4; i++) {
    const t = i / (n * 4), x = x1 + (x2 - x1) * t, y = y1 + (y2 - y1) * t;
    const len = Math.hypot(x2 - x1, y2 - y1), nx = -(y2 - y1) / len, ny = (x2 - x1) / len, o = Math.sin(t * n * Math.PI * 2) * 7 * (t < .9 ? 1 : 0);
    pts.push(`${(x + nx * o).toFixed(1)},${(y + ny * o).toFixed(1)}`);
  }
  return `<polyline points="${pts.join(" ")}" fill="none" stroke="#2b6fd6" stroke-width="3" marker-end="url(#ab)"/>`;
}
// one grid: x0,y0 top-left, w,h
const grid = (x, y, w, h, label) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="none" stroke="#fff" stroke-width="3"/>
  ${cone(x, y)}${cone(x + w, y)}${cone(x, y + h)}${cone(x + w, y + h)}${goal(x + w / 2, y, true)}${goal(x + w / 2, y + h, false)}
  <text x="${x + w / 2}" y="${y + h + 76}" font-size="19" text-anchor="middle" fill="#fff" font-weight="700">${label}</text>`;

function frame(title, body, legend) {
  const stripes = Array.from({ length: 10 }, (_, i) => `<rect x="${i * 90}" y="0" width="45" height="${H}" fill="#24894a"/>`).join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" font-family="Arial,Helvetica,sans-serif">
  <defs>
    <marker id="a" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L10 5L0 10z" fill="#111"/></marker>
    <marker id="ar" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="4.5" markerHeight="4.5" orient="auto"><path d="M0 0L10 5L0 10z" fill="#e0392b"/></marker>
    <marker id="ab" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="4.5" markerHeight="4.5" orient="auto"><path d="M0 0L10 5L0 10z" fill="#2b6fd6"/></marker>
  </defs>
  <rect width="${W}" height="${H}" fill="#1f7a3e"/>${stripes}
  <text x="24" y="38" font-size="24" font-weight="700" fill="#fff">${title}</text>
  ${body}
  <rect x="0" y="${H - 44}" width="${W}" height="44" fill="#fff"/>
  <g font-size="15" fill="#222">${legend}</g></svg>`;
}
const LEGEND = (extra = "") => `${att(34, H - 22)}<text x="54" y="${H - 17}">Attacker</text>
  ${def(150, H - 22)}<text x="170" y="${H - 17}">Defender</text>
  ${ball(262, H - 22)}<text x="276" y="${H - 17}">Ball</text>
  <line x1="330" y1="${H - 22}" x2="370" y2="${H - 22}" stroke="#111" stroke-width="3" stroke-dasharray="8 5"/><text x="378" y="${H - 17}">Pass</text>
  <line x1="430" y1="${H - 22}" x2="470" y2="${H - 22}" stroke="#e0392b" stroke-width="3.5"/><text x="478" y="${H - 17}">Run / press</text>
  <polyline points="560,${H - 22} 568,${H - 28} 576,${H - 16} 584,${H - 28} 592,${H - 16} 600,${H - 22}" fill="none" stroke="#2b6fd6" stroke-width="3"/><text x="608" y="${H - 17}">Dribble</text>${extra}`;

// Two grids, 18 x 24 yd each
const G1 = [70, 100, 330, 360], G2 = [500, 100, 330, 360];

const d1v1 = frame("1v1 Defending",
  [G1, G2].map(([x, y, w, h], k) => {
    const cx = x + w / 2;
    return grid(x, y, w, h, k ? "Defender presses and delays" : "Defender passes in")
      + def(cx - 60, y - 28) + def(cx - 30, y - 28) + def(cx + 40, y - 28) // queue behind goal
      + att(cx - 60, y + h + 28) + att(cx - 30, y + h + 28) + att(cx + 40, y + h + 28)
      + (k === 0
        ? def(cx, y + 30) + ball(cx + 14, y + 40) + pass(cx + 10, y + 50, cx + 10, y + h - 42) + att(cx + 10, y + h - 20)
        : def(cx, y + 150) + run(cx, y + 60, cx, y + 128) + att(cx + 30, y + 280) + ball(cx + 30, y + 260) + dribble(cx + 30, y + 245, cx + 75, y + 190)
          + `<path d="M${cx + 25} ${y + 160} q40 -10 60 -40" fill="none" stroke="#e0392b" stroke-width="3" stroke-dasharray="3 5"/>`);
  }).join(""),
  LEGEND());

const d2v2 = frame("2v2 Defending",
  [G1, G2].map(([x, y, w, h], k) => {
    const cx = x + w / 2;
    return grid(x, y, w, h, k ? "1st defender presses, 2nd covers" : "Defenders pass in, then press")
      + def(cx - 70, y - 28) + def(cx - 40, y - 28) + def(cx + 50, y - 28) + def(cx + 80, y - 28)
      + att(cx - 70, y + h + 28) + att(cx - 40, y + h + 28) + att(cx + 50, y + h + 28) + att(cx + 80, y + h + 28)
      + (k === 0
        ? def(cx - 50, y + 35) + def(cx + 50, y + 35) + ball(cx - 36, y + 46) + pass(cx - 46, y + 55, cx - 60, y + h - 50)
          + att(cx - 60, y + h - 28) + att(cx + 70, y + h - 40) + run(cx - 62, y + 60, cx - 85, y + 145) + run(cx + 50, y + 60, cx + 10, y + 120)
        : att(cx - 50, y + 270) + ball(cx - 50, y + 250) + att(cx + 80, y + 240) + def(cx - 50, y + 195) + def(cx + 15, y + 145)
          + run(cx - 50, y + 120, cx - 50, y + 178) + run(cx + 40, y + 80, cx + 20, y + 128)
          + `<text x="${cx - 120}" y="${y + 205}" font-size="15" fill="#fff" font-weight="700">Press</text><text x="${cx + 30}" y="${y + 160}" font-size="15" fill="#fff" font-weight="700">Cover</text>`
          + pass(cx - 40, y + 255, cx + 62, y + 242));
  }).join(""),
  LEGEND());

const d2v1 = frame("2v1 to 2v2 Attacking",
  [G1, G2].map(([x, y, w, h], k) => {
    const cx = x + w / 2;
    const outside = att(x - 25, y + h - 40) + ball(x - 25, y + h - 60);
    return grid(x, y, w, h, k ? "Progression: 2v2" : "2v1: attack the defender")
      + (k === 0
        ? outside + pass(x - 15, y + h - 55, cx - 70, y + h - 90) + att(cx - 70, y + h - 80) + att(cx + 60, y + h - 110)
          + def(cx - 20, y + 130) + dribble(cx - 70, y + h - 100, cx - 35, y + 175) + run(cx + 60, y + h - 130, cx + 80, y + 150, "#2b6fd6")
          + `<text x="${cx + 92}" y="${y + 175}" font-size="15" fill="#fff" font-weight="700">Support</text>`
          + def(x + w + 25, y + 40) + def(x + w + 25, y + 75)
        : att(x - 25, y + h - 40) + pass(x - 15, y + h - 55, cx - 70, y + h - 90) + att(cx - 70, y + h - 80) + att(cx + 60, y + h - 110)
          + def(cx - 40, y + 110) + def(cx + 60, y + 90) + run(cx - 40, y + 135, cx - 55, y + 200) + run(cx + 60, y + 115, cx + 50, y + 180)
          + dribble(cx - 70, y + h - 100, cx - 62, y + 225));
  }).join(""),
  LEGEND());

(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: W, height: H } });
  for (const [name, svg] of [["draw-1v1-defending", d1v1], ["draw-2v2-defending", d2v2], ["draw-2v1-2v2-attacking", d2v1]]) {
    await p.setContent(`<html><body style="margin:0">${svg}</body></html>`);
    await p.screenshot({ path: `img/${name}.jpg`, type: "jpeg", quality: 85, clip: { x: 0, y: 0, width: W, height: H } });
  }
  await b.close();
})();
