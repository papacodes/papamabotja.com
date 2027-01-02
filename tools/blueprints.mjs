// Draws assets/blueprint-<name>.svg (the finished stone) and -<name>-2.svg (how it starts) from the glyphs in glyphs/glyphs.js, the one source of truth.
// Run after changing a glyph's shape: node tools/blueprints.mjs
// The drawings are one colour on nothing. Use them as a CSS mask and any colour shows through (see .plan in pages.css).
import fs from 'node:fs';
import { createRequire } from 'node:module';
const { rows, range, dt, cross, nm, shape, coreAt, GLYPHS } = createRequire(import.meta.url)('../glyphs/glyphs.js');
const { m3, ap, rx, ry, rz, solid, edges, inside, blocked, f, view, axis, ring, dimH, dimV, wrap } = createRequire(import.meta.url)('../glyphs/drawing.js');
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
  resume: [[0, 'A closed bud'], [.45, 'Growing from the centre out: the first years'], [[1, 0], 'Ten years open']],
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
