// Draws assets/blueprint-<name>.svg (the finished stone) and -<name>-2.svg (how it starts) from the glyphs in glyphs/glyphs.js, the one source of truth.
// Run after changing a glyph's shape: node tools/blueprints.mjs
// The drawings are one colour on nothing. Use them as a CSS mask and any colour shows through (see .plan in pages.css).
import fs from 'node:fs';
import { createRequire } from 'node:module';
const { rows, range, dt, cross, nm, shape, coreAt, GLYPHS } = createRequire(import.meta.url)('../glyphs/glyphs.js');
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
// each glyph's stages, as glyphs/glyphs.js names them, and the core: where its light is born
const staged = (k, v, aw = 0) => { const grow = rows.map(() => 1), g = { lum: 1, th: 0, open: 1 }; shape(k, grow, g, v, aw); return { grow, g, at: i => grow[range[k][0] + i] }; };
const coreXY = (s, st, M, cx, cy, sc) => { const p = ap(M, coreAt(s.k, st.grow)); return [cx + p[0] * sc, cy - p[1] * sc]; };
function core(s, v, cx, cy, sc, rays, M = s.M) { // the light at the core: more rings, more light
  const st = staged(s.k, ...(Array.isArray(v) ? v : [v])), [x, y] = coreXY(s, st, M, cx, cy, sc), n = 1 + Math.round(Math.min(1, st.g.lum) * 3), u = sc / 330;
  let o = `<circle cx="${f(x)}" cy="${f(y)}" r="${f(4.5 * u + 1)}" fill="#000" stroke="none"/>`;
  for (let i = 1; i <= n; i++) o += `<circle cx="${f(x)}" cy="${f(y)}" r="${f((6 + i * 8) * u)}" stroke-width="${i === 1 ? 1.4 : 1}" ${i > 1 ? 'stroke-dasharray="2 5"' : ''}/>`;
  if (rays) for (const [px, py] of rays) o += `<path d="M${f(x)} ${f(y)}L${f(px)} ${f(py)}" stroke-width="1" stroke-dasharray="1 6" opacity=".8"/>`;
  return o;
}
const esc = t => t.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const wrapT = (t, n) => { const out = []; let l = ''; for (const w of t.split(' ')) { if ((l + ' ' + w).trim().length > n) { out.push(l.trim()); l = w; } else l += ' ' + w; } if (l.trim()) out.push(l.trim()); return out; };
const lines = (x, y, ls, cls = '', gap = 30) => ls.map((l, i) => `<text x="${x}" y="${y + i * gap}" class="${cls}">${esc(l)}</text>`).join('');
const STAGES = { // v for glyphs/glyphs.js shape(), and what the stage means in the lore
  faith: [[0, 'The root. The Spirit enters: a faint light'], [.22, 'The points grow out of the light'], [1, 'The light of the world']],
  ai: [[0, 'No AI: one dull cube, powerless'], [1, 'The AI wakes it. Context'], [3, 'Memory and Standards'], [6, 'All six layers']],
  resume: [[0, 'A closed bud'], [.45, 'Opening, from the outside in'], [[1, 0], 'Ten years open']],
  davar: [[0, 'Rough rock: a classroom idea'], [2.2, 'The idea shapes it'], [5, 'It turns to Scripture']],
};
const SHEETS = [
  { n: 'faith', k: 0, sc: 330, M: m3(rx(.16), ry(.5)), alt: [[1, m3(rx(.02), ry(0))], [1, m3(rx(1.35), ry(.2))]] },
  { n: 'ai', k: 1, sc: 400, M: m3(rx(.3), ry(5.35)), alt: [[i => i ? 0 : 1, m3(rx(.3), ry(5.35))], [i => i < 3 ? 1 : 0, m3(rx(.3), ry(5.35))]] },
  { n: 'resume', k: 2, sc: 330, M: m3(m3(rx(-.38), ry(.1)), rz(.2)), alt: [[0, m3(rx(-1.12), rz(.2))], [i => i < 8 ? .62 : .2, m3(rx(-.9), rz(.2))]] },
  { n: 'davar', k: 3, sc: 430, M: m3(rx(.16), ry(.9)), alt: [[0, m3(rx(.16), ry(.9))], [.5, m3(rx(.16), ry(.9))]] },
];
SHEETS.forEach((s, n) => { // the anatomy sheet: the finished glyph and its core, how it grows, and who it is
  const G = GLYPHS[s.k], W = 2400, H = 1500, cx = 720, cy = 700, sc = s.sc * 1.02, v = view(s.k, 1, s.M, cx, cy, sc);
  let b = ring(cx, cy, 480) + axis(cx, cy, 570) + v.svg + core(s, STAGES[s.n].at(-1)[0], cx, cy, sc, v.tags);
  const [kx, ky] = coreXY(s, staged(s.k, ...[].concat(STAGES[s.n].at(-1)[0])), s.M, cx, cy, sc);
  { const nl = wrapT(G.core.name, 26), yb = 140 + 34 * nl.length + 20; // the name, then a rule under it, then the leader down to the core
    b += lines(60, 86, ['CORE'], 'lbl') + lines(60, 140, nl, 'big', 34) + lines(60, yb, [G.core.at], 'dim') + `<path d="M60 ${yb + 22}H440L${f(kx)} ${f(ky)}" stroke-width="1"/><circle cx="440" cy="${yb + 22}" r="3.5" fill="#000" stroke="none"/>`; }
  if (s.n === 'ai') for (const left of [true, false]) v.tags.map((p, i) => [p, LAYERS[i]]).filter(([p]) => (p[0] < cx) === left).sort((a, c) => a[0][1] - c[0][1]).forEach(([p, t], i, all) => {
    const y = cy + 90 + (i - (all.length - 1) / 2) * 190, x = left ? 60 : 1380; b += `<path d="M${f(p[0])} ${f(p[1])}L${left ? 210 : 1230} ${y}H${left ? 60 + t.length * 13.6 + 10 : 1380 - t.length * 13.6 - 10}" stroke-width="1"/><circle cx="${f(p[0])}" cy="${f(p[1])}" r="5" fill="#000" stroke="none"/><text x="${x}" y="${y + 7}" text-anchor="${left ? 'start' : 'end'}">${t}</text>`; });
  b += lines(60, 1292, wrapT(G.lore, 88), 'dim', 30);
  // growth: up to four stages, two by two
  b += `<path d="M1460 60V1440" stroke-width="1" opacity=".5"/>` + lines(1520, 66, ['GROWTH'], 'lbl');
  STAGES[s.n].forEach(([val, say], i) => {
    const gx = 1720 + (i % 2) * 440, gy = 300 + Math.floor(i / 2) * 510, st = staged(s.k, ...[].concat(val)), M = s.alt ? s.M : s.M, q = view(s.k, st.at, M, gx, gy, s.sc * .5);
    b += `<circle cx="${gx}" cy="${gy}" r="180" stroke-width="1" opacity=".7"/>` + axis(gx, gy, 195) + q.svg + core(s, val, gx, gy, s.sc * .5, null);
    b += `<text x="${gx - 190}" y="${gy - 200}" class="lbl">${String(i + 1).padStart(2, '0')}</text>` + lines(gx - 190, gy + 222, wrapT(say, 30), '', 26);
  });
  if (STAGES[s.n].length === 3) { const gx = 2160, gy = 840; b += lines(gx - 190, gy - 150, ['LIGHT AT THE CORE'], 'lbl'); [[1, 'faint'], [2, ''], [3, ''], [4, 'full']].forEach(([k, t], i) => { const y = gy - 80 + i * 70; for (let j = 1; j <= k; j++) b += `<circle cx="${gx - 150}" cy="${y}" r="${6 + j * 8}" stroke-width="${j === 1 ? 1.4 : 1}" ${j > 1 ? 'stroke-dasharray="2 5"' : ''}/>`; b += `<circle cx="${gx - 150}" cy="${y}" r="5.5" fill="#000" stroke="none"/><text x="${gx - 90}" y="${y + 7}">${t}</text>`; }); }
  // title block
  const tb = (x, y, w, h, k, val, big) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" stroke-width="1"/><text x="${x + 14}" y="${y + 26}" class="lbl">${k}</text>` + lines(x + 14, y + (big ? 74 : 60), wrapT(val, Math.floor((w - 28) / (big ? 22 : 13.6))), big ? 'big' : '', big ? 36 : 26);
  b += tb(1460, 1240, 480, 200, 'GLYPH', G.name, true) + tb(1940, 1240, 420, 100, 'SHEET', `${String(n + 1).padStart(2, '0')} of ${String(SHEETS.length).padStart(2, '0')}`) + tb(1940, 1340, 420, 100, 'COLOUR', G.colour + (s.k === 0 ? ' · gold core' : ''));
  b += tb(1460, 1130, 900, 110, 'FORM', G.form);
  b += `<text x="2340" y="1480" text-anchor="end" class="dim">Grown, not cut. The light comes from the core. Source: glyphs/glyphs.js</text>`;
  fs.writeFileSync(new URL(`../assets/blueprint-${s.n}-anatomy.svg`, import.meta.url), wrap(W, H, b).replace('</style>', '.lbl{font-size:16px;letter-spacing:.24em;opacity:.7}.big{font-size:30px;letter-spacing:.02em}.dim{opacity:.75;font-size:19px}</style>'));
});
for (const s of SHEETS) {
  const v = view(s.k, 1, s.M, 600, 600, s.sc), R = 470; let body = ring(600, 600, R) + axis(600, 600, 560) + v.svg + core(s, 1, 600, 600, s.sc, false) + dimH(v.x0, v.x1, 1120, v.y1 + 14) + dimV(v.y0, v.y1, 1130, v.x1 + 14); const save = (n, b) => fs.writeFileSync(new URL(`../assets/blueprint-${n}.svg`, import.meta.url), wrap(1200, 1200, b)); save(s.n, body);
  if (s.n === 'ai') body = ring(600, 600, R) + axis(600, 600, 560) + v.svg; // the same drawing again, with the six layers named
  if (s.n === 'ai') for (const left of [true, false]) v.tags.map((p, i) => [p, LAYERS[i]]).filter(([p]) => (p[0] < 600) === left).sort((a, b) => a[0][1] - b[0][1]).forEach(([p, t], i, all) => { // names outside the stone, in the order they sit
    const y = 600 + (i - (all.length - 1) / 2) * 210, x = left ? 36 : 1164; body += `<path d="M${f(p[0])} ${f(p[1])}L${left ? 190 : 1010} ${y}H${left ? 36 + t.length * 13.6 + 10 : 1164 - t.length * 13.6 - 10}" stroke-width="1"/><circle cx="${f(p[0])}" cy="${f(p[1])}" r="5" fill="#000" stroke="none"/><text x="${x}" y="${y + 7}" text-anchor="${left ? 'start' : 'end'}">${t}</text>`; });
  if (s.n === 'ai') save('ai-layers', body);
  const a = s.alt.map(([k, M], i) => { const y = 330 + i * 640, q = view(s.k, k, M, 330, y, s.sc * .62); return axis(330, y, 300) + `<circle cx="330" cy="${y}" r="270" stroke-width="1" opacity=".7"/>` + q.svg + dimH(q.x0, q.x1, y + 292, q.y1 + 10); }).join('');
  fs.writeFileSync(new URL(`../assets/blueprint-${s.n}-2.svg`, import.meta.url), wrap(660, 1300, a));
}
