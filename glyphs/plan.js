/* House plans of the glyphs (2027-01-03). Each glyph drawn like a building: the site and its measurements, the foundation (the core),
   then each level, with its rooms named and measured. Levels not built yet show dotted, like a proposed extension.
   Everything comes from glyphs/glyphs.js (the stones and their levels) through glyphs/drawing.js (the lines), so it stays one source.
   Glyphs.plan.sheet(kind, on, opts) returns a whole sheet as SVG. on = the ids of the built levels (see GLYPHS[kind].plan).
   Scale: one glyph unit is drawn as 10 m. Plain script: in a page it adds Glyphs.plan; in Node, require() returns it. */
(function (root) {
  'use strict';
  const G = root.Glyphs || require('./glyphs.js'), D = G.draw || require('./drawing.js');
  const { rows, range, GLYPHS, planState, coreAt } = G, { m3, ap, rx, ry, view, verts, f } = D;
  const M_UNIT = 10; // metres per glyph unit
  const YAW = [.5, 5.35, .1, .9]; // each glyph turned the way its blueprint faces
  const esc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const m = u => (u * M_UNIT).toFixed(2);
  const hull = P => { // convex hull, for a room's outline seen from above
    const p = P.map(q => [q[0], q[1]]).sort((a, b) => a[0] - b[0] || a[1] - b[1]); if (p.length < 3) return p;
    const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), lo = [], up = [];
    for (const q of p) { while (lo.length > 1 && cr(lo.at(-2), lo.at(-1), q) <= 0) lo.pop(); lo.push(q); }
    for (const q of [...p].reverse()) { while (up.length > 1 && cr(up.at(-2), up.at(-1), q) <= 0) up.pop(); up.push(q); }
    return lo.slice(0, -1).concat(up.slice(0, -1));
  };
  const area = H => Math.abs(H.reduce((s, q, i) => { const n = H[(i + 1) % H.length]; return s + q[0] * n[1] - n[0] * q[1]; }, 0)) / 2;
  const mid = H => [H.reduce((s, q) => s + q[0], 0) / H.length, H.reduce((s, q) => s + q[1], 0) / H.length];
  const poly = (H, cx, cy, sc) => 'M' + H.map(q => `${f(cx + q[0] * sc)} ${f(cy - q[1] * sc)}`).join('L') + 'Z';
  const txt = (x, y, t, cls = '', anchor = 'start') => `<text x="${f(x)}" y="${f(y)}" class="${cls}" text-anchor="${anchor}">${esc(t)}</text>`;
  const dim = (x1, y1, x2, y2, label, side) => { // a dimension string with ticks, the label set off to one side
    const h = y1 === y2, tk = (x, y) => `M${f(x - 6)} ${f(y + 6)}L${f(x + 6)} ${f(y - 6)}`;
    const lx = h ? (x1 + x2) / 2 : x1 + side * 14, ly = h ? y1 + side * 14 + (side > 0 ? 8 : 0) : (y1 + y2) / 2;
    return `<path d="M${f(x1)} ${f(y1)}L${f(x2)} ${f(y2)}${tk(x1, y1)}${tk(x2, y2)}" stroke-width="1"/>` + (h ? txt(lx, ly, label, 'dm', 'middle') : `<text x="${f(lx)}" y="${f(ly)}" class="dm" text-anchor="middle" transform="rotate(-90 ${f(lx)} ${f(ly)})">${esc(label)}</text>`);
  };

  function parts(kind, grow, M) { // every stone of the glyph: its outline from this side, and whether it's built
    const [r0, r1] = range[kind], out = [];
    for (let r = r0; r < r1; r++) { const k = grow[r] > .02 ? grow[r] : rows[r].bud ? 0 : 1, V = verts(r, k, M); out.push({ i: r - r0, built: grow[r] > .02 || rows[r].bud, H: hull(V), y0: Math.min(...V.map(v => v[1])), y1: Math.max(...V.map(v => v[1])) }); }
    return out;
  }

  function sheet(kind, on, opts = {}) {
    const P = GLYPHS[kind].plan, Gl = GLYPHS[kind], st = planState(kind, on), grow = st.grow, [r0] = range[kind];
    const newest = opts.newest ?? null, // opts.clear: no paper, no white label boxes, no big title or footnote (for behind page text)
      W = 2400, H = 1500;
    const zUp = P.up === 'z'; // the flower faces forward: its plan looks into its face, its elevation shows it side on
    const TOP = zUp ? m3(rx(-.08), ry(0)) : m3(rx(Math.PI / 2), ry(YAW[kind])), FRONT = zUp ? m3(rx(-Math.PI / 2), ry(0)) : ry(YAW[kind]);
    const full = planState(kind, P.levels.map(L => L.id)).grow, all = parts(kind, full, TOP).flatMap(p => p.H);
    const bx0 = Math.min(...all.map(q => q[0])) - .22, bx1 = Math.max(...all.map(q => q[0])) + .22, by0 = Math.min(...all.map(q => q[1])) - .22, by1 = Math.max(...all.map(q => q[1])) + .22;
    const sc = Math.min(1120 / (bx1 - bx0), 1000 / (by1 - by0)), cx = 700 - (bx0 + bx1) / 2 * sc, cy = 760 + (by0 + by1) / 2 * sc;
    const X = u => cx + u * sc, Y = v => cy - v * sc;
    const lvOf = i => P.levels.find(L => !L.fixed && L.rows.includes(i)) || P.levels[0], isOn = L => L.fixed || on.includes(L.id);
    let b = `<defs><pattern id="hatch" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 0V9" stroke-width="1"/></pattern><pattern id="cross" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 0V9M0 0H9" stroke-width=".8"/></pattern></defs>`;

    /* header */
    const lvOn = P.levels.filter(isOn);
    b += txt(60, 74, 'PLAN SET · ' + Gl.name.toUpperCase(), 'lbl') + (opts.clear ? '' : txt(60, 128, opts.title || (P.exclusive ? lvOn.at(-1).say : lvOn.length === 1 ? 'The foundation only: the core, bare' : lvOn.length === P.levels.length ? 'Fully built: every level' : lvOn.length > 3 ? 'Foundation + ' + (lvOn.length - 1) + ' levels' : lvOn.slice(1).map(L => P.rooms[L.rows[0]] ? L.say.split(':')[0] : L.name).join(' + ')), 'title'));

    /* 1 · site plan: the land, its grid and its measurements */
    const sx0 = X(bx0), sx1 = X(bx1), sy0 = Y(by1), sy1 = Y(by0);
    b += `<rect x="${f(sx0)}" y="${f(sy0)}" width="${f(sx1 - sx0)}" height="${f(sy1 - sy0)}" stroke-width="2.4" stroke-dasharray="28 8 4 8"/>`;
    b += dim(sx0, sy0 - 46, sx1, sy0 - 46, m(bx1 - bx0) + ' m', -1) + dim(sx0 - 46, sy0, sx0 - 46, sy1, m(by1 - by0) + ' m', -1);
    ['A', 'B', 'C', 'D'].forEach((t, i) => { const x = sx0 + (sx1 - sx0) * (i + .5) / 4; b += `<path d="M${f(x)} ${f(sy0)}V${f(sy1)}" stroke-width=".8" stroke-dasharray="18 6 3 6" opacity=".35"/><circle cx="${f(x)}" cy="${f(sy1 + 34)}" r="15" stroke-width="1"/>` + txt(x, sy1 + 41, t, 'gb', 'middle'); });
    ['1', '2', '3'].forEach((t, i) => { const y = sy0 + (sy1 - sy0) * (i + .5) / 3; b += `<path d="M${f(sx0)} ${f(y)}H${f(sx1)}" stroke-width=".8" stroke-dasharray="18 6 3 6" opacity=".35"/><circle cx="${f(sx1 + 34)}" cy="${f(y)}" r="15" stroke-width="1"/>` + txt(sx1 + 34, y + 7, t, 'gb', 'middle'); });
    b += `<g transform="translate(${f(sx1 - 30)} ${f(sy0 + 56)})"><circle r="26" stroke-width="1"/><path d="M0 -20L9 12L0 5L-9 12Z" fill="#000" stroke="none"/></g>` + txt(sx1 - 30, sy0 + 104, 'N', 'gb', 'middle');
    b += txt(sx0, sy1 + 92, 'SITE PLAN + ' + (P.exclusive ? 'PHASE' : 'LEVELS') + ' · SEEN FROM ABOVE · 1 UNIT = 10 M', 'lbl');

    /* 2 · rooms: built ones drawn and named, the newest hatched, the rest dotted as proposed */
    const ps = parts(kind, grow, TOP), fullPs = parts(kind, full, TOP);
    if (!P.exclusive) fullPs.forEach(p => { if (grow[r0 + p.i] <= .02 && !rows[r0 + p.i].bud) b += `<path d="${poly(p.H, cx, cy, sc)}" stroke-width="1" stroke-dasharray="2 6" opacity=".55"/>`; });
    ps.forEach(p => { if (p.built && newest && lvOf(p.i).id === newest) b += `<path d="${poly(p.H, cx, cy, sc)}" fill="url(#hatch)" stroke="none" opacity=".5"/>`; });
    b += view(kind, i => grow[r0 + i], TOP, cx, cy, sc).svg;
    const labelled = P.exclusive ? ps.slice(0, 1) : ps.filter(p => p.built && grow[r0 + p.i] > .3);
    const cc = ap(TOP, coreAt(kind, grow)), placed = [[cx + cc[0] * sc, cy - cc[1] * sc]];
    labelled.forEach(p => { let [mx, my] = mid(p.H); mx = X(mx); my = Y(my);
      const L = lvOf(p.i), bare = !P.exclusive && !isOn(L), nm = P.exclusive ? lvOn.at(-1).say.split(':')[0] : bare ? 'The core, bare' : (P.codes || P.rooms)[p.i], a = area(p.H) * M_UNIT * M_UNIT, long = !P.codes || P.exclusive || bare;
      for (let n = 0; n < 6 && placed.some(([qx, qy]) => Math.hypot(qx - mx, qy - my) < (long ? 70 : 40)); n++) my += long ? 64 : 30; // step clear of the core and of other labels
      placed.push([mx, my]);
      const w = 16 + nm.length * 12.8;
      b += `<rect x="${f(mx - w / 2)}" y="${f(my - 22)}" width="${f(w)}" height="${long ? 48 : 30}" fill="#fff" stroke="none" opacity=".86"/>`.repeat(opts.clear ? 0 : 1) + txt(mx, my - 2, nm.toUpperCase(), 'rm', 'middle') + (long ? txt(mx, my + 20, a.toFixed(1) + ' m²', 'dm', 'middle') : ''); });

    /* 3 · the foundation: the core */
    const c = ap(TOP, coreAt(kind, grow)), kx = X(c[0]), ky = Y(c[1]);
    b += `<circle cx="${f(kx)}" cy="${f(ky)}" r="30" fill="url(#cross)" stroke-width="1.6"/><circle cx="${f(kx)}" cy="${f(ky)}" r="44" stroke-width="1" stroke-dasharray="3 5"/><circle cx="${f(kx)}" cy="${f(ky)}" r="5" fill="#000" stroke="none"/>`;
    const lx = sx0 + 24, ly = sy0 + 60;
    b += `<path d="M${f(kx - 30)} ${f(ky - 22)}L${f(lx + 330)} ${f(ly + 34)}H${f(lx)}" stroke-width="1"/>` + txt(lx, ly - 18, 'FOUNDATION · THE CORE', 'lbl') + txt(lx, ly + 16, Gl.core.name.split(':')[0], 'rm2');

    /* 4 · elevation: the front, with a datum line for every level */
    const ex0 = 1500, ex1 = 2340, ey0 = 190, ey1 = 760, fp = parts(kind, full, FRONT), fAll = fp.flatMap(p => p.H);
    const fx0 = Math.min(...fAll.map(q => q[0])), fx1 = Math.max(...fAll.map(q => q[0])), fy0 = Math.min(...fAll.map(q => q[1])), fy1 = Math.max(...fAll.map(q => q[1]));
    const esc2 = Math.min((ex1 - ex0 - 330) / (fx1 - fx0), (ey1 - ey0 - 90) / (fy1 - fy0)), ecx = ex0 + 60 - fx0 * esc2, ecy = ey1 - 40 + fy0 * esc2, EY = v => ecy - v * esc2;
    b += txt(ex0, ey0 - 28, 'ELEVATION · FRONT', 'lbl') + `<path d="M${ex0} ${f(EY(fy0))}H${ex1}" stroke-width="2"/>` + `<path d="M${ex0} ${f(EY(fy0) + 14)}H${ex1}" stroke-width="6" stroke="url(#hatch)" opacity=".5"/>`;
    if (!P.exclusive) fp.forEach(p => { if (grow[r0 + p.i] <= .02 && !rows[r0 + p.i].bud) b += `<path d="${poly(p.H, ecx, ecy, esc2)}" stroke-width="1" stroke-dasharray="2 6" opacity=".55"/>`; });
    b += view(kind, i => grow[r0 + i], FRONT, ecx, ecy, esc2).svg;
    const datums = [{ y: fy0, t: '±0.00  GROUND' }], ec = ap(FRONT, coreAt(kind, grow)), gp = parts(kind, grow, FRONT);
    datums.push({ y: ec[1], t: `+${m(ec[1] - fy0)}  FOUNDATION · CORE` });
    b += `<circle cx="${f(ecx + ec[0] * esc2)}" cy="${f(EY(ec[1]))}" r="6" fill="#000" stroke="none"/><circle cx="${f(ecx + ec[0] * esc2)}" cy="${f(EY(ec[1]))}" r="16" stroke-width="1" stroke-dasharray="3 4"/>`;
    if (!P.exclusive) P.levels.filter(L => !L.fixed && isOn(L)).forEach(L => { const y = Math.max(...gp.filter(p => L.rows.includes(p.i)).map(p => p.y1)); datums.push({ y, t: `+${m(y - fy0)}  ${(L.rows.length === 1 ? 'TOP · ' + P.rooms[L.rows[0]] : L.name).toUpperCase()}` }); });
    let lastY = 1e9; datums.sort((a, b) => a.y - b.y).forEach(d => { let y = EY(d.y); if (lastY - y < 27) y = lastY - 27; lastY = y;
      b += `<path d="M${f(ex1 - 300)} ${f(EY(d.y))}H${ex1 - 250}L${ex1 - 236} ${f(y)}" stroke-width="1" stroke-dasharray="6 4"/><path d="M${ex1 - 236} ${f(y)}l-9 -12h18z" fill="#000" stroke="none"/>` + txt(ex1 - 222, y - 6, d.t, 'dm'); });

    /* 5 · schedule of levels */
    const tx = 1500, ty = 830; b += txt(tx, ty, (P.exclusive ? 'SCHEDULE OF PHASES' : 'SCHEDULE OF LEVELS'), 'lbl');
    P.levels.forEach((L, i) => { const y = ty + 40 + i * 38, yes = P.exclusive ? i <= P.levels.indexOf(lvOn.at(-1)) : isOn(L);
      b += `<rect x="${tx}" y="${y - 18}" width="18" height="18" stroke-width="1.2" ${yes ? 'fill="#000"' : ''}/>` + txt(tx + 34, y - 2, L.name.toUpperCase(), 'lbl2') + txt(tx + 230, y - 2, L.say, newest === L.id ? 'rm3' : 'sm'); });

    if (P.codes) { const rx0 = 1500, ry0 = ty + 60 + P.levels.length * 38; b += txt(rx0, ry0, 'ROOMS', 'lbl');
      P.levels.filter(L => L.rows.length).forEach((L, j) => { const y = ry0 + 34 + j * 30; b += txt(rx0, y, L.rows.map(i => P.codes[i]).join(' '), 'lbl2') + txt(rx0 + 300, y, L.name, 'sm'); }); }
    /* 6 · title block */
    const tb = (x, y, w, h, k, v, cls = 'tv') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" stroke-width="1"/>` + txt(x + 14, y + 24, k, 'lbl') + txt(x + 14, y + 60, v, cls);
    b += tb(1500, 1290, 420, 150, 'GLYPH', Gl.name, 'tbig') + tb(1920, 1290, 420, 75, 'CORE', Gl.core.name.split(':')[0]) + tb(1920, 1365, 210, 75, 'SCALE', '1 u = 10 m') + tb(2130, 1365, 210, 75, 'SHEET', opts.sheet || 'P-' + (kind + 1));
    if (!opts.clear) b += txt(60, 1470, 'Grown, not cut. Every line is drawn from glyphs/glyphs.js. Dotted: proposed, not built yet.', 'sm');
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" fill="none" stroke="#000" stroke-linecap="round" stroke-linejoin="round"><style>text{font:20px ui-monospace,Menlo,Consolas,monospace;letter-spacing:.06em;fill:#000;stroke:none}.lbl{font-size:15px;letter-spacing:.24em;opacity:.7}.lbl2{font-size:16px;letter-spacing:.16em}.title{font-size:42px;letter-spacing:0}.rm{font-size:17px;letter-spacing:.14em}.rm2{font-size:26px}.rm3{font-size:18px;text-decoration:underline}.dm{font-size:16px;opacity:.85}.gb{font-size:16px}.sm{font-size:18px;opacity:.8}.tv{font-size:21px}.tbig{font-size:36px}</style>${opts.clear ? '' : `<rect width="${W}" height="${H}" fill="#fff" stroke="none"/>`}${b}</svg>\n`;
  }

  const api = { sheet, M_UNIT };
  G.plan = api;
  if (typeof module === 'object' && module.exports) module.exports = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
