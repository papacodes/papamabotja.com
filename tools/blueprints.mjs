// Draws assets/blueprint-<name>.svg (the finished stone) and -<name>-2.svg (how it starts) from the real crystals in crystals.js.
// Run after changing a crystal's shape: node tools/blueprints.mjs
// The drawings are one colour on nothing. Use them as a CSS mask and any colour shows through (see .plan in pages.css).
import fs from 'node:fs';
const src = fs.readFileSync(new URL('../crystals.js', import.meta.url), 'utf8');
const geo = src.slice(src.indexOf('  let sd = 5;'), src.indexOf('  const TW = 48;'));
const { rows, range, dt, cross, nm } = new Function(geo + '; return { rows, range, dt, cross, nm };')();
const m3 = (a, b) => a.map(r => [0, 1, 2].map(j => r[0] * b[0][j] + r[1] * b[1][j] + r[2] * b[2][j])), ap = (m, v) => m.map(r => dt(r, v));
const rx = a => [[1, 0, 0], [0, Math.cos(a), -Math.sin(a)], [0, Math.sin(a), Math.cos(a)]], ry = a => [[Math.cos(a), 0, Math.sin(a)], [0, 1, 0], [-Math.sin(a), 0, Math.cos(a)]], rz = a => [[Math.cos(a), -Math.sin(a), 0], [Math.sin(a), Math.cos(a), 0], [0, 0, 1]];
const solid = (r, k, M) => { const w = rows[r], { c, B, s } = w.place(k), C = ap(M, c); return w.f.map(([n, d], i) => { const v = ap(M, [0, 1, 2].map(x => n[0] * B[0][x] + n[1] * B[1][x] + n[2] * B[2][x])); return [v, d * s * (w.rough ? 1 + (1 - k) * w.rough[i] : 1) + dt(v, C)]; }); };
const det = (a, b, c) => dt(a, cross(b, c));
const edges = P => { const E = []; for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++) { const u = cross(P[i][0], P[j][0]), l = Math.hypot(...u); if (l < .02) continue; const D = nm(u), q = det(P[i][0], P[j][0], D), p = [0, 1, 2].map(x => (P[i][1] * cross(P[j][0], D)[x] + P[j][1] * cross(D, P[i][0])[x]) / q); let a = -9, b = 9; P.forEach(([n, d], k) => { if (k === i || k === j) return; const c = dt(n, D), t = d - dt(n, p); if (Math.abs(c) < 1e-6) { if (t < 0) a = 10; } else if (c > 0) b = Math.min(b, t / c); else a = Math.max(a, t / c); }); if (b - a > .012) E.push([p.map((x, k) => x + D[k] * a), p.map((x, k) => x + D[k] * b)]); } return E; };
const inside = (P, p, e) => P.every(([n, d]) => dt(n, p) < d + e);
const blocked = (P, p) => { let a = -9, b = 9; for (const [n, d] of P) { const c = n[2], t = d - dt(n, p); if (Math.abs(c) < 1e-6) { if (t < 0) return false; } else if (c > 0) b = Math.min(b, t / c); else a = Math.max(a, t / c); } return b - Math.max(a, .004) > .004; };
const f = x => +x.toFixed(1);
function view(kind, k, M, cx, cy, sc) { // solid lines you can see, dashed lines you can't
  const [r0, r1] = range[kind], S = []; for (let r = r0; r < r1; r++) { const g = typeof k === 'function' ? k(r - r0) : k; if (g > .02 || rows[r].bud) S.push(solid(r, g, M)); }
  let see = '', hid = '', x0 = 9, x1 = -9, y0 = 9, y1 = -9; const tags = [];
  S.forEach((P, i) => { let tag = null; for (const [a, b] of edges(P)) { const N = Math.max(3, Math.ceil(Math.hypot(...a.map((x, q) => x - b[q])) / .035)), at = t => a.map((x, q) => x + (b[q] - x) * t); let run = null; const flush = (e) => { if (!run) return; const A = at(run.s), B = at(e), d = `M${f(cx + A[0] * sc)} ${f(cy - A[1] * sc)}L${f(cx + B[0] * sc)} ${f(cy - B[1] * sc)}`; if (run.v === 1) see += d; else if (run.v === 2) hid += d; run = null; };
      for (let n = 0; n < N; n++) { const p = at((n + .5) / N), v = S.some((Q, j) => j !== i && inside(Q, p, -.004)) ? 0 : S.some(Q => blocked(Q, p)) ? 2 : 1; if (!run || run.v !== v) { flush(n / N); run = { s: n / N, v }; } } flush(1);
      for (const p of [a, b]) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); const seen = !S.some((Q, j) => j !== i && inside(Q, p, .004)) && !S.some(Q => blocked(Q, p)), far = Math.hypot(p[0], p[1]) + (seen ? 9 : 0); if (!tag || far > tag.far) tag = { p, far }; } } tags.push(tag.p); });
  return { svg: `<path d="${see}" stroke-width="2"/><path d="${hid}" stroke-width="1.1" stroke-dasharray="7 6" opacity=".55"/>`, x0: cx + x0 * sc, x1: cx + x1 * sc, y0: cy - y1 * sc, y1: cy - y0 * sc, tags: tags.map(p => [cx + p[0] * sc, cy - p[1] * sc]) };
}
const axis = (x, y, r) => `<path d="M${x - r} ${y}H${x + r}M${x} ${y - r}V${y + r}" stroke-width="1" stroke-dasharray="26 6 4 6" opacity=".7"/>`;
const ring = (x, y, r) => { let t = ''; for (let a = 0; a < 360; a += 15) { const c = Math.cos(a * Math.PI / 180), s = Math.sin(a * Math.PI / 180), q = a % 45 ? 9 : 18; t += `M${f(x + c * r)} ${f(y + s * r)}L${f(x + c * (r + q))} ${f(y + s * (r + q))}`; } return `<circle cx="${x}" cy="${y}" r="${r}" stroke-width="1" opacity=".8"/><path d="${t}" stroke-width="1.1"/>`; };
const dimH = (a, b, y, from) => `<path d="M${f(a)} ${f(from)}V${f(y + 12)}M${f(b)} ${f(from)}V${f(y + 12)}M${f(a)} ${f(y)}H${f(b)}M${f(a - 7)} ${f(y + 7)}L${f(a + 7)} ${f(y - 7)}M${f(b - 7)} ${f(y + 7)}L${f(b + 7)} ${f(y - 7)}" stroke-width="1"/>`;
const dimV = (a, b, x, from) => `<path d="M${f(from)} ${f(a)}H${f(x + 12)}M${f(from)} ${f(b)}H${f(x + 12)}M${f(x)} ${f(a)}V${f(b)}M${f(x - 7)} ${f(a + 7)}L${f(x + 7)} ${f(a - 7)}M${f(x - 7)} ${f(b + 7)}L${f(x + 7)} ${f(b - 7)}" stroke-width="1"/>`;
const wrap = (w, h, body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" fill="none" stroke="#000" stroke-linecap="round" stroke-linejoin="round"><style>text{font:20px ui-monospace,Menlo,Consolas,monospace;letter-spacing:.08em;fill:#000;stroke:none}</style>${body}</svg>\n`;
const LAYERS = ['Context', 'Memory', 'Standards', 'Rituals', 'Skills', 'Agents'];
const SHEETS = [
  { n: 'faith', k: 0, sc: 330, M: m3(rx(.16), ry(.5)), alt: [[1, m3(rx(.02), ry(0))], [1, m3(rx(1.35), ry(.2))]] },
  { n: 'ai', k: 1, sc: 400, M: m3(rx(.3), ry(5.35)), alt: [[i => i ? 0 : 1, m3(rx(.3), ry(5.35))], [i => i < 3 ? 1 : 0, m3(rx(.3), ry(5.35))]] },
  { n: 'resume', k: 2, sc: 330, M: m3(m3(rx(-.38), ry(.1)), rz(.2)), alt: [[0, m3(rx(-1.12), rz(.2))], [i => i < 8 ? .62 : .2, m3(rx(-.9), rz(.2))]] },
  { n: 'davar', k: 3, sc: 430, M: m3(rx(.16), ry(.9)), alt: [[0, m3(rx(.16), ry(.9))], [.5, m3(rx(.16), ry(.9))]] },
];
for (const s of SHEETS) {
  const v = view(s.k, 1, s.M, 600, 600, s.sc), R = 470; let body = ring(600, 600, R) + axis(600, 600, 560) + v.svg + dimH(v.x0, v.x1, 1120, v.y1 + 14) + dimV(v.y0, v.y1, 1130, v.x1 + 14); const save = (n, b) => fs.writeFileSync(new URL(`../assets/blueprint-${n}.svg`, import.meta.url), wrap(1200, 1200, b)); save(s.n, body);
  if (s.n === 'ai') body = ring(600, 600, R) + axis(600, 600, 560) + v.svg; // the same drawing again, with the six layers named
  if (s.n === 'ai') for (const left of [true, false]) v.tags.map((p, i) => [p, LAYERS[i]]).filter(([p]) => (p[0] < 600) === left).sort((a, b) => a[0][1] - b[0][1]).forEach(([p, t], i, all) => { // names outside the stone, in the order they sit
    const y = 600 + (i - (all.length - 1) / 2) * 210, x = left ? 36 : 1164; body += `<path d="M${f(p[0])} ${f(p[1])}L${left ? 190 : 1010} ${y}H${left ? 36 + t.length * 13.6 + 10 : 1164 - t.length * 13.6 - 10}" stroke-width="1"/><circle cx="${f(p[0])}" cy="${f(p[1])}" r="5" fill="#000" stroke="none"/><text x="${x}" y="${y + 7}" text-anchor="${left ? 'start' : 'end'}">${t}</text>`; });
  if (s.n === 'ai') save('ai-layers', body);
  const a = s.alt.map(([k, M], i) => { const y = 330 + i * 640, q = view(s.k, k, M, 330, y, s.sc * .62); return axis(330, y, 300) + `<circle cx="330" cy="${y}" r="270" stroke-width="1" opacity=".7"/>` + q.svg + dimH(q.x0, q.x1, y + 292, q.y1 + 10); }).join('');
  fs.writeFileSync(new URL(`../assets/blueprint-${s.n}-2.svg`, import.meta.url), wrap(660, 1300, a));
}
