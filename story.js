/* papamabotja.com: the teaching, drawn (2026-12-31). Garden, mountain, tabernacle, veil, people, garden again.
   One rule runs through every scene: gold light is only ever God's presence. He is never drawn as a figure.
   Everything here is drawn by code on <canvas>, so there are no image files to load.
   .act      a tall section; its .stage is pinned while you scroll through it, and p (0 to 1) says how far you are
   .beat     words on that stage; data-at="in out" are the values of p where they arrive and leave
   Without JavaScript, or with reduced motion, every act is a plain section: the words in order, with at most one still picture. */
(() => {
  const root = document.documentElement;
  if (!root.classList.contains('js')) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const TAU = Math.PI * 2, { sin, cos, min, max, abs, round, hypot } = Math;
  const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
  const ease = (p, a, b) => { const x = clamp((p - a) / (b - a)); return x * x * (3 - 2 * x); };
  const lerp = (a, b, k) => a + (b - a) * k;
  const rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const hex = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
  const mix = (a, b, k) => { const x = hex(a), y = hex(b); return '#' + x.map((v, i) => round(lerp(v, y[i], clamp(k))).toString(16).padStart(2, '0')).join(''); };
  const rgba = (c, a) => `rgba(${hex(c)},${a})`;
  const DPR = min(2, devicePixelRatio || 1);
  const CREAM = '#F2ECE1', INK = '#0E131C', ASH = '#D8D2C8', GOLD = '#FFD27A', PALE = '#FFF3CF';

  const sheet = (w, h, draw, d = DPR) => {
    const c = document.createElement('canvas'); c.width = max(1, round(w * d)); c.height = max(1, round(h * d));
    const x = c.getContext('2d'); x.scale(d, d); draw(x, w, h); c.w = w; c.h = h; return c;
  };
  const glow = (x, cx, cy, r, c, a) => {
    if (a <= 0 || r <= 0) return;
    const g = x.createRadialGradient(cx, cy, 0, cx, cy, r);
    g.addColorStop(0, rgba(c, a)); g.addColorStop(.25, rgba(c, a * .62)); g.addColorStop(.55, rgba(c, a * .2)); g.addColorStop(1, rgba(c, 0));
    x.fillStyle = g; x.fillRect(cx - r, cy - r, r * 2, r * 2);
  };

  /* Pictures that take a moment to draw are made one at a time while the page is idle, or on the spot if they're needed first */
  const jobs = [], later = f => { let v; const g = () => v || (v = f()); jobs.push(g); return g; };

  /* ---------- People: always small, always a silhouette, never a face ---------- */
  const person = (x, px, py, h, c, o = {}) => {
    x.save(); x.translate(px, py); x.scale(h * (o.flip ? -1 : 1), h); x.fillStyle = c; x.strokeStyle = c; x.lineCap = 'round';
    const lean = o.lean || 0, st = o.stride || 0;
    x.transform(1, 0, -lean, 1, 0, 0);
    x.beginPath(); x.ellipse(.012, -.9, .062, .078, 0, 0, TAU); x.fill();
    if (o.hair) { x.beginPath(); x.moveTo(-.055, -.95); x.bezierCurveTo(-.12, -.9, -.11, -.74, -.085, -.68); x.lineTo(.02, -.74); x.lineTo(.03, -.96); x.fill(); }
    if (o.hood) { x.beginPath(); x.moveTo(.05, -.975); x.bezierCurveTo(-.07, -1.01, -.1, -.88, -.11, -.76); x.lineTo(.05, -.78); x.fill(); }
    x.fillRect(-.026, -.86, .055, .08);
    x.beginPath(); // robe
    x.moveTo(-.035, -.815); x.bezierCurveTo(-.12, -.8, -.135, -.74, -.135, -.62);
    x.bezierCurveTo(-.13, -.4, -.12 - st * .5, -.2, -.14 - st, -.015); x.quadraticCurveTo(0, .015, .13 + st, -.015);
    x.bezierCurveTo(.1 + st * .4, -.24, .12, -.45, .125, -.64); x.bezierCurveTo(.12, -.75, .1, -.8, .035, -.815); x.fill();
    if (o.staff) { x.lineWidth = .02; x.beginPath(); x.moveTo(.27, 0); x.lineTo(.24, -1.02); x.stroke(); x.lineWidth = .055; x.beginPath(); x.moveTo(.09, -.7); x.quadraticCurveTo(.15, -.56, .245, -.6); x.stroke(); }
    if (o.reach) { x.lineWidth = .05; x.beginPath(); x.moveTo(.09, -.72); x.quadraticCurveTo(.2, -.78, .25, -.95); x.stroke(); }
    x.restore();
  };

  /* ---------- Trees: one skeleton, so the tree that blooms is the same tree that dies ---------- */
  const skeleton = (seed, o = {}) => {
    const r = rng(seed), segs = [], tips = [], depth = o.depth || 7;
    const grow = (x, y, a, len, w, d) => {
      a = max(-1.12, min(1.12, a)); const bend = (r() - .5) * .22, x1 = x + sin(a) * len, y1 = y - cos(a) * len;
      segs.push([x, y, x + sin(a + bend) * len * .5, y - cos(a + bend) * len * .5, x1, y1, w, w * .72]);
      if (d >= depth - 3) tips.push([x1, y1, a]);
      if (d >= depth) return;
      const n = d === 0 ? 3 : r() < .32 ? 3 : 2, spread = (o.spread || .55) * (d === 0 ? 1.15 : 1);
      for (let i = 0; i < n; i++) grow(x1, y1, a * .8 + (n === 1 ? 0 : (i / (n - 1) - .5) * 2 * spread) + (r() - .5) * .3, len * lerp(.68, .84, r()), w * .67, d + 1);
    };
    grow(0, 0, (r() - .5) * .1, o.trunk || .26, o.w || .055, 0);
    return { segs, tips, seed };
  };
  const wood = (x, sk, H, c) => {
    x.fillStyle = c;
    for (const [x0, y0, mx, my, x1, y1, w0, w1] of sk.segs) {
      const n = hypot(x1 - x0, y1 - y0) || 1, nx = -(y1 - y0) / n, ny = (x1 - x0) / n, a = max(w0 * H, .7) / 2, b = max(w1 * H, .6) / 2;
      x.beginPath(); x.moveTo(x0 * H + nx * a, y0 * H + ny * a); x.quadraticCurveTo(mx * H + nx * a, my * H + ny * a, x1 * H + nx * b, y1 * H + ny * b);
      x.lineTo(x1 * H - nx * b, y1 * H - ny * b); x.quadraticCurveTo(mx * H - nx * a, my * H - ny * a, x0 * H - nx * a, y0 * H - ny * a); x.fill();
    }
  };
  const leaf = (x, px, py, a, l, c) => { x.fillStyle = c; x.beginPath(); x.moveTo(px - cos(a) * l, py - sin(a) * l); x.quadraticCurveTo(px - sin(a) * l * .55, py + cos(a) * l * .55, px + cos(a) * l, py + sin(a) * l); x.quadraticCurveTo(px + sin(a) * l * .55, py - cos(a) * l * .55, px - cos(a) * l, py - sin(a) * l); x.fill(); };
  const leaves = (x, sk, H, tones, o = {}) => {
    const r = rng(sk.seed + 9), per = o.per || 7, sz = (o.size || .021) * H, sp = (o.spread || .062) * H;
    tones.forEach((c, k) => sk.tips.forEach(([tx, ty]) => {
      for (let i = 0; i < per * (k === tones.length - 1 ? .45 : 1); i++) {
        const a = r() * TAU, d = Math.sqrt(r()) * sp;
        leaf(x, tx * H + cos(a) * d - k * sp * .16, ty * H + sin(a) * d * .8 + (tones.length / 2 - k) * sp * .3, r() * TAU, sz * lerp(.7, 1.15, r()), c);
      }
    }));
    if (o.fruit) sk.tips.forEach(([tx, ty], i) => { if (i % (o.every || 5)) return; const fx = tx * H + (r() - .5) * sp, fy = ty * H + sp * .7, q = (o.fr || .013) * H;
      x.fillStyle = o.fruit; x.beginPath(); x.arc(fx, fy, q, 0, TAU); x.fill(); x.fillStyle = 'rgba(255,255,255,.5)'; x.beginPath(); x.arc(fx - q * .35, fy - q * .35, q * .28, 0, TAU); x.fill(); });
  };
  const treeSheet = (H, draw) => { const c = sheet(H * 1.5, H * 1.18, (x, w, h) => { x.translate(w / 2, h - H * .02); draw(x); }); c.ax = .5; c.ay = 1 - .02 / 1.18; return c; };
  const wedge = (x, cx, cy, a, sp, L, c, al) => { const g = x.createRadialGradient(cx, cy, 0, cx, cy, L); g.addColorStop(0, rgba(c, al)); g.addColorStop(.35, rgba(c, al * .5)); g.addColorStop(1, rgba(c, 0)); x.fillStyle = g; x.beginPath(); x.moveTo(cx, cy); x.lineTo(cx + cos(a - sp) * L, cy + sin(a - sp) * L); x.lineTo(cx + cos(a + sp) * L, cy + sin(a + sp) * L); x.fill(); };
  const shafts = (x, cx, cy, L, c, al, t, n = 9, from = -2.9, to = -.24) => { const r = rng(12); for (let i = 0; i < n; i++) { const a = lerp(from, to, (i + r() * .8) / n) + sin(t * .11 + i * 2) * .018; wedge(x, cx, cy, a, lerp(.018, .06, r()), L * lerp(.7, 1.1, r()), c, al * lerp(.45, 1, r()) * (.8 + .2 * sin(t * .4 + i * 1.7))); } };
  const mist = (x, W, y, h, c, a, t, seed) => { const r = rng(seed), im = tint2(c); for (let i = 0; i < 12; i++) { const w = W * lerp(.35, .75, r()), px = ((r() * 1.6 + t * lerp(.002, .006, r())) % 1.6 - .3) * W; x.globalAlpha = a * lerp(.4, 1, r()); x.drawImage(im, px - w / 2, y - h / 2 + (r() - .5) * h * .5, w, h); } x.globalAlpha = 1; };
  const redFruit = (x, fx, fy, q, a = 1) => { x.globalAlpha = a; glow(x, fx, fy, q * 4, '#E2543C', .35 * a); const g = x.createRadialGradient(fx - q * .35, fy - q * .4, 0, fx, fy, q * 1.1); g.addColorStop(0, '#FF9A7E'); g.addColorStop(.4, '#D4402C'); g.addColorStop(1, '#7E1A16'); x.fillStyle = g; x.beginPath(); x.arc(fx, fy, q, 0, TAU); x.fill(); x.globalAlpha = 1; };
  const hang = (sk, S, tx, ty, side, flip) => { let b = null; sk.tips.forEach(([a, y]) => { const v = (flip ? -a : a) * side; if (v > .16 && v < .42 && (!b || y > b[1])) b = [a, y]; }); b = b || sk.tips[0]; return [tx + (flip ? -1 : 1) * b[0] * S, ty + b[1] * S + S * .085]; };
  const pair = (x, px, py, h, c, eve = 1, adam = 1) => { x.globalAlpha = adam; person(x, px - h * .16, py, h, c); x.globalAlpha = adam * eve; person(x, px + h * .19, py, h * .93, c, { hair: 1, flip: 1 }); x.globalAlpha = 1; };


  /* ---------- The garden: you stand among dark leaves and look into the light. ----------
     day: as He made it. grey: the colour gone, the leaves still there. night: He comes looking. ash: the ground cursed, thorns (Genesis 3:17-18).
     anew: Revelation 22. The order matters: nothing is bare or thorny until God has spoken of it. */
  const kept = {}; // both gardens share their pictures
  const garden = anew => {
    /* the clearing's floor, and the low rise behind it, at any x (0 to 1) */
    const floor = u => gy + H * (-.02 + .08 * u * (1 - u)), rise = u => gy - H * (.034 + .014 * Math.sin(u * 7 + .6));
    let W, H, U, gy, tall, layers, trees, F, sk;
    // big, simple leaves: one shape, one colour, a midrib
    const blade = (x, px, py, a, L, wd, c, rib, cut) => { x.save(); x.translate(px, py); x.rotate(a); const bend = L * .16; x.fillStyle = c; x.beginPath(); x.moveTo(0, 0); x.bezierCurveTo(L * .22, -wd, L * .7, -wd * .95 + bend, L, bend * 1.6); x.bezierCurveTo(L * .7, wd * .8 + bend, L * .22, wd, 0, 0); x.fill(); if (cut) { x.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 9; i++) { const v = .26 + i * .075, s = i % 2 ? 1 : -1, m = bend * v * v * 1.5; x.beginPath(); x.moveTo(L * v, m + s * wd * .16); x.lineTo(L * (v + .06), m + s * wd * 1.15); x.lineTo(L * (v + .085), m + s * wd * 1.15); x.fill(); } x.globalCompositeOperation = 'source-over'; } x.strokeStyle = rib; x.lineWidth = max(1.2, wd * .05); x.beginPath(); x.moveTo(0, 0); x.quadraticCurveTo(L * .5, bend * .3, L * .97, bend * 1.5); x.stroke(); if (!cut) { x.lineWidth = max(.7, wd * .02); x.globalAlpha = .6; for (let i = 1; i < 9; i++) { const v = i / 10, m = bend * v * v * 1.5; for (const s of [-1, 1]) { x.beginPath(); x.moveTo(L * v, m); x.quadraticCurveTo(L * (v + .05), m + s * wd * .4, L * (v + .11), m + s * wd * .72 * sin(v * 3)); x.stroke(); } } } x.restore(); };
    const frond = (x, px, py, a, L, c) => { const dir = cos(a) < 0 ? -1 : 1, Q = v => [px + cos(a) * L * v, py + sin(a) * L * v + L * .42 * v * v]; x.strokeStyle = c; x.lineCap = 'round'; x.lineWidth = L * .012; x.beginPath(); for (let v = 0; v <= 1.001; v += .05) x.lineTo(...Q(v)); x.stroke(); for (let v = .08; v < 1; v += .034) { const [qx, qy] = Q(v), an = a + v * .75 * dir, l = L * .23 * Math.pow(sin(min(1, v * .97 + .03) * Math.PI), .6); for (const s of [-1, 1]) { const e = an + s * .85, ex = qx + cos(e) * l, ey = qy + sin(e) * l + l * .3, nx = -sin(e) * L * .017, ny = cos(e) * L * .017; x.fillStyle = c; x.beginPath(); x.moveTo(qx - nx * .4, qy - ny * .4); x.quadraticCurveTo(qx + cos(e) * l * .5 + nx, qy + sin(e) * l * .5 + ny, ex, ey); x.quadraticCurveTo(qx + cos(e) * l * .5 - nx, qy + sin(e) * l * .5 - ny, qx - nx * .4, qy - ny * .4); x.fill(); } } };
    const vine = (x, px, py, a, L, c, r) => { x.strokeStyle = c; x.fillStyle = c; x.lineCap = 'round'; let q = a; for (let k = 0; k < 16; k++) { const l = L / 14, nx = px + cos(q) * l, ny = py + sin(q) * l; x.lineWidth = lerp(L * .02, L * .004, k / 16); x.beginPath(); x.moveTo(px, py); x.lineTo(nx, ny); x.stroke(); const s = k % 2 ? 1 : -1; x.beginPath(); x.moveTo(px, py); x.lineTo(px + cos(q + s * 1.3) * l * .6, py + sin(q + s * 1.3) * l * .6); x.lineTo(px + cos(q) * l * .4, py + sin(q) * l * .4); x.fill(); q += (r() - .5) * .7; px = nx; py = ny; } };
    const size = (w, h) => {
      W = w; H = h; tall = w < h * .8; U = min(h, w * (tall ? 1.7 : .62)); gy = h * (tall ? .8 : .78); sk = [3, 14, 31].map(s => skeleton(s, { spread: .5, depth: 7 }));
      const key = w + 'x' + h; if (kept[key]) ({ trees, layers } = kept[key]); else { const T = [['#C9D2AC', '#BDB8B0', '#1C2940', '#BFBAB1'], ['#93AD87', '#9698A0', '#131C2C', '#A2A19F']], S0 = U * .34;
      trees = T.map((c, l) => [0, 1, 2].map(i => ({ S: S0 * (l ? 1.35 : 1), day: later(() => treeSheet(S0 * (l ? 1.35 : 1), x => { const s = S0 * (l ? 1.35 : 1); wood(x, sk[i], s, mix(c[0], '#4A4A38', .16)); leaves(x, sk[i], s, [c[0], mix(c[0], '#F3E7B4', .25)], { per: 5, size: .03, spread: .07 }); })), grey: later(() => treeSheet(S0 * (l ? 1.35 : 1), x => { const s = S0 * (l ? 1.35 : 1); wood(x, sk[i], s, mix(c[3], '#4A4C54', .2)); leaves(x, sk[i], s, [c[3], mix(c[3], '#E4DED4', .25)], { per: 5, size: .03, spread: .07 }); })), night: later(() => treeSheet(S0 * (l ? 1.35 : 1), x => { const s = S0 * (l ? 1.35 : 1); wood(x, sk[i], s, c[2]); leaves(x, sk[i], s, [c[2]], { per: 5, size: .03, spread: .07 }); }, 1)), ash: later(() => treeSheet(S0 * (l ? 1.35 : 1), x => wood(x, sk[i], S0 * (l ? 1.35 : 1), c[1]))) })));
      const C = [[['#4E7D63', '#6B977A'], '#878A93', '#0F1726', ['#8B8C90', '#A3A19F']], [['#245445', '#3C725E'], '#5E6470', '#090E17', ['#63666F', '#7C7E84']], [['#0B2A25', '#1B463C'], '#383F4C', '#030508', ['#3B404A', '#555A64']]], pad = 1.3;
      layers = C.map(([day, ash, night, grey], l) => { const mk = (f, d = 1.5) => later(() => sheet(W * pad, H * pad, (x, w, h) => { x.translate(w * (1 - 1 / pad) / 2, h * (1 - 1 / pad) / 2); f(x, rng(50 + l)); }, min(DPR, d)));
        // leaves come in from the two sides and the bottom corners, and leave the middle open
        const spots = r => { const out = [], n = tall ? [5, 5, 4][l] : [7, 7, 6][l]; for (const s of [-1, 1]) for (let i = 0; i < n; i++) { const v = (i + r() * .7) / n, y = lerp(tall ? .57 : [.1, -.04, -.1][l], 1.08, v); out.push([s < 0 ? -W * (.03 + r() * .03) : W * (1.03 + r() * .03), y * H, (s < 0 ? 0 : Math.PI) + s * lerp(-.1, -.85, r()) * (v > .55 ? 1 : -.45), U * lerp(.24, .4, r()) * [.95, 1, 1.05][l] * (tall ? .62 : 1) * (1 + .3 * (v - .4)), i + (s > 0 ? 1 : 0), r()]); } return out; };
        const leafy = (a, b) => (x, r) => spots(r).forEach(([px, py, an, L, i, q]) => { const c = mix(a, b, q * .55); (i + l) % 3 === 0 ? frond(x, px, py, an, L * 1.35, c) : blade(x, px, py, an, L * 1.1, L * ((i + l) % 3 === 1 ? .2 : .3), c, mix(c, b, .75), (i + l) % 3 === 2); });
        return { l, pad, day: mk(leafy(...day)), grey: mk(leafy(...grey), 1.25), night: mk(leafy(night, mix(night, '#2A3750', .35)), 1), ash: mk((x, r) => spots(r).forEach(([px, py, a, L, i]) => vine(x, px, py, a, L * (tall ? .95 : 1.5), ash, r))) }; });
      kept[key] = { trees, layers }; }
      { const k = tall ? .74 : .6, X = W * (tall ? .12 : .3), f = hang(sk[tall ? 0 : 2], U * .34 * 1.35 * k, X, gy - H * .006, 1); F = anew ? null : { x: f[0], y0: f[1], y1: gy + H * .015, r: U * .0115 }; }
    };
    const P = { grey: { sky: [ASH, '#D6D0C6', '#D0CAC0'], g: ['#C3BDB3', '#97969A', '#3B404A'], w: ['#D3CDC3', '#B4B1AE'], mist: '#D3CDC3' }, day: { sky: [CREAM, '#F8EFD6', '#FCE5AE'], g: ['#CBD3A2', '#5E8E6A', '#0B2A25'], w: ['#FFF6DA', '#B7D6CB'], mist: '#FAEDC8' }, anew: { sky: [CREAM, '#FCF2D6', '#FFE29E'], g: ['#D8DBA3', '#6B9A6E', '#0B2A25'], w: ['#FFFCEE', '#C6E2D6'], mist: '#FFF2CC' }, ash: { sky: [ASH, '#D2CCC2', '#CBC5BC'], g: ['#BBB5AC', '#8E8D91', '#383F4C'], w: ['#C9C3B9', '#A3A1A1'], mist: '#CFC9BF' }, night: { sky: [INK, '#101827', '#152033'], g: ['#162033', '#0E1420', '#030508'], w: ['#1D2A40', '#0E1522'], mist: '#121B2B' } };
    const draw = (x, mode, o) => {
      const { t, g } = o, p = P[mode], m = mode === 'anew' ? 'day' : mode, day = m === 'day', sky = x.createLinearGradient(0, 0, 0, gy); p.sky.forEach((c, i) => sky.addColorStop([0, .5, 1][i], c)); x.fillStyle = sky; x.fillRect(0, 0, W, H);
      const near = mode === 'anew' ? 1 : o.near || 0; let lx = W * .5, ly = gy - H * .13; if (day) { glow(x, lx, ly, U * lerp(.6, .9, near), '#FFD583', .8 * ease(g, 0, .5)); glow(x, lx, ly, U * lerp(.26, .42, near), '#FFFDF4', ease(g, 0, .4)); } if (m === 'night') { lx = W * lerp(.12, tall ? .6 : .63, o.look); ly = gy - H * .1 + sin(t * .9) * 3; glow(x, lx, ly, U * .85, GOLD, .5); glow(x, lx, ly, U * .34, PALE, .95); }
      const stand = (l, i, px, k, y) => { const T = trees[l][i], im = T[m](), s = T.S * k / (im.h / 1.18), w = im.w * s, h = im.h * s, a = day ? ease(g, .05 + l * .1, .4 + l * .1) : 1; x.globalAlpha = a; x.drawImage(im, px * W - w * im.ax, y - h * im.ay, w, h); x.globalAlpha = 1; };
      (tall ? [.1, .3, .52, .72, .93] : [.16, .25, .34, .43, .52, .6, .68, .77, .86]).forEach((a, i) => stand(0, i % 3, a, (tall ? .7 : .62) + (i * 7 % 5) * .06, rise(a) + H * .008)); if (day) shafts(x, lx, ly, U * 1.3, '#FFF8DE', .6 * ease(g, .1, .6), t, 10); { const q = x.createLinearGradient(0, gy - H * .05, 0, gy + H * .02); q.addColorStop(0, mix(p.g[0], p.mist, .35)); q.addColorStop(1, p.g[0]); x.fillStyle = q; x.beginPath(); x.moveTo(0, H); for (let i = 0; i <= 40; i++) x.lineTo(i / 40 * W, rise(i / 40)); x.lineTo(W, H); x.fill(); } mist(x, W, gy - H * .055, H * .13, p.mist, .45, t, 5);
      (tall ? [[.12, .74, 0], [.88, .7, 1]] : [[.2, .92, 0], [.3, .6, 2], [.71, .6, 1], [.81, .94, 2]]).forEach(([a, k, i]) => stand(1, i, a, k, floor(a) + H * .006)); mist(x, W, gy - H * .03, H * .07, p.mist, .35, t, 9);
      const q = x.createLinearGradient(0, gy - H * .03, 0, H); q.addColorStop(0, p.g[0]); q.addColorStop(.35, p.g[1]); q.addColorStop(1, p.g[2]); x.fillStyle = q; x.beginPath(); x.moveTo(0, H); for (let i = 0; i <= 40; i++) x.lineTo(i / 40 * W, floor(i / 40)); x.lineTo(W, H); x.fill();
      const w = W * (tall ? .3 : .16), y0 = gy - H * .001, c = x.createLinearGradient(0, y0, 0, H); c.addColorStop(0, p.w[0]); c.addColorStop(1, p.w[1]); x.fillStyle = c; x.beginPath(); x.moveTo(W * .5 - w * .05, y0); x.bezierCurveTo(W * .5 + w * .55, gy + H * .05, W * .5 - w * .95, gy + H * .08, W * .5 - w * .5, H); x.lineTo(W * .5 + w * .7, H); x.bezierCurveTo(W * .5 - w * .1, gy + H * .085, W * .5 + w * 1.05, gy + H * .05, W * .5 + w * .08, y0); x.fill();
      if (day || m === 'night') { x.save(); x.translate(lx, gy + H * .02); x.scale(1, .2); glow(x, 0, 0, U * .8, m === 'night' ? GOLD : '#FFF0BE', m === 'night' ? .5 : .8 * g); x.restore(); }
      const ph = U * .125; if (mode === 'day') pair(x, W * .5, gy + H * .03, ph, '#22382F', o.eve, ease(g, .5, .75)); if (m === 'grey') { const k = o.hide || 0; if (k < 1) { x.globalAlpha = 1; pair(x, lerp(W * .5, W * (tall ? .76 : .73), k), gy + H * lerp(.03, .02, k), ph, '#3E444F'); } else pair(x, W * (tall ? .76 : .73), gy + H * .02, ph, '#3E444F'); } if (m === 'night') pair(x, W * (tall ? .76 : .73), gy + H * .02, ph, '#020306'); if (m === 'ash') pair(x, W * (tall ? .3 : .42), gy + H * .035, ph, '#4A505C');
      if (mode === 'anew') { const n = tall ? 6 : 12, r = rng(5); for (let i = 0; i < n; i++) { const s = i % 2 ? 1 : -1, d = (Math.floor(i / 2) + 1) / (n / 2); x.globalAlpha = ease(g, .35 + d * .3, .6 + d * .35); person(x, W * .5 + s * (W * (tall ? .1 : .05) + d * W * (tall ? .26 : .2)), gy + H * lerp(.015, .04, r()), ph * lerp(.72, .98, r()), '#22382F', { hair: i % 3 === 0, hood: i % 5 === 1, flip: s > 0, reach: i % 4 === 2 }); } x.globalAlpha = 1; }
      if (F && day && !o.noFruit) redFruit(x, F.x, F.y0, F.r, ease(g, .75, .95));
      if (day) { const r = rng(12); for (let i = 0; i < 24; i++) glow(x, (r() * W + t * lerp(3, 9, r())) % W, lerp(gy - H * .4, gy + H * .06, r()) + sin(t * lerp(.4, 1, r()) + i) * 9, lerp(1.5, 5, r()), '#FFF9E4', .9 * g); }
      // the leaves in front: nearer ones move more, so you feel yourself step in
      layers.forEach(L => { const a = day ? ease(g, .02 + L.l * .1, .55 + L.l * .12) : 1, z = 1 + (o.step || 0) * [.04, .1, .2][L.l] + (1 - a) * [.12, .2, .3][L.l], im = L[m](), w1 = W * L.pad * z, h1 = H * L.pad * z; x.globalAlpha = min(1, a * 1.6); x.drawImage(im, W / 2 - w1 / 2 + sin(t * .3 + L.l * 2) * (m === 'ash' ? 0 : [1.5, 3, 5][L.l]), H * .56 - h1 * (.5 + .06 / L.pad), w1, h1); x.globalAlpha = 1; });
    };
    return { size, draw, get tall() { return tall; }, get gy() { return gy; }, get U() { return U; }, get F() { return F; } };
  };

  const GILT = '#D9A441';

  /* ---------- Clouds: soft puffs, lit from inside ---------- */
  const puff = sheet(128, 128, x => { const g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,255,255,.9)'); g.addColorStop(.5, 'rgba(255,255,255,.36)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); }, 1);
  const tint = c => sheet(128, 128, x => { x.drawImage(puff, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = c; x.fillRect(0, 0, 128, 128); }, 1);
  const PUFF = { smoke: tint('#2A3448'), mid: tint('#5C6478'), warm: tint('#F2B968'), hot: tint('#FFF0C8') };
  const cloud = (x, cx, cy, w, h, a, t, fire, n = 46) => {
    const r = rng(7); x.save();
    for (let i = 0; i < n; i++) { const an = r() * TAU, d = Math.sqrt(r()), px = cx + cos(an) * d * w + sin(t * .16 + i) * w * .05, py = cy + sin(an) * d * h + cos(t * .13 + i * 2) * h * .06, s = lerp(.35, .8, r()) * h * 2.1; x.globalAlpha = a * .62; x.drawImage(i % 3 ? PUFF.smoke : PUFF.mid, px - s / 2, py - s / 2, s, s); }
    x.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 16; i++) { const an = r() * TAU, d = r() * .62, s = lerp(.4, .9, r()) * h * 1.7, q = .5 + .5 * sin(t * lerp(.6, 1.5, r()) + i * 1.7); x.globalAlpha = a * fire * .34 * q; x.drawImage(i % 3 ? PUFF.warm : PUFF.hot, cx + cos(an) * d * w - s / 2, cy + sin(an) * d * h + h * .22 - s / 2, s, s); }
    x.restore();
  };

  const tints = {}, tint2 = c => tints[c] || (tints[c] = tint(c));

  /* a soft edge without ctx.filter (Safari doesn't have it): halve the picture a few times, then grow it back a step at a time */
  const soft = (w, h, n, draw, again = 2) => { const to = (a, p, q) => sheet(p, q, x => { x.imageSmoothingQuality = 'high'; x.drawImage(a, 0, 0, p, q); }, 1); let c = sheet(w, h, draw, 1); for (let k = 0; k < again; k++) { for (let i = 1; i <= n; i++) c = to(c, w / 2 ** i, h / 2 ** i); for (let i = n - 1; i >= 0; i--) c = to(c, w / 2 ** i, h / 2 ** i); } return c; };

  /* ---------- Sinai, with the cloud on it ---------- */
  const mountain = () => {
    let W, H, tall, stars, rock, far;
    const ridge = (seed, n, rough) => { const r = rng(seed); let a = [0, 0]; for (let k = 0, s = rough; k < n; k++, s *= .52) a = a.flatMap((v, i) => i < a.length - 1 ? [v, (v + a[i + 1]) / 2 + (r() - .5) * s] : [v]); return a; };
    const size = (w, h) => {
      W = w; H = h; tall = w < h * .8; const r = rng(3); stars = Array.from({ length: tall ? 110 : 220 }, () => [r() * w, r() * h * .8, lerp(.4, 1.5, r()), r() * TAU]);
      // one peak, drawn as facets so the fire on top can rake down it
      const mw = tall ? w * 1.7 : w * .95, mh = h * (tall ? .5 : .66);
      rock = sheet(mw, mh, x => {
        const f = rng(8), peak = [[0, 1], [.1, .9], [.17, .86], [.27, .68], [.34, .7], [.46, .47], [.6, .4], [.74, .2], [.88, .1], [1, 0]], left = [[0, 1], [.05, .94], [.13, .8], [.2, .81], [.33, .56], [.42, .57], [.58, .31], [.7, .27], [.86, .09], [1, 0]];
        const rough = (pts, s) => { let a = pts.map(([u, v]) => [mw / 2 + s * u * mw / 2, mh * (1 - v * .985)]); for (let k = 0, q = mh * .035; k < 4; k++, q *= .5) a = a.flatMap((p, i) => i < a.length - 1 ? [p, [(p[0] + a[i + 1][0]) / 2, (p[1] + a[i + 1][1]) / 2 + (f() - .5) * q]] : [p]); return a; };
        const L = rough(left, -1), R = rough(peak, 1), top = [...L.slice().reverse(), ...R];
        x.beginPath(); x.moveTo(0, mh); top.forEach(p => x.lineTo(...p)); x.lineTo(mw, mh); x.closePath(); x.clip();
        const g = x.createLinearGradient(0, 0, 0, mh); g.addColorStop(0, '#8A6A50'); g.addColorStop(.16, '#4E4650'); g.addColorStop(.5, '#263046'); g.addColorStop(1, '#0E131C'); x.fillStyle = g; x.fillRect(0, 0, mw, mh);
        // spurs run down from the skyline; one side of each takes the light, the other falls away
        for (let i = 0; i < 58; i++) { const p = top[Math.floor(f() * (top.length - 2)) + 1]; let px = p[0], py = p[1] + f() * mh * .12, dir = (px - mw / 2) / mw * 1.4 + (f() - .5) * .7; const w0 = lerp(.012, .05, f()) * mw, n = 7 + f() * 6, a = [[px, py]]; for (let k = 0; k < n; k++) { px += (dir + (f() - .5) * .9) * mh * .05; py += mh * lerp(.05, .1, f()); a.push([px, py]); }
          const lightSide = f() < .5; x.fillStyle = lightSide ? rgba('#E2A768', .1 * (1.3 - p[1] / mh)) : 'rgba(6,9,16,.26)'; x.beginPath(); a.forEach(q => x.lineTo(...q)); a.slice().reverse().forEach((q, k) => x.lineTo(q[0] + (lightSide ? -1 : 1) * w0 * sin(k / (a.length - 1) * Math.PI) * lerp(.7, 1.3, f()), q[1])); x.closePath(); x.fill(); }
        for (let i = 0; i < 420; i++) { const y = Math.pow(f(), 1.4) * mh, px = mw / 2 + (f() * 2 - 1) * mw / 2 * Math.pow(y / mh, 1), l = lerp(.006, .03, f()) * mh, d = px < mw / 2 ? -1 : 1; x.strokeStyle = f() < .5 ? 'rgba(6,9,16,.3)' : rgba('#D9B48C', .16 * (1.2 - y / mh)); x.lineWidth = lerp(.6, 1.6, f()); x.beginPath(); x.moveTo(px, y); x.lineTo(px + d * l * .6, y + l); x.stroke(); }
      });
      far = sheet(w, h * .24, (x, w, h) => { [['#182235', 41, .55, .25], ['#121A29', 52, .5, .5]].forEach(([c, s, a, b]) => { const v = ridge(s, 7, 1); x.fillStyle = c; x.beginPath(); x.moveTo(0, h); v.forEach((q, i) => x.lineTo(i / (v.length - 1) * w, h * (b + .2 - q * a * .6))); x.lineTo(w, h); x.fill(); }); });
    };
    /* down: the cloud comes. pan: the mountain draws back to stand behind the camp. gone: the glory has left it for the tent */
    const draw = (x, { down, pan, gone, hor, cx }, t) => {
      const sky = x.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, INK); sky.addColorStop(.6, '#131D30'); sky.addColorStop(1, INK); x.fillStyle = sky; x.fillRect(0, 0, W, H);
      stars.forEach(([a, b, s, f]) => { x.globalAlpha = .35 + .4 * sin(t * .8 + f); x.fillStyle = '#E8ECF6'; x.fillRect(a, b - pan * H * .1, s, s); }); x.globalAlpha = 1;
      const mx = lerp(W * (tall ? .5 : .69), cx, pan), k = lerp(1, tall ? .6 : .54, pan), base = lerp(H * 1.0, hor + H * .035, pan), mw = rock.w * k, mh = rock.h * k, top = base - mh, cy = lerp(-H * .25, top + mh * .03, down), hot = down * (1 - gone * .92);
      glow(x, mx, cy, H * .7 * k, '#F0A54A', .42 * hot);
      x.drawImage(far, 0, base - far.h * .8, W, far.h); x.globalAlpha = 1 - pan * .4; x.drawImage(rock, mx - mw / 2, top, mw, mh); x.globalAlpha = 1;
      if (hot > .01) { x.save(); x.globalCompositeOperation = 'lighter'; glow(x, mx, top + mh * .06, mh * .62, '#C9762B', .42 * hot); x.restore(); }
      cloud(x, mx, cy - mh * .02, mh * (tall ? .5 : .56), mh * .17, clamp(down * 1.6) * (1 - gone * .75), t, hot);
      // soft lightning inside the cloud, never more than one every few seconds
      const beat = t % 5.2; if (hot > .8 && beat < .5 && !reduce) { x.save(); x.globalCompositeOperation = 'lighter'; glow(x, mx + sin(Math.floor(t / 5.2) * 9) * mh * .22, cy, mh * .36, '#CBD8FF', .4 * sin(beat / .5 * Math.PI)); x.restore(); }
      return [mx, cy];
    };
    return { size, draw };
  };

  /* ---------- The veil: blue, purple and scarlet (Exodus 26:31), torn from the top to the bottom ---------- */
  const veil = () => {
    let W, H, cloth, jag, tall;
    const size = (w, h) => {
      W = w; H = h; tall = w < h * .8;
      cloth = sheet(w, h, x => {
        const stops = ['#1C2B74', '#3A2474', '#6E1D48', '#7E1F33', '#4A2170', '#22308A'], g = x.createLinearGradient(0, 0, w, 0), n = tall ? 6 : 12; for (let i = 0; i <= n; i++) g.addColorStop(i / n, stops[i % stops.length]); x.fillStyle = g; x.fillRect(0, 0, w, h);
        // cherubim were woven into it: two pairs of wings in gold thread, no faces
        x.strokeStyle = GILT; x.lineCap = 'round'; const S = min(h * .5, w * .42), wy = h * (tall ? .3 : .36);
        [-1, 1].forEach(s => { for (let layer = 0; layer < 3; layer++) for (let f = 0; f < 11; f++) { const k = f / 10, bx = w / 2 + s * S * (.2 + layer * .03), by = wy + S * (.12 + layer * .08), a = lerp(-1.25, .42, k) - layer * .06, L = S * lerp(.95, .52, k) * (1 - layer * .24); x.globalAlpha = .5 - layer * .08; x.lineWidth = max(1, S * .0045); const ex = bx + s * cos(a) * L, ey = by + sin(a) * L; x.beginPath(); x.moveTo(bx, by); x.quadraticCurveTo(bx + s * cos(a - .42) * L * .62, by + sin(a - .42) * L * .62, ex, ey); x.quadraticCurveTo(bx + s * cos(a + .06) * L * .66, by + sin(a + .06) * L * .66 + S * .02, bx, by); x.stroke(); } });
        x.globalAlpha = .55; for (const b of [.035, .05, .93, .945]) { x.lineWidth = 1.4; x.beginPath(); x.moveTo(0, h * b); x.lineTo(w, h * b); x.stroke(); }
        x.globalAlpha = .5; x.fillStyle = GILT; for (let i = 0; i < w / 26; i++) { x.beginPath(); x.moveTo(i * 26 + 13, h * .0385); x.lineTo(i * 26 + 18, h * .0425); x.lineTo(i * 26 + 13, h * .0465); x.lineTo(i * 26 + 8, h * .0425); x.fill(); x.beginPath(); x.moveTo(i * 26 + 13, h * .9335); x.lineTo(i * 26 + 18, h * .9375); x.lineTo(i * 26 + 13, h * .9415); x.lineTo(i * 26 + 8, h * .9375); x.fill(); } x.globalAlpha = 1;
        // folds
        const r = rng(19), fw = tall ? 30 : 46; let px = 0; while (px < w) { const q = fw * lerp(.6, 1.35, r()), f = x.createLinearGradient(px, 0, px + q, 0); f.addColorStop(0, 'rgba(3,4,12,.62)'); f.addColorStop(.3, 'rgba(3,4,12,.12)'); f.addColorStop(.52, 'rgba(255,240,220,.17)'); f.addColorStop(.74, 'rgba(3,4,12,.14)'); f.addColorStop(1, 'rgba(3,4,12,.6)'); x.fillStyle = f; x.fillRect(px, 0, q + 1, h); px += q; }
        const v = x.createLinearGradient(0, 0, 0, h); v.addColorStop(0, 'rgba(5,6,14,.55)'); v.addColorStop(.3, 'rgba(5,6,14,.05)'); v.addColorStop(.62, 'rgba(5,6,14,.3)'); v.addColorStop(1, 'rgba(5,6,14,.72)'); x.fillStyle = v; x.fillRect(0, 0, w, h);
      });
      const r = rng(2); let a = 0, b = 0; jag = Array.from({ length: 1400 }, () => { b = b * .985 + (r() - .5) * 1.5; a = a * .72 + (r() - .5) * 1.7; return a + b; });
    };
    const draw = (x, p, t) => {
      const cross = ease(p, .2, .32) * (1 - ease(p, .5, .6)), tear = clamp((p - .49) / .32) * 1.5, wide = ease(p, .66, .82), flood = ease(p, .72, .84), cx = W / 2;
      const bg = x.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, '#FFF9E6'); bg.addColorStop(1, CREAM); x.fillStyle = bg; x.fillRect(0, 0, W, H);
      glow(x, cx, H * .34, max(W, H) * .8, GOLD, .75 * (1 - flood * .55)); glow(x, cx, H * .34, max(W, H) * .5, '#FFFFFF', 1);
      if (flood >= 1) return;
      const st = 2, d = cloth.width / W; x.globalAlpha = 1;
      const open = y => { const k = clamp(tear - y / H * 1.02), o = Math.pow(k, 1.25) * W * .16 + wide * W * .6 * (1 - y / H * .25); return k <= 0 && wide <= 0 ? 0 : max(0, o); };
      for (let y = 0; y < H; y += st) {
        const o = open(y), j = o > 0 ? 1.5 * jag[(y / st | 0) % 1400] * min(1, o / 14) : 0, sw = sin(y * .008 + t * .8) * (o > 0 ? 5 : 1.6), hh = min(st + .6, H - y);
        const l = cx - o + j + sw, q = cx + o + j * .7 + sw;
        if (l > 0) x.drawImage(cloth, 0, y * d, cloth.width / 2, hh * d, 0, y, l, hh);
        if (q < W) x.drawImage(cloth, cloth.width / 2, y * d, cloth.width / 2, hh * d, q, y, W - q, hh);
        if (o > 1) { // the light catches the torn edge
          const e = min(46, o * 1.4); let g = x.createLinearGradient(l - e, 0, l, 0); g.addColorStop(0, 'rgba(255,222,150,0)'); g.addColorStop(1, 'rgba(255,238,196,.75)'); x.fillStyle = g; x.fillRect(l - e, y, e, hh); g = x.createLinearGradient(q, 0, q + e, 0); g.addColorStop(0, 'rgba(255,238,196,.75)'); g.addColorStop(1, 'rgba(255,222,150,0)'); x.fillStyle = g; x.fillRect(q, y, e, hh); }
      }
      if (tear > 0 && wide < .6) { x.strokeStyle = 'rgba(255,240,205,.7)'; x.lineWidth = .8; const r = rng(31); for (let i = 0; i < 46; i++) { const y = r() * H, o = open(y); if (o < 3 || o > 70) continue; const s = r() < .5 ? -1 : 1, bx = cx + s * o; x.beginPath(); x.moveTo(bx, y); x.quadraticCurveTo(bx - s * 10, y + 4 + sin(t + i) * 3, bx - s * lerp(8, 24, r()), y + lerp(6, 22, r())); x.stroke(); } }
      // light comes over the torn cloth from behind
      if (tear > 0) { x.save(); x.globalCompositeOperation = 'lighter'; glow(x, cx, H * clamp(tear * .45, 0, .4), H * .75 * clamp(tear), GOLD, .42 * clamp(tear) * (1 - flood)); x.restore(); }
      if (cross > 0) { // the cross, as light through the cloth
        const ch = H * (tall ? .38 : .43), cy = H * (tall ? .095 : .06), arm = ch * .3, ay = cy + ch * .3, w = ch * .034; x.save(); x.globalCompositeOperation = 'lighter';
        glow(x, cx, ay, ch * .95, '#F2A64B', .4 * cross); for (let n = 0; n < 16; n++) { const k = 1 + Math.pow((15 - n) / 15, 1.8) * 8, a = n === 15 ? .72 : .012 + .055 * Math.pow(n / 15, 2.2); x.fillStyle = rgba(k > 1 ? '#FFBE62' : '#FFF1CE', a * cross); const q = w * k; x.beginPath(); x.roundRect ? x.roundRect(cx - q / 2, cy - (q - w) / 2, q, ch + q - w, q / 3) : x.rect(cx - q / 2, cy, q, ch); x.fill(); x.beginPath(); x.roundRect ? x.roundRect(cx - arm - (q - w) / 2, ay - q / 2, arm * 2 + q - w, q, q / 3) : x.rect(cx - arm, ay - q / 2, arm * 2, q); x.fill(); } x.restore();
      }
      if (flood > 0) { x.globalAlpha = flood; x.fillStyle = bg; x.fillRect(0, 0, W, H); glow(x, cx, H * .34, max(W, H) * .5, '#FFFFFF', 1); x.globalAlpha = 1; }
    };
    return { size, draw, get cloth() { return cloth; } };
  };

  /* ---------- People, and the light that comes to live in them ---------- */
  const crowd = () => {
    let W, H, all;
    const bust = (x, s, kind, c, hair) => {
      x.fillStyle = c; x.beginPath(); x.moveTo(-s * .62, s * 4); x.lineTo(-s * .62, s * 1.3); x.bezierCurveTo(-s * .64, s * .62, -s * .5, s * .5, -s * .17, s * .4); x.lineTo(-s * .14, s * .16); x.lineTo(s * .14, s * .16); x.lineTo(s * .17, s * .4); x.bezierCurveTo(s * .5, s * .5, s * .64, s * .62, s * .62, s * 1.3); x.lineTo(s * .62, s * 4); x.fill();
      x.beginPath(); x.ellipse(0, 0, s * .25, s * .31, 0, 0, TAU); x.fill(); x.fillStyle = hair;
      if (kind === 0) { x.beginPath(); x.ellipse(0, -s * .1, s * .36, s * .37, 0, 0, TAU); x.fill(); }                                                        // afro
      else if (kind === 1) { x.beginPath(); x.ellipse(0, -s * .06, s * .27, s * .3, 0, 0, TAU); x.fill(); x.beginPath(); x.arc(0, -s * .42, s * .13, 0, TAU); x.fill(); } // bun
      else if (kind === 2) { x.beginPath(); x.moveTo(-s * .27, s * .02); x.bezierCurveTo(-s * .44, -s * .5, -s * .1, -s * .62, s * .12, -s * .52); x.bezierCurveTo(s * .42, -s * .46, s * .34, -s * .1, s * .27, s * .02); x.fill(); } // doek
      else if (kind === 4) { x.beginPath(); x.moveTo(-s * .33, s * .56); x.bezierCurveTo(-s * .36, s * .1, -s * .38, -s * .42, 0, -s * .42); x.bezierCurveTo(s * .38, -s * .42, s * .36, s * .1, s * .33, s * .56); x.fill(); } // long
    };
    const size = (w, h) => { W = w; H = h; const r = rng(44), rows = 3; all = []; for (let q = 0; q < rows; q++) { const s = h * lerp(.2, .32, q / (rows - 1)) * (w < 600 ? .82 : 1), n = Math.ceil(w / (s * 1.08)) + 1; for (let i = 0; i < n; i++) { const px = (i + (q % 2 ? .1 : .6)) * s * 1.08 - s * .3 + (r() - .5) * s * .25, py = h * (.3 + q * .2) + (r() - .5) * s * .4 + (r() < .14 ? s * .5 : 0); all.push({ x: px, y: py, s: s * lerp(.88, 1.06, r()), q, k: Math.floor(r() * 6), d: hypot(px - w / 2, (py - h * .62) * 1.4) / w, c: r() }); } } };
    const draw = (x, p, t) => {
      x.clearRect(0, 0, W, H); const reach = ease(p, .1, .8) * .75;
      all.forEach((m, i) => { const on = clamp((reach - m.d) * 9), far = (2 - m.q) * .2, body = mix(mix('#A7A29B', CREAM, far), mix(['#24344F', '#2F4468', '#1C2A3F', '#33415C'][m.c * 4 | 0], CREAM, far), on), hair = body;
        x.save(); x.translate(m.x, m.y); bust(x, m.s, m.k, body, hair);
        if (on > 0) { const f = 1 + .08 * sin(t * 3 + i * 1.9), y = m.s * .92; glow(x, 0, y, m.s * .62 * on * f, '#FFB13D', .85 * on); glow(x, 0, y, m.s * .24 * on * f, '#FFF8E0', 1 * on); }
        x.restore(); });
      const g = x.createLinearGradient(0, H * .8, 0, H); g.addColorStop(0, rgba(CREAM, 0)); g.addColorStop(1, CREAM); x.fillStyle = g; x.fillRect(0, H * .8, W, H * .2);
    };
    return { size, draw };
  };

  /* ---------- Each scene as a function of p ---------- */
  const SCENES = {
    garden(act) {
      const G = garden(), dusk = act.querySelector('.dusk'); let W, H, off, octx;
      return {
        size(w, h) { W = w; H = h; G.size(w, h); off = document.createElement('canvas'); off.width = round(w * DPR * .6); off.height = round(h * DPR * .6); octx = off.getContext('2d'); },
        draw(x, p, t) {
          // the order of Genesis 2 and 3: given, commanded, taken, hidden, called, told the cost
          const fall = ease(p, .34, .366), spread = clamp((p - .364) / .066), night = ease(p, .445, .525), curse = ease(p, .655, .705), dark = ease(p, .925, .97), step = clamp((p + .1) / .5), F = G.F, fx = F.x, fy = lerp(F.y0, F.y1, fall * fall), hide = ease(p, .435, .47);
          const grey = (c, a) => G.draw(c, 'grey', { g: 1, t, step, hide });
          if (curse < 1) {
            if (spread < 1) G.draw(x, 'day', { g: clamp((p + .1) / .2), near: ease(p, .04, .16) * (1 - fall), eve: ease(p, .165, .185), t, noFruit: p > .335, step });
            if (p > .335 && spread < .4) redFruit(x, fx, fy, F.r);
            if (spread >= 1) { if (night < 1) grey(x); }
            else if (spread > 0) { // the colour goes out of everything, starting where the fruit fell
              const k = off.width / W; octx.setTransform(k, 0, 0, k, 0, 0); octx.globalCompositeOperation = 'source-over'; grey(octx); const R = spread * hypot(W, H) * 1.15, m = octx.createRadialGradient(fx, G.gy, R * .72, fx, G.gy, R); m.addColorStop(0, '#000'); m.addColorStop(1, 'rgba(0,0,0,0)'); octx.globalCompositeOperation = 'destination-in'; octx.fillStyle = m; octx.fillRect(0, 0, W, H); x.drawImage(off, 0, 0, W, H);
            }
            if (night > 0) { x.globalAlpha = 1; const k = off.width / W; if (night < 1) { octx.setTransform(k, 0, 0, k, 0, 0); octx.globalCompositeOperation = 'source-over'; G.draw(octx, 'night', { g: 1, look: ease(p, .49, .63), t, step }); x.globalAlpha = night; x.drawImage(off, 0, 0, W, H); x.globalAlpha = 1; } else G.draw(x, 'night', { g: 1, look: ease(p, .49, .63), t, step }); }
          }
          if (curse > 0) { const k = off.width / W; if (curse < 1) { octx.setTransform(k, 0, 0, k, 0, 0); octx.globalCompositeOperation = 'source-over'; G.draw(octx, 'ash', { g: 1, t, step }); x.globalAlpha = curse; x.drawImage(off, 0, 0, W, H); x.globalAlpha = 1; } else if (dark < 1) G.draw(x, 'ash', { g: 1, t, step }); }
          if (p > .66 && p < .86) { const r = rng(6), c = ['#7C7E84', '#9A9894', '#5E636D', '#8B8C90']; for (let i = 0; i < 64; i++) { const s = r(), f = clamp((p - .66 - s * .07) / .11) * lerp(.7, 1.2, r()); if (f <= 0 || f >= 1.15) continue; const px = r() * W + sin(f * 7 + i) * 24, py = lerp(H * lerp(.1, .55, r()), G.gy + H * .12, f); x.globalAlpha = 1 - clamp((f - .9) * 5); leaf(x, px, py, f * 9 + i, G.U * .013, c[i % 4]); } x.globalAlpha = 1; }
          if (dark > 0) { x.globalAlpha = dark; x.fillStyle = INK; x.fillRect(0, 0, W, H); x.globalAlpha = 1; }
          if (dusk) dusk.style.setProperty('--n', night > .42 ? 1 : 0);
          if (act.classList.contains('live')) { const n = dark > .5 || (night > .5 && curse < .5), a = spread > .5; act.style.backgroundColor = n ? (dark > .5 ? INK : '#030508') : a ? '#383F4C' : '#0B2A25'; act.sky = n ? INK : a ? ASH : CREAM; }
        }
      };
    },
    tent(act) {
      const M = mountain(), V = veil(); let W, H, tall, ark, ctx;
      /* The tabernacle is filmed: stills of Davar's 3D model, relit at night, in assets/tabernacle. a, b: when a shot is on. d: how far the camera
         stands from what it looks at, first and last frame, so any frame can stand in for its neighbours by growing a little. c: what it looks at. */
      const SHOTS = [{ k: 'camp', a: .1, b: .28, d: [212.9, 194.1], c: [.64, .5], n: 8 }, { k: 'gate', a: .279, b: .334, d: [33.1, 22.7], c: [.67, .5], f: [.67, .3], n: 12 }, { k: 'altar', a: .334, b: .4, d: [24.8, 21], c: [.66, .5], f: [.71, .55], n: 12 }, { k: 'basin', a: .4, b: .466, d: [13.4, 11.3], c: [.67, .5], f: [.62, .3], n: 12 }, { k: 'lamp', a: .466, b: .527, d: [8.2, 6.5], c: [.67, .5], f: [.6, .55], n: 12 }, { k: 'bread', a: .527, b: .571, d: [6.7, 5.1], c: [.67, .5], f: [.68, .55], n: 12 }, { k: 'incense', a: .571, b: .64, d: [8.4, 6.5], c: [.68, .5], f: [.68, .6], n: 12 }];
      const HZ = { d: [.5421, .5721], m: [.7672, .7758] }, TOP = { d: .5294, m: .7547 }, got = {}, net = navigator.connection || {}, thin = net.saveData || /2g|3g/.test(net.effectiveType || '');
      const load = s => { const w = tall ? 'm' : 'd', key = w + s.k; if (got[key]) return; got[key] = 1; (s.k === 'camp' ? ['-empty', '-dark', '-lit'] : ['']).forEach(v => { const set = got[w + v + '-' + s.k] = [], order = [s.n >> 1, 0, s.n - 1]; for (let i = 1; i < s.n - 1; i++) if (i !== s.n >> 1) order.push(i); order.slice(0, thin ? 1 : 99).forEach(i => { const m = new Image(); m.onload = () => { set[i] = m; live.forEach(l => { if (l.act === act) l.last = -9; }); wake(); }; m.src = `assets/tabernacle/${w}${v}-${s.k}-${String(i).padStart(2, '0')}.webp`; }); }); };
      const near = (set, i, n) => { if (!set) return -1; for (let k = 0; k < n; k++) { if (set[i - k]) return i - k; if (set[i + k]) return i + k; } return -1; };
      const frame12 = (s, v, k) => { const w = tall ? 'm' : 'd', set = got[w + v + '-' + s.k], at = k * (s.n - 1), i = near(set, Math.floor(at + .001), s.n); if (i < 0) return false; const im = set[i], z = max(1, Math.pow(s.d[0] / s.d[1], (at - i) / (s.n - 1))), c = tall ? [.5, s.k === 'camp' || s.k === 'gate' || s.k === 'altar' || s.k === 'bread' ? .7 : .67] : s.c, r = max(W / im.naturalWidth, H / im.naturalHeight), iw = im.naturalWidth * r, ih = im.naturalHeight * r, ox = (W - iw) / 2 + iw * c[0], oy = (H - ih) / 2 + ih * c[1]; ctx.drawImage(im, ox - iw * c[0] * z, oy - ih * c[1] * z, iw * z, ih * z); return true; };
      /* the camp is only the ground: everything above the horizon is painted */
      const camp = (v, k, dy) => { const w = tall ? 'm' : 'd', set = got[w + '-' + v + '-camp'], at = k * 7, i = near(set, Math.floor(at + .001), 8); if (i < 0) return; const im = set[i], hz = HZ[w], h0 = lerp(hz[0], hz[1], i / 7), h1 = lerp(hz[0], hz[1], k), z = max(1, Math.pow(212.9 / 194.1, (at - i) / 7)), full = im.naturalHeight / (1 - TOP[w]), sc = max(W / im.naturalWidth, H / full), iw = im.naturalWidth * sc * z, ih = im.naturalHeight * sc * z, cx = tall ? .5 : .64; ctx.drawImage(im, W * cx - iw * cx, H * h1 - (h0 - TOP[w]) * full * sc * z + dy, iw, ih + 1); };
      const END = .64; // from here on, the veil fills the screen
      const size = (w, h) => {
        W = w; H = h; tall = w < h * .8; M.size(w, h); V.size(w, h);
        const aw = min(w, h) * (tall ? .74 : .52); ark = later(() => { const c = soft(560, 560, 3, (x, s) => { x.fillStyle = '#05040E'; x.fillRect(s * .27, s * .62, s * .46, s * .2); x.fillRect(s * .25, s * .595, s * .5, s * .035); x.fillRect(s * .06, s * .735, s * .88, s * .018); x.fillRect(s * .3, s * .82, s * .03, s * .035); x.fillRect(s * .67, s * .82, s * .03, s * .035); for (const m of [-1, 1]) { x.beginPath(); x.moveTo(s * (.5 + m * .2), s * .6); x.bezierCurveTo(s * (.5 + m * .27), s * .5, s * (.5 + m * .25), s * .42, s * (.5 + m * .2), s * .4); x.bezierCurveTo(s * (.5 + m * .16), s * .42, s * (.5 + m * .15), s * .52, s * (.5 + m * .13), s * .6); x.fill(); for (let f = 0; f < 5; f++) { x.beginPath(); x.moveTo(s * (.5 + m * .21), s * (.46 + f * .016)); x.quadraticCurveTo(s * (.5 + m * (.2 - f * .012)), s * (.27 + f * .03), s * (.5 + m * (.02 + f * .024)), s * (.3 + f * .036)); x.quadraticCurveTo(s * (.5 + m * (.12 + f * .012)), s * (.37 + f * .026), s * (.5 + m * .17), s * (.52 + f * .01)); x.fill(); } } }); c.w = c.h = aw; return c; });
      };
      const shadow = (x, a, t) => { if (a <= 0) return; const im = ark(), s = im.w, cx = W / 2, cy = H * (tall ? .7 : .57); x.save(); x.globalCompositeOperation = 'lighter'; glow(x, cx, cy, s * 1.05, '#F0A648', .85 * a * (1 + .04 * sin(t * 1.3))); glow(x, cx, cy - s * .08, s * .5, '#FFE3A8', .7 * a); x.restore(); x.save(); x.globalAlpha = .95 * a; x.imageSmoothingQuality = 'high'; x.drawImage(im, cx - s / 2, cy - s * .58, s, s); x.restore(); };
      const draw = (x, p, t) => { ctx = x;
        if (p < END) {
          const pan = ease(p, .092, .15), rise = ease(p, .1, .152), built = ease(p, .15, .178), glory = ease(p, .18, .216), colour = ease(p, .612, .638), hz = tall ? HZ.m : HZ.d;
          SHOTS.forEach(s => p > s.a - .13 && p < s.b + .02 && load(s));
          if (p < .29) {
            // the painted mountain draws back, and the filmed camp comes to lie in front of it
            const c = clamp((p - .1) / .18), hy = H * lerp(hz[0], hz[1], c) + (1 - rise) * H * .5, cam = SHOTS[0], tx = W * (tall ? .44 : .614), from = M.draw(x, { down: ease(p, .004, .07), pan, gone: glory, hor: H * lerp(hz[0], hz[1], c) - H * .012, cx: lerp(W * (tall ? .5 : .69), tx, pan) }, t);
            if (rise > 0) {
              x.fillStyle = '#0A0F1A'; x.fillRect(0, hy, W, H - hy + 2); const y = (1 - rise) * H * .5; x.globalAlpha = rise; camp('empty', c, y); if (built > 0) { x.globalAlpha = built; camp('dark', c, y); } if (glory > 0) { x.globalAlpha = glory; camp('lit', c, y); } x.globalAlpha = 1;
              // the glory leaves the mountain and stands over the tent, and the camp lights up when it arrives (Exodus 40:34-38)
              if (glory > 0) { const ty = hy + H * .012, q = H * (tall ? .07 : .1), gx = lerp(from[0], tx, glory), gy = lerp(from[1], ty - q * 1.9, glory); x.save(); x.globalCompositeOperation = 'lighter'; glow(x, gx, gy, q * 5, '#E9973F', .5 * glory); glow(x, tx, ty, q * 2.6, '#FFC476', .5 * glory); x.save(); x.beginPath(); x.rect(0, 0, W, ty + q * .25); x.clip(); x.translate(tx, ty); x.scale(.2, 1); glow(x, 0, 0, q * 6, GOLD, .5 * glory); x.restore(); x.restore(); for (let i = 0; i < 4; i++) cloud(x, gx + sin(t * .25 + i) * q * .06, gy + q * .9 - i * q * .85 * glory, q * lerp(.6, 1.6, i / 3), q * .6, .85 * glory, t + i * 7, .8, 18); }
            }
          } else { x.fillStyle = '#0A0705'; x.fillRect(0, 0, W, H); }
          SHOTS.slice(1).forEach((s, n) => {
            const f0 = n ? .009 : .014, v = ease(p, s.a - f0, s.a + f0); if (v <= 0 || p > s.b + .012) return; x.globalAlpha = v; const ok = frame12(s, '', clamp((p - s.a + f0) / (s.b - s.a + f0))); x.globalAlpha = 1; if (!ok) return;
            const fl = v * (.05 + .035 * sin(t * 5.3) + .025 * sin(t * 9.1)); if (fl > 0) { x.save(); x.globalCompositeOperation = 'lighter'; glow(x, W * (tall ? .5 : s.f[0]), H * (tall ? .6 : s.f[1]), H * .5, '#FFA24A', fl); x.restore(); } // firelight is never still
          });
          { const q = ease(p, .115, .14) * (1 - ease(p, .605, .632)) * .95; if (q > 0) { const g = tall ? x.createLinearGradient(0, 0, 0, H * .62) : x.createLinearGradient(0, 0, W * .62, 0); g.addColorStop(0, rgba('#070A11', .9 * q)); g.addColorStop(tall ? .62 : .5, rgba('#070A11', .72 * q)); g.addColorStop(1, rgba('#070A11', 0)); x.fillStyle = g; x.fillRect(0, 0, W, H); } }
          if (colour > 0) { x.globalAlpha = colour; x.drawImage(V.cloth, 0, 0, W, H); x.globalAlpha = 1; shadow(x, ease(colour, .4, 1), t); }
        } else { const q = (p - END) / (1 - END); V.draw(x, q, t); shadow(x, 1 - ease(q, .015, .1), t); }
        if (act.classList.contains('live')) { const c = p > .915 ? CREAM : p > .625 ? '#0B0C1A' : p > .285 ? '#0A0705' : INK; act.style.backgroundColor = c; act.sky = c; }
      };
      return { size, draw };
    },
    anew(act) { const G = garden(1); let H; return { size(w, h) { H = h; G.size(w, h); }, draw(x, p, t) { G.draw(x, 'anew', { g: clamp((p + .3) / .85), t }); if (act.classList.contains('live')) act.style.backgroundColor = '#0B2A25', act.sky = CREAM; } }; },
    crowd: () => crowd()
  };

  /* ---------- Running it: draw only what's on screen, and only as often as it needs ---------- */
  const live = [];
  const canvasOf = el => { const c = document.createElement('canvas'); c.setAttribute('aria-hidden', 'true'); el.prepend(c); return c; };
  let Q = DPR, slow = 0, prev = 0; // Q: sharpness of the drawing. If a machine can't keep up while scrolling, it drops a little and stays there
  const fit = s => { const w = s.host.clientWidth, h = s.host.clientHeight; if (!w || !h) return; const same = w === s.w && h === s.h; if (same && s.q === Q) return; s.w = w; s.h = h; s.q = Q; s.c.width = round(w * Q); s.c.height = round(h * Q); s.x = s.c.getContext('2d'); s.x.setTransform(Q, 0, 0, Q, 0, 0); if (!same) s.scene.size(w, h); s.last = -9; };

  document.querySelectorAll('[data-scene]').forEach(act => {
    const pinned = act.classList.contains('act') && !reduce && CSS.supports('position', 'sticky'), stage = act.querySelector('.stage') || act;
    if (pinned) act.classList.add('live'); else act.classList.add('still');
    const scene = SCENES[act.dataset.scene](act), views = [...act.querySelectorAll('.view')], make = (host, still) => ({ act, stage, host, scene, w: 0, h: 0, pinned, still, last: -9 });
    if (!pinned && views.length > 1) { const size = scene.size; let w0, h0; scene.size = (w, h) => { if (w !== w0 || h !== h0) size(w0 = w, h0 = h); }; views.slice(1).forEach(v => { const s = make(v, +v.dataset.p); s.c = canvasOf(v); live.push(s); }); }
    const s = make(views[0] || stage, +(act.dataset.still || .5));
    s.c = canvasOf(s.host);
    if (pinned) s.beats = [...act.querySelectorAll('.beat')].map(el => {
      const [a, b] = el.dataset.at.split(' ').map(Number), words = [];
      el.querySelectorAll('.vs').forEach(v => { const walk = document.createTreeWalker(v, NodeFilter.SHOW_TEXT), nodes = []; while (walk.nextNode()) nodes.push(walk.currentNode); nodes.forEach(n => { const f = document.createDocumentFragment(); n.data.split(/(\s+)/).forEach(q => { if (!q.trim()) return f.append(q); const w = document.createElement('span'); w.className = 'w'; w.textContent = q; f.append(w); words.push(w); }); n.replaceWith(f); }); });
      return { el, a, b, words, steps: [...el.querySelectorAll('[data-step]')] };
    });
    if (pinned) { s.edge = document.createElement('i'); s.edge.className = 'edge'; act.prepend(s.edge); }
    if (act.querySelector('[data-bars]') && pinned) s.bars = bars(act, stage);
    live.push(s);
  });

  function bars(act, stage) { // the prison: bars fall over the words, hold, then part (they scroll, they aren't pinned: see flow.css)
    const box = document.createElement('div'); box.className = 'bars'; box.setAttribute('aria-hidden', 'true');
    const n = innerWidth < 700 ? 6 : 10, all = Array.from({ length: n }, (_, i) => { const b = document.createElement('i'); b.style.left = (i + .5) / n * 100 + '%'; box.append(b); return b; });
    act.append(box);
    return (p, r) => { const open = ease(p, .935, .985), reach = innerHeight + 160; box.style.visibility = p < .82 || open === 1 ? 'hidden' : 'visible';
      all.forEach((b, i) => { const late = ((i * 7) % n) / n * .035, x = (i + .5) / n, away = i < n / 2 ? -x - .08 : 1 - x + .04, fall = ease(p, .835 + late * .7, .88 + late * .7), y = fall === 0 ? -r.height - 40 : fall === 1 ? 0 : min(0, -r.height - r.top + fall * reach); b.style.transform = `translate3d(${(away * open * innerWidth).toFixed(1)}px,${y.toFixed(1)}px,0)`; }); };
  }

  const words = (s, p) => s.beats.forEach(({ el, a, b, words, steps }) => {
    const f = min(.03, (b - a) * .22), i = a <= 0 ? 1 : ease(p, a, a + f), o = b >= 1 ? 0 : ease(p, b - f, b), v = i * (1 - o);
    el.style.opacity = v.toFixed(3); el.style.visibility = v < .004 ? 'hidden' : ''; el.style.transform = `translate3d(0,${((1 - i) * 26 - o * 26).toFixed(1)}px,0)`;
    const start = a <= 0 ? -.06 : a, k = (p - start) / ((b - start) * .5); words.forEach((w, n) => w.classList.toggle('lit', k * words.length > n + .5));
    steps.forEach((q, n) => q.classList.toggle('lit', (p - a) / (b - a) > .1 + n * .19));
  });

  const idle = window.requestIdleCallback ? f => requestIdleCallback(f, { timeout: 1500 }) : f => setTimeout(f, 60);
  const prep = () => { const s = live.find(l => !l.w && l.host.clientWidth); if (s) { fit(s); return idle(prep); } const j = jobs.shift(); if (j) { j(); idle(prep); } };
  if (document.readyState === 'complete') idle(prep); else addEventListener('load', () => idle(prep), { once: true });

  let raf = 0, tick = 0, stir = 0;
  const seen = new Set();
  const frame = now => {
    raf = 0; let any = false, went = false; const t = reduce ? 3 : now / 1000;
    seen.forEach(s => {
      fit(s); if (!s.w) return; const r = s.act.getBoundingClientRect(), vh = s.pinned ? s.stage.offsetHeight : innerHeight;
      const p = reduce ? s.still : s.pinned ? -r.top / (r.height - vh) : clamp((vh - s.host.getBoundingClientRect().top) / (vh * .9)), moved = abs(p - s.last) > .00002;
      any = true; if (s.pinned) { words(s, p); s.bars && s.bars(p, r); }
      if (moved) stir = now; if (!moved && (reduce || now - (s.drew || 0) < (now - stir < 4000 ? 30 : 62))) return; s.drew = now; // standing still: a slow flicker is plenty, and kinder to a battery
      went = went || moved; s.last = p; s.scene.draw(s.x, s.pinned ? clamp(p, -.2, 1) : p, t);
      if (s.edge && s.act.sky) { s.edge.style.backgroundColor = s.act.sky; s.edge.style.transform = `translate3d(0,${(clamp(-r.top, 0, r.height - vh) - vh * .5).toFixed(1)}px,0)`; }
    });
    if (!(tick % 8)) tone();
    if (went) { const d = now - prev; slow = d > 24 && d < 200 ? slow + 1 : max(0, slow - 1.5); if (slow > 24 && Q > 1.25) { Q = Q > 1.6 ? 1.5 : 1.25; slow = 0; } } prev = now;
    tick++; if (any && !reduce && !document.hidden && now - stir < 25000) raf = requestAnimationFrame(frame); // nobody's here: rest until they are
  };
  const wake = () => { if (!raf) raf = requestAnimationFrame(frame); };
  if ('IntersectionObserver' in window) { const io = new IntersectionObserver(es => { es.forEach(e => live.forEach(s => { if (s.act === e.target) e.isIntersecting ? seen.add(s) : seen.delete(s); })); wake(); }, { rootMargin: '30% 0px' }); new Set(live.map(s => s.act)).forEach(a => io.observe(a)); } else live.forEach(s => seen.add(s));
  addEventListener('resize', () => { seen.forEach(s => s.last = -9); wake(); }, { passive: true }); addEventListener('scroll', wake, { passive: true }); document.addEventListener('visibilitychange', () => { stir = performance.now(); wake(); }); ['pointermove', 'touchstart', 'keydown'].forEach(e => addEventListener(e, () => { stir = performance.now(); wake(); }, { passive: true })); wake();

  /* Safari fills the strips behind its status and address bars with the page's own background, so that follows the scene */
  const tones = [...document.querySelectorAll('main > .act, main > .ink')];
  let was = '', tq = 0;
  const tone = () => { tq = 0; const m = innerHeight / 2, s = tones.find(e => { const r = e.getBoundingClientRect(); return r.top <= m && r.bottom > m; }), c = s ? s.sky || s.style.backgroundColor || getComputedStyle(s).backgroundColor : ''; if (c !== was) document.body.style.backgroundColor = was = c; };
  addEventListener('scroll', () => { tq = tq || requestAnimationFrame(tone); }, { passive: true }); setTimeout(tone, 300);

  /* ---------- "He never stopped coming": one line of light, from stop to stop ---------- */
  const trail = document.querySelector('.trail');
  if (trail) {
    const list = [...trail.querySelectorAll('li')], NS = 'http://www.w3.org/2000/svg', svg = document.createElementNS(NS, 'svg'), base = document.createElementNS(NS, 'path'), path = document.createElementNS(NS, 'path'), dot = document.createElement('i');
    svg.setAttribute('aria-hidden', 'true'); svg.classList.add('thread'); base.setAttribute('class', 'base'); svg.append(base, path); dot.className = 'spark'; trail.prepend(svg, dot); let len = 0, marks = [];
    const lay = () => {
      const R = trail.getBoundingClientRect(), pts = list.map(li => { const r = li.querySelector('svg').getBoundingClientRect(); return [r.left - R.left + r.width / 2, r.top - R.top + r.height * .62]; });
      const all = [[R.width / 2, 0], ...pts, [R.width / 2, R.height]]; svg.setAttribute('viewBox', `0 0 ${R.width} ${R.height}`);
      const d = all.map(([x, y], i) => { if (!i) return `M${x} ${y}`; const [a, b] = all[i - 1], m = (y - b) * .5; return `C${a} ${b + m} ${x} ${y - m} ${x} ${y}`; }).join(''); base.setAttribute('d', d); path.setAttribute('d', d); len = path.getTotalLength(); path.style.strokeDasharray = len; marks = pts.map(p => p[1]); go();
    };
    const go = () => {
      const R = trail.getBoundingClientRect(), y = reduce ? R.height : clamp(innerHeight * .66 - R.top, 0, R.height); let a = 0, b = len; if (!len) return; for (let i = 0; i < 14; i++) { const m = (a + b) / 2; path.getPointAtLength(m).y < y ? a = m : b = m; } // the line only ever goes down, so its height finds the length
      const q = path.getPointAtLength(a); path.style.strokeDashoffset = len - a; dot.style.transform = `translate(${q.x}px,${q.y}px)`; dot.style.opacity = y > 4 && y < R.height - 4 ? 1 : 0; list.forEach((li, i) => li.classList.toggle('lit', y >= marks[i] - 30));
    };
    let q = 0; addEventListener('scroll', () => { q = q || requestAnimationFrame(() => { q = 0; const r = trail.getBoundingClientRect(); if (r.bottom > -200 && r.top < innerHeight + 200) go(); }); }, { passive: true });
    new ResizeObserver(lay).observe(trail);
  }

  /* ---------- "Keep scrolling": nobody should have to guess that the story moves when they do ---------- */
  const last = document.querySelector('[data-scene="anew"]');
  if (last) {
    const cue = document.createElement('button'), top = el => el.getBoundingClientRect().top + scrollY; cue.type = 'button'; cue.className = 'cue';
    cue.innerHTML = '<svg viewBox="0 0 38 38" aria-hidden="true"><circle cx="19" cy="19" r="16.5"/><circle class="done" cx="19" cy="19" r="16.5" pathLength="100" stroke-dasharray="100" stroke-dashoffset="100"/><path d="M19 11.5v14M13 20l6 6 6-6"/></svg><span></span>';
    const word = cue.querySelector('span'), done = cue.querySelector('.done'); document.body.append(cue);
    let quiet = 0, glide = 0, q = 0;
    /* where each part of the story has finished speaking */
    const stops = () => { const out = []; live.forEach(s => { if (!s.pinned) return; const y = top(s.act), h = s.act.offsetHeight - s.stage.offsetHeight; s.beats.forEach(b => out.push(y + h * clamp(b.b >= 1 ? lerp(b.a, 1, .86) : lerp(max(b.a, 0), b.b, .66)))); });
      document.querySelectorAll('.came .part-h, .trail li, .within .part-in, .load').forEach(el => { const h = el.offsetHeight; out.push(top(el) - (el.matches('.load') ? 0 : max(24, (innerHeight - h) / 2))); }); return out.sort((a, b) => a - b); };
    const end = () => top(last) + last.offsetHeight - innerHeight * .9;
    const paint = () => {
      q = 0; const y = scrollY, on = y < end() && !document.querySelector('dialog[open]'); cue.classList.toggle('on', on); cue.classList.remove('speak'); clearTimeout(quiet); if (!on) return;
      done.style.strokeDashoffset = 100 - 100 * clamp(y / end()); const first = y < innerHeight * .5; word.textContent = first ? 'Scroll to begin' : 'Keep scrolling'; cue.setAttribute('aria-label', first ? 'Begin the story' : 'Go to the next part of the story');
      if (!glide) quiet = setTimeout(() => cue.classList.add('speak'), first ? 900 : 1600);
    };
    const halt = () => { cancelAnimationFrame(glide); glide = 0; };
    cue.addEventListener('click', () => {
      halt(); const from = scrollY, to = stops().find(s => s > from + innerHeight * .12); if (to === undefined) return; if (reduce) return scrollTo({ top: to, behavior: 'instant' });
      const time = clamp((to - from) / innerHeight * 1500, 1100, 4200); let t0 = 0; // slow enough to watch what happens on the way
      const go = now => { t0 = t0 || now; const k = clamp((now - t0) / time); scrollTo({ top: from + (to - from) * (k * k * (3 - 2 * k)), behavior: 'instant' }); glide = k < 1 ? requestAnimationFrame(go) : 0; if (!glide) paint(); }; glide = requestAnimationFrame(go);
    });
    ['wheel', 'touchstart', 'keydown', 'mousedown'].forEach(e => addEventListener(e, ev => { if (glide && !(ev.target.closest && ev.target.closest('.cue'))) halt(); }, { passive: true }));
    addEventListener('scroll', () => { q = q || requestAnimationFrame(paint); }, { passive: true }); addEventListener('resize', () => { q = q || requestAnimationFrame(paint); }, { passive: true }); paint();
  }

  /* ---------- "What are you carrying?" ---------- */
  const load = document.querySelector('[data-load]');
  if (load) { load.classList.add('on'); const li = [...load.querySelectorAll('li')], pick = i => li.forEach((l, n) => { l.classList.toggle('open', n === i); l.querySelector('button').setAttribute('aria-expanded', n === i); }); li.forEach((l, i) => l.querySelector('button').addEventListener('click', () => pick(i))); pick(0); }
})();
