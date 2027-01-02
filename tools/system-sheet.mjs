// Draws glyphs/system.svg: how the one source of truth feeds every use of the glyphs. Same drawing style as the blueprints.
// Run after the system changes: node tools/system-sheet.mjs
import fs from 'node:fs';
const W = 2400, H = 1500, esc = t => t.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const box = (x, y, w, h, k, title, lines = [], planned = false) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" stroke-width="${planned ? 1.2 : 2}" ${planned ? 'stroke-dasharray="10 7"' : ''}/>` +
  `<text x="${x + 20}" y="${y + 34}" class="lbl">${esc(k)}</text><text x="${x + 20}" y="${y + 78}" class="big">${esc(title)}</text>` + lines.map((l, i) => `<text x="${x + 20}" y="${y + 118 + i * 30}">${esc(l)}</text>`).join('');
const arrow = (pts, planned = false) => { const d = 'M' + pts.map(p => p.join(' ')).join('L'), [a, b] = pts.slice(-2), ang = Math.atan2(b[1] - a[1], b[0] - a[0]), h = (s) => [b[0] - 16 * Math.cos(ang + s), b[1] - 16 * Math.sin(ang + s)];
  return `<path d="${d}" stroke-width="1.4" ${planned ? 'stroke-dasharray="8 6"' : ''}/><path d="M${h(.45).join(' ')}L${b.join(' ')}L${h(-.45).join(' ')}" stroke-width="1.4"/>`; };
let b = '';
b += `<text x="60" y="86" class="lbl">THE GLYPH SYSTEM</text><text x="60" y="140" class="title">One source of truth, used everywhere</text>`;
b += box(60, 220, 680, 250, 'THE STORY', 'glyph-lore.md', ['in Papa\'s notes', 'each glyph\'s lore and its core,', 'the Scripture behind Faith,', 'the rules: grown not cut, light from the core']);
b += box(880, 200, 640, 300, 'THE ONE SOURCE', 'glyphs/glyphs.js', ['shapes: every face of every stone', 'colours, and Faith\'s gold core', 'cores: where each light is born', 'stages: how each one grows', 'smoke and lore']);
b += arrow([[740, 345], [880, 345]]);
b += box(560, 680, 640, 220, 'DRAWS IT', 'glyphs/render.js', ['any glyph, any stage, any moment', 'stone on a clear layer, smoke on its own', 'live on a page, or frame by frame']);
b += box(1320, 680, 640, 220, 'DRAWS IT ON PAPER', 'tools/blueprints.mjs', ['the same faces as lines', 'solid where seen, dashed where hidden', 'cores, stages, title blocks']);
b += arrow([[1100, 500], [1100, 590], [880, 590], [880, 680]]) + arrow([[1300, 500], [1300, 590], [1640, 590], [1640, 680]]);
const uses = [[60, 'THE SITE', 'Footer', ['crystals.js', 'Faith grows when you', 'come near']], [460, 'THE SITE', 'Scroll scenes', ['/ai/  /resume/  /davar/', 'a stage per beat']], [860, 'VIDEOS · NEXT', 'Remotion <Glyph>', ['synced copy, one frame', 'at a time, over footage'], true], [1260, 'LINK PAGE · PLANNED', '/links/', ['the glyphs as buttons', 'for the socials'], true], [1660, 'PAPER', 'Blueprint sheets', ['behind long text (.plan)', 'anatomy sheets']], [2060, 'BRAND', 'Anywhere else', ['explainers, thumbnails,', 'end screens'], true]];
uses.forEach((u, i) => { u[0] = 60 + i * 380; b += box(u[0], 1080, 350, 220, u[1], u[2], u[3], u[4]); }); const mid = i => 60 + i * 380 + 175;
for (const [i, p] of [[0, 0], [1, 0], [2, 1], [3, 1]]) b += arrow([[880, 900], [880, 990], [mid(i), 990], [mid(i), 1080]], p);
for (const [i, p] of [[4, 0], [5, 1]]) b += arrow([[1640, 900], [1640, 990], [mid(i), 990], [mid(i), 1080]], p);
b += `<text x="60" y="1400" class="dim">Solid: built. Dashed: next or planned. Change a glyph in glyphs/glyphs.js and every use follows: nothing keeps its own copy of a shape.</text>`;
b += `<rect x="1860" y="40" width="500" height="130" stroke-width="1"/><text x="1880" y="70" class="lbl">SHEET</text><text x="1880" y="120" class="big">00 · the system</text><text x="1880" y="154" class="dim">papamabotja.com · 2027-01-02</text>`;
fs.writeFileSync(new URL('../glyphs/system.svg', import.meta.url), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" fill="none" stroke="#000" stroke-linecap="round" stroke-linejoin="round"><style>text{font:20px ui-monospace,Menlo,Consolas,monospace;letter-spacing:.06em;fill:#000;stroke:none}.lbl{font-size:16px;letter-spacing:.24em;opacity:.7}.big{font-size:30px;letter-spacing:.02em}.title{font-size:44px;letter-spacing:0}.dim{opacity:.75;font-size:19px}</style><rect width="${W}" height="${H}" fill="#fff" stroke="none"/>${b}</svg>\n`);
