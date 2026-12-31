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

  const smoke = (x, cx, cy, s, t, a, c = '#C9CBE0') => { x.save(); const im = tint2(c); for (let i = 0; i < 26; i++) { const u = (i / 26 + t * .055) % 1, q = s * lerp(.12, .95, u); x.globalAlpha = a * .2 * sin(u * Math.PI); x.drawImage(im, cx + sin(u * 6.5 - t * .5) * s * .24 * u + sin(u * 15 - t * .8) * s * .05 - q / 2, cy - u * s * 2.7 - q / 2, q, q); } x.restore(); };
  const tints = {}, tint2 = c => tints[c] || (tints[c] = tint(c));

  /* Hangings: blue, purple and scarlet, with folds. wings: the cherubim woven into the veil and the ceiling, no faces */
  const hanging = (w, h, o = {}) => sheet(w, h, x => {
    const c = ['#22358C', '#45288A', '#7A2150', '#942A3A', '#54267C', '#2A3D9C'], n = o.n || 6, g = x.createLinearGradient(0, 0, w, 0); for (let i = 0; i <= n; i++) g.addColorStop(i / n, c[(i + (o.k || 0)) % 6]); x.fillStyle = g; x.fillRect(0, 0, w, h);
    x.strokeStyle = '#D9A441'; x.fillStyle = '#D9A441'; for (const b of [.05, .075, .9, .925]) { x.globalAlpha = .7; x.lineWidth = max(1, h * .005); x.beginPath(); x.moveTo(0, h * b); x.lineTo(w, h * b); x.stroke(); }
    x.globalAlpha = .6; const d = h * .05; for (const b of [.0625, .9125]) for (let i = 0; i < w / d; i++) { const px = (i + .5) * d, py = h * b; x.beginPath(); x.moveTo(px, py - d * .2); x.lineTo(px + d * .2, py); x.lineTo(px, py + d * .2); x.lineTo(px - d * .2, py); x.fill(); }
    x.globalAlpha = 1; const r = rng(o.seed || 5), fw = w / (o.folds || 16); let px = 0; while (px < w) { const q = fw * lerp(.65, 1.4, r()), f = x.createLinearGradient(px, 0, px + q, 0); f.addColorStop(0, 'rgba(3,4,12,.66)'); f.addColorStop(.3, 'rgba(3,4,12,.1)'); f.addColorStop(.5, 'rgba(255,236,205,.24)'); f.addColorStop(.74, 'rgba(3,4,12,.12)'); f.addColorStop(1, 'rgba(3,4,12,.62)'); x.fillStyle = f; x.fillRect(px, 0, q + 1, h); px += q; }
    const v = x.createLinearGradient(0, 0, 0, h); v.addColorStop(0, 'rgba(5,6,14,.42)'); v.addColorStop(.25, 'rgba(5,6,14,0)'); v.addColorStop(1, 'rgba(5,6,14,.5)'); x.fillStyle = v; x.fillRect(0, 0, w, h);
  });

  /* ---------- The tabernacle, from the inside. You walk in along its middle, from the gate in the east to the veil in the west. ----------
     Exodus 25 to 27, in cubits: court 100 x 50 with walls 5 high, tent 30 x 10 x 10. u is how far east you stand (gate 50, tent door 0,
     veil -20), v is left or right (south is left), y is up. The furniture is drawn a little larger than life. */
  const metal = (x, x0, x1, c) => { const g = x.createLinearGradient(x0, 0, x1, 0); c.forEach((q, i) => g.addColorStop(i / (c.length - 1), q)); return g; };
  const GOLDS = ['#4A2A0C', '#A8701F', '#F2C566', '#FFF0B8', '#D9992F', '#7A4A14', '#B47A26'], BRASS = ['#2A140A', '#7A4424', '#C98550', '#F0BE86', '#9A5A30', '#4A2614', '#7E4726'];
  const EMBER = tint('#D8481C');
  /* Fire: soft tongues of light, the same way the mountain burns */
  const fire = (x, cx, cy, s, t, a = 1) => {
    if (a <= 0) return; const r = rng(3); x.save(); x.globalCompositeOperation = 'lighter'; glow(x, cx, cy - s * .5, s * 3.1, '#E8812E', .3 * a);
    x.beginPath(); x.rect(cx - s * 6, cy - s * 8, s * 12, s * 8.04); x.clip(); glow(x, cx, cy, s * 1.25, '#FF9A3D', .5 * a);
    for (let i = 0; i < 120; i++) { const sp = lerp(.38, .8, r()), u = (r() + t * sp) % 1, o = (i % 9 - 4) / 4 + (r() - .5) * .3, h = lerp(1.1, 2.05, r()) * (1 - abs(o) * .42) * (1 + .12 * sin(t * 1.7 + i % 9 * 1.9)), px = cx + o * s * .8 * (1 - u * .55) + sin(t * 2.6 + i % 9 * 1.4 + u * 5.2) * s * .13 * u, py = cy + s * .06 - Math.pow(u, .9) * s * h, q = s * lerp(.4, .07, u) * lerp(.7, 1.15, r()); x.globalAlpha = a * (u < .08 ? u * 12 : 1 - u * .85) * .4; x.drawImage(u < .2 ? PUFF.hot : u < .55 ? PUFF.warm : EMBER, px - q * .4, py - q * 1.5, q * .8, q * 2.9); }
    for (let i = 0; i < 18; i++) { const u = (r() + t * lerp(.1, .22, r())) % 1, px = cx + (r() - .5) * s + sin(t * 1.4 + i * 2.1 + u * 6) * s * .5 * u, py = cy - u * s * lerp(2.2, 4.4, r()), q = max(.8, s * .014); x.globalAlpha = a * (1 - u) * .9; x.fillStyle = '#FFC36B'; x.fillRect(px, py, q, q); }
    x.restore();
  };

  /* The furniture. Each is painted once, w by h, standing on the bottom edge. */
  const PAINT = {
    altar: (x, w, h) => { // brass, with its grate of network, rings, staves and four horns (Exodus 27:1-8)
      const y0 = h * .2, bw = w * .8, bx = w * .1; x.fillStyle = metal(x, bx, bx + bw, BRASS); x.fillRect(bx, y0, bw, h - y0);
      const sh = x.createLinearGradient(0, y0, 0, h); sh.addColorStop(0, 'rgba(255,176,92,.55)'); sh.addColorStop(.22, 'rgba(120,58,24,.05)'); sh.addColorStop(1, 'rgba(6,5,10,.82)'); x.fillStyle = sh; x.fillRect(bx, y0, bw, h - y0);
      const r = rng(6); for (let i = 0; i < 520; i++) { const px = bx + r() * bw, py = y0 + r() * (h - y0), q = lerp(1.5, 5, r()) * h / 300; x.fillStyle = r() < .5 ? 'rgba(255,214,160,.10)' : 'rgba(20,8,4,.14)'; x.beginPath(); x.ellipse(px, py, q, q * .7, 0, 0, TAU); x.fill(); }
      const g0 = h * .5, g1 = h * .8; x.fillStyle = 'rgba(8,4,4,.62)'; x.fillRect(bx + bw * .07, g0, bw * .86, g1 - g0); x.save(); x.beginPath(); x.rect(bx + bw * .07, g0, bw * .86, g1 - g0); x.clip(); const em = x.createLinearGradient(0, g0, 0, g1); em.addColorStop(0, 'rgba(255,120,40,.55)'); em.addColorStop(1, 'rgba(120,30,10,.12)'); x.fillStyle = em; x.fillRect(0, g0, w, g1 - g0); x.lineWidth = h * .013; for (const s of [-1, 1]) for (let i = -12; i < 26; i++) { const a = bx + i * bw * .06; x.strokeStyle = s < 0 ? '#5A3018' : '#A86838'; x.beginPath(); x.moveTo(a, s < 0 ? g1 : g0); x.lineTo(a + (g1 - g0), s < 0 ? g0 : g1); x.stroke(); } x.restore();
      const rail = (py, q) => { x.fillStyle = metal(x, bx - w * .02, bx + bw + w * .02, BRASS); x.fillRect(bx - w * .02, py, bw + w * .04, q); x.fillStyle = 'rgba(255,220,170,.5)'; x.fillRect(bx - w * .02, py, bw + w * .04, q * .2); x.fillStyle = 'rgba(0,0,0,.4)'; x.fillRect(bx - w * .02, py + q * .82, bw + w * .04, q * .18); }; rail(y0 - h * .015, h * .065); rail(g0 - h * .035, h * .035); rail(g1, h * .035); rail(h * .95, h * .05);
      for (const s of [0, 1]) { const px = bx + s * bw; x.save(); x.translate(px, y0); x.scale(s ? -1 : 1, 1); const g = x.createLinearGradient(-w * .04, 0, w * .09, 0); ['#3A1C0E', '#C98550', '#FFD9A0', '#7E4726'].forEach((c, i) => g.addColorStop(i / 3, c)); x.fillStyle = g; x.beginPath(); x.moveTo(-w * .022, h * .02); x.bezierCurveTo(-w * .03, -h * .07, -w * .045, -h * .13, -w * .055, -h * .19); x.bezierCurveTo(-w * .01, -h * .15, w * .06, -h * .08, w * .075, h * .02); x.fill(); x.restore();
        x.strokeStyle = '#E3A66C'; x.lineWidth = h * .016; x.beginPath(); x.arc(px + (s ? -1 : 1) * bw * .035, g1 + h * .055, h * .034, 0, TAU); x.stroke(); }
    },
    basin: (x, w, h) => { // polished brass, made from mirrors (Exodus 30:18, 38:8)
      const c = w / 2, bowl = (y, rx, ry) => { x.beginPath(); x.ellipse(c, y, rx, ry, 0, 0, TAU); };
      x.fillStyle = metal(x, w * .2, w * .8, BRASS); x.beginPath(); x.moveTo(c - w * .29, h * .97); x.bezierCurveTo(c - w * .27, h * .86, c - w * .09, h * .87, c - w * .062, h * .74); x.lineTo(c - w * .085, h * .69); x.lineTo(c - w * .055, h * .64); x.lineTo(c - w * .07, h * .5); x.lineTo(c + w * .07, h * .5); x.lineTo(c + w * .055, h * .64); x.lineTo(c + w * .085, h * .69); x.lineTo(c + w * .062, h * .74); x.bezierCurveTo(c + w * .09, h * .87, c + w * .27, h * .86, c + w * .29, h * .97); x.quadraticCurveTo(c, h * 1.03, c - w * .29, h * .97); x.fill();
      x.fillStyle = metal(x, w * .03, w * .97, BRASS); x.beginPath(); x.moveTo(w * .03, h * .2); x.bezierCurveTo(w * .06, h * .46, w * .3, h * .56, c, h * .56); x.bezierCurveTo(w * .7, h * .56, w * .94, h * .46, w * .97, h * .2); x.fill();
      const sh = x.createLinearGradient(0, h * .18, 0, h * .56); sh.addColorStop(0, 'rgba(255,222,176,.35)'); sh.addColorStop(.4, 'rgba(60,24,10,.05)'); sh.addColorStop(1, 'rgba(8,5,8,.72)'); x.fillStyle = sh; x.fill();
      x.strokeStyle = 'rgba(255,232,196,.55)'; x.lineWidth = h * .009; x.beginPath(); x.moveTo(w * .15, h * .33); x.bezierCurveTo(w * .22, h * .46, w * .34, h * .5, w * .44, h * .51); x.stroke();
      bowl(h * .19, w * .485, h * .125); x.fillStyle = metal(x, 0, w, BRASS); x.fill(); bowl(h * .19, w * .445, h * .103); const wt = x.createLinearGradient(0, h * .09, 0, h * .3); wt.addColorStop(0, '#FFE3A4'); wt.addColorStop(.32, '#C98F5A'); wt.addColorStop(.6, '#3B4C76'); wt.addColorStop(1, '#14203A'); x.fillStyle = wt; x.fill();
      x.save(); bowl(h * .19, w * .445, h * .103); x.clip(); for (let i = 1; i < 7; i++) { x.strokeStyle = `rgba(255,240,205,${.34 - i * .045})`; x.lineWidth = h * .006; x.beginPath(); x.ellipse(c + w * .04, h * .185, w * .066 * i, h * .0155 * i, 0, 0, TAU); x.stroke(); } x.restore();
      x.strokeStyle = 'rgba(255,236,200,.8)'; x.lineWidth = h * .008; x.beginPath(); x.ellipse(c, h * .19, w * .485, h * .125, 0, Math.PI * .1, Math.PI * .72); x.stroke();
      for (let i = 0; i < 4; i++) { const y = [.5, .69, .94, .965][i], q = [.076, .092, .28, .292][i]; x.strokeStyle = i % 2 ? 'rgba(20,8,4,.5)' : 'rgba(255,222,176,.65)'; x.lineWidth = h * .01; x.beginPath(); x.moveTo(c - w * q, h * y); x.quadraticCurveTo(c, h * (y + .03), c + w * q, h * y); x.stroke(); }
    },
    lamp: (x, w, h) => { // one piece of beaten gold: a shaft, six branches, and cups like almond blossom (Exodus 25:31-37)
      const c = w / 2, top = h * .1, S = h * .72, tube = (f, q) => { for (const [k, col] of [[1, '#4A2A0C'], [.8, '#B27A26'], [.5, '#EDBB57'], [.18, '#FFF3C4']]) { x.strokeStyle = col; x.lineWidth = q * k; x.save(); x.translate(-q * (1 - k) * .16, -q * (1 - k) * .1); f(); x.stroke(); x.restore(); } }; x.lineCap = 'butt';
      const knob = (px, py, q) => { const g = x.createRadialGradient(px - q * .3, py - q * .3, 0, px, py, q); g.addColorStop(0, '#FFF6D0'); g.addColorStop(.45, '#E2A93F'); g.addColorStop(1, '#5A3410'); x.fillStyle = g; x.beginPath(); x.ellipse(px, py, q, q * .72, 0, 0, TAU); x.fill(); };
      const cup = (px, py, q) => { const g = metal(x, px - q, px + q, GOLDS); x.fillStyle = g; x.beginPath(); x.moveTo(px - q * .25, py + q * .8); x.bezierCurveTo(px - q * .5, py + q * .5, px - q * 1.05, py + q * .3, px - q, py - q * .4); x.quadraticCurveTo(px - q * .5, py - q * .02, px, py - q * .42); x.quadraticCurveTo(px + q * .5, py - q * .02, px + q, py - q * .4); x.bezierCurveTo(px + q * 1.05, py + q * .3, px + q * .5, py + q * .5, px + q * .25, py + q * .8); x.fill(); };
      const q = h * .03; [3, 2, 1].forEach(i => { const R = w * .145 * i; tube(() => { x.beginPath(); x.moveTo(c - R, top + q); x.bezierCurveTo(c - R, top + R * 1.02, c - R * .62, top + h * .1 + R * 1.02, c, top + h * .12 + R * 1.06); x.bezierCurveTo(c + R * .62, top + h * .1 + R * 1.02, c + R, top + R * 1.02, c + R, top + q); }, q * .8);
        for (const s of [-1, 1]) for (const v of [.2, .46, .72]) { const a = 1 - v, bx = a * a * a * R + 3 * a * a * v * R + 3 * a * v * v * R * .62, by = a * a * a * (top + q) + 3 * a * a * v * (top + R * 1.02) + 3 * a * v * v * (top + h * .1 + R * 1.02) + v * v * v * (top + h * .12 + R * 1.06); knob(c + s * bx, by, q * .62); } });
      tube(() => { x.beginPath(); x.moveTo(c, top + q); x.lineTo(c, top + S + h * .1); }, q * 1.1); [1, 2, 3].forEach(i => knob(c, top + h * .12 + w * .145 * i * 1.06, q * 1.05)); knob(c, top + S * .84, q * .9);
      x.fillStyle = metal(x, c - w * .2, c + w * .2, GOLDS); x.beginPath(); x.moveTo(c - q * .6, top + S); x.bezierCurveTo(c - w * .04, h * .9, c - w * .16, h * .9, c - w * .19, h * .985); x.quadraticCurveTo(c, h * 1.01, c + w * .19, h * .985); x.bezierCurveTo(c + w * .16, h * .9, c + w * .04, h * .9, c + q * .6, top + S); x.fill(); x.strokeStyle = 'rgba(255,243,196,.8)'; x.lineWidth = h * .005; x.beginPath(); x.moveTo(c - w * .17, h * .955); x.quadraticCurveTo(c, h * .98, c + w * .17, h * .955); x.stroke();
      [-3, -2, -1, 0, 1, 2, 3].forEach(i => cup(c + i * w * .145, top + q * .3, q * 1.25));
    },
    bread: (x, w, h) => { // overlaid with gold, a crown round about, two rows of six (Exodus 25:23-30, Leviticus 24:5-6)
      const ty = h * .5, th = h * .11, leg = (px, s) => { x.fillStyle = metal(x, px - w * .03, px + w * .03, GOLDS); x.beginPath(); x.moveTo(px - w * .032, ty + th); x.lineTo(px + w * .032, ty + th); x.bezierCurveTo(px + w * .02, h * .75, px + w * .014, h * .85, px + w * .03 + s * w * .01, h * .985); x.lineTo(px - w * .03 + s * w * .01, h * .985); x.bezierCurveTo(px - w * .014, h * .85, px - w * .02, h * .75, px - w * .032, ty + th); x.fill(); };
      x.globalAlpha = .55; leg(w * .24, 0); leg(w * .76, 0); x.globalAlpha = 1; leg(w * .13, -1); leg(w * .87, 1); x.strokeStyle = metal(x, w * .1, w * .9, GOLDS); x.lineWidth = h * .02; x.beginPath(); x.moveTo(w * .13, h * .84); x.lineTo(w * .87, h * .84); x.stroke();
      const g = x.createLinearGradient(0, ty - h * .035, 0, ty + th); g.addColorStop(0, '#FFF0B8'); g.addColorStop(.25, '#E2A93F'); g.addColorStop(1, '#6E4212'); x.fillStyle = '#C98F35'; x.beginPath(); x.moveTo(w * .12, ty - h * .05); x.lineTo(w * .88, ty - h * .05); x.lineTo(w * .93, ty); x.lineTo(w * .07, ty); x.fill(); x.fillStyle = g; x.fillRect(w * .07, ty, w * .86, th);
      x.fillStyle = '#FFE9A6'; for (let i = 0; i < 34; i++) { const px = w * (.082 + i * .02545); x.beginPath(); x.arc(px, ty + h * .006, w * .0095, 0, TAU); x.fill(); } x.strokeStyle = 'rgba(90,50,14,.7)'; x.lineWidth = h * .006; x.beginPath(); for (let i = 0; i <= 60; i++) { const px = w * (.09 + i / 60 * .82); x.lineTo(px, ty + th * (.55 + .16 * sin(i * 1.2))); } x.stroke();
      const r = rng(9); for (const s of [.31, .69]) for (let i = 0; i < 6; i++) { const py = ty - h * .055 - i * h * .062, px = w * s + (r() - .5) * w * .012, rw = w * .148, q = x.createLinearGradient(px - rw, py - h * .04, px + rw * .7, py + h * .035); q.addColorStop(0, '#F6D79B'); q.addColorStop(.45, '#CC8E48'); q.addColorStop(1, '#5E3416'); x.fillStyle = q; x.beginPath(); x.ellipse(px, py, rw, h * .036, 0, 0, TAU); x.fill(); x.strokeStyle = 'rgba(60,28,10,.55)'; x.lineWidth = h * .005; x.beginPath(); x.ellipse(px, py, rw, h * .036, 0, .15, Math.PI - .15); x.stroke(); for (let k = 0; k < 7; k++) { x.fillStyle = `rgba(110,58,22,${.2 + r() * .3})`; x.beginPath(); x.ellipse(px + (r() - .5) * rw * 1.5, py + (r() - .5) * h * .03, w * .012, h * .006, 0, 0, TAU); x.fill(); } }
    },
    incense: (x, w, h) => { // overlaid with pure gold, horns and a crown (Exodus 30:1-3)
      const y0 = h * .13, bx = w * .14, bw = w * .72; x.fillStyle = metal(x, bx, bx + bw, GOLDS); x.fillRect(bx, y0, bw, h - y0); const sh = x.createLinearGradient(0, y0, 0, h); sh.addColorStop(0, 'rgba(255,240,196,.4)'); sh.addColorStop(.3, 'rgba(120,70,16,.04)'); sh.addColorStop(1, 'rgba(18,9,4,.72)'); x.fillStyle = sh; x.fillRect(bx, y0, bw, h - y0);
      const pane = (a, b) => { x.strokeStyle = 'rgba(80,44,10,.75)'; x.lineWidth = w * .02; x.strokeRect(bx + bw * .13, a, bw * .74, b - a); x.strokeStyle = 'rgba(255,238,180,.7)'; x.lineWidth = w * .008; x.strokeRect(bx + bw * .15, a + w * .02, bw * .7, b - a - w * .04); }; pane(h * .28, h * .56); pane(h * .62, h * .88);
      x.strokeStyle = 'rgba(255,238,180,.6)'; x.lineWidth = w * .01; for (let k = 0; k < 7; k++) { const a = -Math.PI / 2 + (k - 3) * .3; x.beginPath(); x.moveTo(w / 2, h * .53); x.quadraticCurveTo(w / 2 + cos(a) * h * .07, h * .44, w / 2 + cos(a) * h * .15, h * .53 + sin(a) * h * .2); x.stroke(); }
      for (const [a, b] of [[y0 - h * .01, .05], [h * .22, .025], [h * .585, .02], [h * .95, .05]]) { x.fillStyle = metal(x, bx - w * .05, bx + bw + w * .05, GOLDS); x.fillRect(bx - w * .05, a, bw + w * .1, h * b); x.fillStyle = 'rgba(255,246,210,.6)'; x.fillRect(bx - w * .05, a, bw + w * .1, h * b * .2); }
      for (const s of [0, 1]) { x.save(); x.translate(bx - w * .05 + s * (bw + w * .1), y0); x.scale(s ? -1 : 1, 1); x.fillStyle = metal(x, 0, w * .14, GOLDS); x.beginPath(); x.moveTo(0, 0); x.quadraticCurveTo(-w * .02, -h * .06, -w * .05, -h * .11); x.quadraticCurveTo(w * .08, -h * .08, w * .14, 0); x.fill(); x.restore(); }
    }
  };

  const court = () => {
    let W, H, tall, F, B, cam, art, gate, door, ceil, camp, dust, sand;
    const size = (w, h) => {
      W = w; H = h; tall = w < h * .8; B = tall ? w * 1.55 : min(w * .9, h * 1.6);
      const px = B / 10, S = { altar: [6.6, 4.1, 17], basin: [4.6, 3.3, 11], lamp: [4.4, 4.5, 10], bread: [3.9, 3.5, 10], incense: [2.05, 3.3, 9] }; art = {};
      for (const k in S) { const [cw, ch, d] = S[k], q = B / d * 1.25; art[k] = { w: cw, h: ch, im: later(() => sheet(cw * q, ch * q, PAINT[k])) }; }
      gate = later(() => hanging(px * 9, px * 2.4, { n: 12, folds: 34, seed: 7 })); door = later(() => hanging(px * 5.5, px * 5.5, { n: 5, k: 1, folds: 15, seed: 9 }));
      ceil = later(() => sheet(256, 512, (x, w, h) => { const c = ['#1E2F7E', '#3E2478', '#6E1E48', '#862636']; for (let i = 0; i < 16; i++) { x.fillStyle = c[i % 4]; x.fillRect(0, i * 32, w, 33); x.fillStyle = 'rgba(217,164,65,.5)'; x.fillRect(0, i * 32, w, 1.5); } x.strokeStyle = 'rgba(226,176,84,.5)'; x.lineWidth = 1.2; for (let j = 0; j < 4; j++) for (const s of [-1, 1]) for (let f = 0; f < 8; f++) { const a = -1.2 + f * .2, y = j * 128 + 74; x.beginPath(); x.moveTo(w / 2 + s * 14, y); x.quadraticCurveTo(w / 2 + s * (40 + f * 6), y - 46 + f * 10, w / 2 + s * cos(a) * 104, y + sin(a) * 58); x.stroke(); } }, 1));
      const r = rng(23); camp = Array.from({ length: tall ? 70 : 120 }, () => { const a = r() * TAU, q = 46 + r() * 95, u = cos(a) * q * 1.25, v = sin(a) * q; return [u, abs(u) < 66 && abs(v) < 34 ? v + (v < 0 ? -40 : 40) : v, lerp(2.4, 4, r()), r(), r() < .5]; }).filter(c => !(c[0] > 40 && abs(c[1]) < 15)).sort((a, b) => a[0] - b[0]);
      sand = Array.from({ length: 260 }, () => [lerp(2, 100, Math.pow(r(), .8)), (r() - .5) * 70, lerp(.8, 3.4, r()), r()]);
      dust = Array.from({ length: 34 }, () => [r(), r(), r(), r()]);
    };
    const P = (u, v, y) => { const d = max(.35, cam.u - u), k = F / d; return [cam.x + (v - cam.v) * k, cam.y - (y - cam.e) * k, k]; };
    const near = u => min(u, cam.u - .5);
    const quad = (x, a, b, c, d, f) => { x.fillStyle = f; x.beginPath(); x.moveTo(a[0], a[1]); x.lineTo(b[0], b[1]); x.lineTo(c[0], c[1]); x.lineTo(d[0], d[1]); x.closePath(); x.fill(); };
    let L = 1, burn = 1;
    /* how much warm light falls on a spot: from the altar's fire and from the glory over the tent */
    const warm = (u, v) => clamp(.06 + .8 * burn * Math.exp(-hypot(u - 27, v) / 13) + .8 * L * Math.exp(-hypot(u + 22, v) / 30));
    const linen = (u, v, k = 1) => mix(mix('#1B2438', '#4A5673', k), '#F6DDAE', warm(u, v) * k);
    const panel = (x, u0, v0, u1, v1, h, k) => { if (h < .4) return; // linen hung between two pillars: it sags a little at the top and falls in folds
      const a = P(u0, v0, h), b = P(u1, v1, h), c = P(u1, v1, .15), d = P(u0, v0, .15); if (max(a[0], b[0]) < -40 || min(a[0], b[0]) > W + 40) return;
      const um = (u0 + u1) / 2, vm = (v0 + v1) / 2, col = linen(um, vm, k), sag = (a[2] + b[2]) / 2 * .22 * h / 5, g = x.createLinearGradient(0, min(a[1], b[1]), 0, max(c[1], d[1])); g.addColorStop(0, mix(col, '#FFF4DC', .14)); g.addColorStop(.55, col); g.addColorStop(1, mix(col, '#0E131C', .55));
      x.fillStyle = g; x.beginPath(); x.moveTo(a[0], a[1]); x.quadraticCurveTo((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + sag * 2, b[0], b[1]); x.lineTo(c[0], c[1]); x.lineTo(d[0], d[1]); x.closePath(); x.fill();
      if (abs(b[0] - a[0]) > 7) for (let i = 1; i < 6; i++) { const q = i / 6, sg = 4 * q * (1 - q) * sag, tx = lerp(a[0], b[0], q), ty = lerp(a[1], b[1], q) + sg, bx = lerp(d[0], c[0], q), by = lerp(d[1], c[1], q); x.strokeStyle = i % 2 ? 'rgba(8,11,20,.24)' : 'rgba(255,246,224,.15)'; x.lineWidth = max(.6, abs(b[0] - a[0]) * .05); x.beginPath(); x.moveTo(tx, ty); x.quadraticCurveTo(tx + (bx - tx) * .5 + (i % 2 ? 1 : -1) * abs(b[0] - a[0]) * .02, (ty + by) / 2, bx, by); x.stroke(); }
    };
    const post = (x, u, v, h) => { if (u > cam.u - 1.2 || h <= .05) return; const a = P(u, v, 0), b = P(u, v, h * 1.03), w = max(1, a[2] * .24), k = warm(u, v); if (a[0] < -30 || a[0] > W + 30) return; x.fillStyle = metal(x, a[0] - w / 2, a[0] + w / 2, [mix('#1A1614', '#6B3D1E', k), mix('#3E3230', '#E0A066', k), mix('#141216', '#5A3018', k)]); x.fillRect(a[0] - w / 2, b[1], w, a[1] - b[1]); x.fillStyle = mix('#7F8AA3', '#FFF1D2', k); x.fillRect(a[0] - w * .75, b[1] - w * .5, w * 1.5, w * .9); };
    const thing = (x, k, u, v, a = 1, dark = 0) => { const d = cam.u - u, o = a * clamp((d - (k === 'incense' ? 6 : 2.2)) / 2.4); if (o <= 0) return null; const T = art[k], p = P(u, v, 0), w = T.w * p[2], h = T.h * p[2]; if (p[0] + w < 0 || p[0] - w > W) return null; x.save(); x.globalAlpha = o * .8; x.translate(p[0], p[1]); x.scale(1, .15); const sg = x.createRadialGradient(0, 0, w * .16, 0, 0, w * .6); sg.addColorStop(0, 'rgba(4,5,10,.95)'); sg.addColorStop(.55, 'rgba(4,5,10,.6)'); sg.addColorStop(1, 'rgba(4,5,10,0)'); x.fillStyle = sg; x.fillRect(-w * .6, -w * .6, w * 1.2, w * 1.2); x.restore(); x.globalAlpha = o; x.drawImage(T.im(), p[0] - w / 2, p[1] - h * .985, w, h); x.globalAlpha = 1; return [p[0], p[1] - h, p[2], o, w, h]; };
    /* a hanging that parts in the middle as you reach it */
    const curtain = (x, im, u, half, h, open, a = 1, k = 1) => { if (cam.u - u < .8 || a <= 0) return; const l = P(u, -half, h), r = P(u, half, .1), w = (r[0] - l[0]) / 2, g = w * (1 - open * .84), iw = im.width / 2, ht = r[1] - l[1]; x.globalAlpha = a; x.drawImage(im, 0, 0, iw, im.height, l[0], l[1], g + (open ? 0 : 1), ht); x.drawImage(im, iw, 0, iw, im.height, r[0] - g, l[1], g, ht); if (k < 1) { x.globalAlpha = a * (1 - k); x.fillStyle = '#060912'; x.fillRect(l[0], l[1], g, ht); x.fillRect(r[0] - g, l[1], g, ht); } x.globalAlpha = 1; };

    const inside = (x, t, o) => {
      const u1 = near(0), lampU = -10, sh = (u, s) => clamp(.2 + .72 * Math.exp(-abs(u - lampU) / 7) * (s < 0 ? 1 : .95) + .38 * Math.exp(-abs(u + 20) / 5));
      const a = P(-20, -5, 10), c = P(-20, 5, 0), A = P(u1, -5, 10), C = P(u1, 5, 0); x.fillStyle = '#0B0708'; x.fillRect(min(A[0], a[0]), A[1], C[0] - A[0], C[1] - A[1]);
      // floor and ceiling
      const fl = x.createLinearGradient(0, c[1], 0, max(C[1], c[1] + 1)); fl.addColorStop(0, '#5A3C1C'); fl.addColorStop(.35, '#2E1D10'); fl.addColorStop(1, '#0F0A08'); quad(x, [a[0], c[1]], [c[0], c[1]], [C[0], C[1]], [A[0], C[1]], fl);
      const im = ceil(), n = 26; x.save(); x.beginPath(); x.moveTo(a[0], a[1] + 1); x.lineTo(c[0], a[1] + 1); x.lineTo(C[0], A[1]); x.lineTo(A[0], A[1]); x.closePath(); x.clip(); for (let i = 0; i < n; i++) { const f = v => { const d0 = cam.u + 20, d1 = cam.u - u1; return cam.u - d0 * Math.pow(d1 / d0, v); }, p = P(f(i / n), -5, 10), q = P(f((i + 1) / n), -5, 10); if (p[1] < -8) break; const s0 = (f(i / n) + 20) / 20 * im.height; x.globalAlpha = 1; x.drawImage(im, 0, clamp(s0, 0, im.height - 3), im.width, max(2, im.height * .012), q[0], q[1] - .5, P(f((i + 1) / n), 5, 10)[0] - q[0], p[1] - q[1] + 1.5); x.globalAlpha = clamp(.72 - sh(f(i / n), 1) * .62); x.fillStyle = '#070509'; x.fillRect(q[0] - 1, q[1] - .5, P(f((i + 1) / n), 5, 10)[0] - q[0] + 2, p[1] - q[1] + 1.5); } x.restore(); x.globalAlpha = 1;
      // boards overlaid with gold: each one catches the lamp at its own angle
      for (const s of [-1, 1]) for (let i = 0; i < 14; i++) { const w0 = -20 + i * 20 / 14, w1 = near(w0 + 20 / 14); if (w0 >= cam.u - .6) break; const p = P(w0, s * 5, 10), q = P(w1, s * 5, 10), q2 = P(w1, s * 5, 0), p2 = P(w0, s * 5, 0); if (max(p[0], q[0]) < 0 || min(p[0], q[0]) > W) continue; const b = sh((w0 + w1) / 2, s) * (i % 2 ? 1 : .86), g = x.createLinearGradient(p[0], 0, q[0], 0), deep = '#1E0F06', lo = mix(deep, '#A56A1E', b), hi = mix(deep, '#F6C966', b), sp = mix(deep, '#FFF1BE', b * b * 1.15); g.addColorStop(0, lo); g.addColorStop(.3, hi); g.addColorStop(.42, sp); g.addColorStop(.58, hi); g.addColorStop(1, mix(deep, '#7A4A14', b)); quad(x, p, q, q2, p2, g); const v = x.createLinearGradient(0, min(p[1], q[1]), 0, max(p2[1], q2[1])); v.addColorStop(0, 'rgba(10,5,4,.78)'); v.addColorStop(.42, 'rgba(10,5,4,.06)'); v.addColorStop(.72, 'rgba(10,5,4,.05)'); v.addColorStop(1, 'rgba(10,5,4,.7)'); quad(x, p, q, q2, p2, v); x.strokeStyle = 'rgba(20,8,3,.7)'; x.lineWidth = max(1, q[2] * .03); x.beginPath(); x.moveTo(p[0], p[1]); x.lineTo(p2[0], p2[1]); x.stroke(); }
      for (const s of [-1, 1]) for (const y of [2.4, 5, 7.6]) { const p = P(-20, s * 5, y), q = P(u1, s * 5, y); for (const [dy, col] of [[.14, 'rgba(60,30,8,.8)'], [.09, 'rgba(255,226,140,.55)']]) quad(x, [p[0], p[1] - p[2] * dy], [q[0], q[1] - q[2] * dy], [q[0], q[1] + q[2] * dy * .7], [p[0], p[1] + p[2] * dy * .7], col); }
      // the veil at the far end, with light behind it
      o.veil(x, a[0], a[1], c[0] - a[0], c[1] - a[1]);
      x.save(); x.globalCompositeOperation = 'lighter'; glow(x, (a[0] + c[0]) / 2, c[1], (c[0] - a[0]) * .62, GOLD, .34); glow(x, (a[0] + c[0]) / 2, a[1], (c[0] - a[0]) * .5, GOLD, .22); x.restore();
      // the lamps' light on the room
      const l = P(lampU, -3.1, 4.2); if (cam.u > lampU + 1) { x.save(); x.globalCompositeOperation = 'lighter'; glow(x, l[0], l[1], l[2] * 8, '#D98A34', .24); const fl2 = P(lampU, -2.4, 0); x.translate(fl2[0], fl2[1]); x.scale(1, .22); glow(x, 0, 0, l[2] * 6, '#F0AE52', .3); x.restore(); }
      const inc = thing(x, 'incense', -17, 0); if (inc) { x.save(); x.globalCompositeOperation = 'lighter'; glow(x, inc[0], inc[1] + inc[5] * .1, inc[4] * .75, '#FF9A3D', .75 * inc[3]); x.restore(); smoke(x, inc[0], inc[1] + inc[5] * .1, inc[2] * 2.6, t, 1.2 * inc[3]); }
      thing(x, 'bread', -10, 3.05);
      const lp = thing(x, 'lamp', -10, -3.05); if (lp) for (let i = -3; i <= 3; i++) { const fx = lp[0] + i * lp[4] * .145, fy = lp[1] + lp[5] * .1, q = lp[5] * .055 * (1 + .1 * sin(t * 6 + i * 2.3)); x.save(); x.globalCompositeOperation = 'lighter'; glow(x, fx, fy - q, q * 4.6, '#F09A38', .34 * lp[3]); glow(x, fx, fy - q * .8, q * 1.5, '#FFD48A', .6 * lp[3]); x.restore(); x.globalAlpha = lp[3]; const fg = x.createLinearGradient(0, fy, 0, fy - q * 1.8); fg.addColorStop(0, '#FFB23E'); fg.addColorStop(.35, '#FFF8E2'); fg.addColorStop(1, '#FFD98A'); x.fillStyle = fg; x.beginPath(); x.moveTo(fx - q * .26, fy); x.quadraticCurveTo(fx - q * .42, fy - q * .7, fx + sin(t * 5 + i) * q * .1, fy - q * 1.75); x.quadraticCurveTo(fx + q * .42, fy - q * .7, fx + q * .26, fy); x.fill(); x.globalAlpha = 1; }
      dust.forEach(([a1, b1, c1, d1], i) => { const u = lerp(-19, u1 - 1, c1), p = P(u, (a1 - .5) * 9, 1 + ((b1 + t * .012 * (1 + d1)) % 1) * 7); if (cam.u - u > 1.5) glow(x, p[0] + sin(t * .5 + i) * 6, p[1], max(1.2, p[2] * .045), '#FFE3A0', .5); });
    };

    /* o: rise (0 to 1, the court going up), glory (0 to 1), from (where the cloud is coming from), veil(x, l, t, w, h) paints the veil */
    const draw = (x, c, o, t) => {
      cam = c; F = B * (c.f || 1); L = o.glory; burn = ease(o.rise, .7, 1) * (.92 + .08 * sin(t * 7)); const R = o.rise, hor = cam.y;
      if (cam.u > 1.5) {
        // ground
        const g = x.createLinearGradient(0, hor, 0, H); g.addColorStop(0, 'rgba(19,27,42,0)'); g.addColorStop(.06, '#151E2F'); g.addColorStop(1, '#0D121B'); x.globalAlpha = o.land; x.fillStyle = g; x.fillRect(0, hor, W, H - hor); x.globalAlpha = 1;
        // the camp of Israel, round about
        camp.forEach(([u, v, s, r, f]) => { const d = cam.u - u; if (d < 9) return; const p = P(u, v, 0), z = s * p[2], a = o.land * clamp((d - 9) / 14); if (z < 1.2 || p[0] < -z * 2 || p[0] > W + z * 2) return; x.globalAlpha = a; x.fillStyle = mix('#121A29', '#2C3852', r * .8); x.beginPath(); x.moveTo(p[0] - z, p[1]); x.quadraticCurveTo(p[0] - z * .3, p[1] - z * .45, p[0] - z * .12, p[1] - z * .95); x.lineTo(p[0] + z * .12, p[1] - z * .95); x.quadraticCurveTo(p[0] + z * .3, p[1] - z * .45, p[0] + z, p[1]); x.fill(); x.globalCompositeOperation = 'lighter'; glow(x, p[0] + (f ? z * .1 : -z * .1), p[1] - z * .2, z * .95, '#E9A24C', .62 * a); x.globalCompositeOperation = 'source-over'; }); x.globalAlpha = 1;
        const tt = P(-25, 0, 11), rm = ease(R, .35, .75), k0 = clamp(tt[2] / 8, .55, 2.2);
        // the glory: it leaves the mountain and stands over the tent (Exodus 40:34-38)
        if (o.glory > 0) { const gx = lerp(o.from[0], tt[0], o.glory), gy = lerp(o.from[1], tt[1] - tt[2] * 7, o.glory), q = max(H * .11, tt[2] * 9) * lerp(.7, 1, o.glory); x.save(); x.globalCompositeOperation = 'lighter'; glow(x, gx, gy, q * 5, '#E9973F', .4 * o.glory); glow(x, gx, tt[1], q * 2.6, GOLD, .55 * o.glory); x.save(); x.beginPath(); x.rect(0, 0, W, tt[1] + 6); x.clip(); x.translate(tt[0], tt[1]); x.scale(.2, 1); glow(x, 0, 0, q * 5.4, GOLD, .5 * o.glory); x.restore(); x.restore(); for (let i = 0; i < 4; i++) cloud(x, gx + sin(t * .25 + i) * q * .06, gy + q * .75 - i * q * .85 * o.glory, q * lerp(.62, 1.75, i / 3), q * .62, .85 * o.glory, t + i * 7, .78, 20); }
        sand.forEach(([u, v, l, k]) => { const d = cam.u - u; if (d < 3) return; const p = P(u, v, 0), w = l * p[2]; if (p[0] + w < 0 || p[0] - w > W || p[1] > H + 9 || w < 6) return; const b = warm(u, v); x.globalAlpha = o.land * lerp(.13, .24, b) * clamp((d - 3) / 6); x.strokeStyle = k > .5 ? mix('#3A4866', '#F0B874', b) : '#070A12'; x.lineWidth = max(.7, p[2] * .06); x.beginPath(); x.moveTo(p[0] - w, p[1]); x.quadraticCurveTo(p[0] - w * .3, p[1] - w * .05 * k - 1, p[0], p[1]); x.quadraticCurveTo(p[0] + w * .4, p[1] + w * .04, p[0] + w, p[1] - w * .02); x.stroke(); }); x.globalAlpha = 1;
        // pools of light on the sand
        const pool = (u, v, r, col, a) => { const p = P(u, v, 0); x.save(); x.globalCompositeOperation = 'lighter'; x.translate(p[0], p[1]); x.scale(1, clamp(cam.e / max(6, cam.u - u) * 1.1, .05, .6)); glow(x, 0, 0, r * p[2], col, a); x.restore(); }; if (cam.u > 28) pool(27, 0, 26, '#E07C2E', .4 * burn); pool(-14, 0, 40, GOLD, .32 * L * rm); if (cam.u > 4 && cam.u < 60) pool(1, 0, 12, GOLD, .4 * L * rm);
        // the far wall, then the long walls coming towards you
        const wh = i => 5 * ease(R, i * .35, i * .35 + .22); for (let i = 0; i < 10; i++) panel(x, -50, -25 + i * 5, -50, -20 + i * 5, wh(.2), .8); for (let i = 0; i <= 10; i++) post(x, -50, -25 + i * 5, wh(.2));
        for (let i = 0; i < 20; i++) { const u = -50 + i * 5; if (u >= cam.u - 1) break; const n = near(u + 5), h = wh(.25 + i / 26); if (h > .05) for (const s of [-1, 1]) { panel(x, u, s * 25, n, s * 25, h, .92); post(x, u, s * 25, h); } }
        // the tent: goats' hair and skins drawn out to pegs, five pillars and a hanging at the door
        if (rm > 0) { const h = 10 * rm, tl = P(0, -5.5, h + .6), tr = P(0, 5.5, h + .6), bl = P(-30, -5.5, h + .6), br = P(-30, 5.5, h + .6), kL = clamp(.25 + .6 * L), hide = mix('#1A1C28', '#5B4038', kL), top = mix('#20222F', '#A8714A', kL);
          for (const s of [-1, 1]) { const a = P(0, s * 5.5, h + .6), b = P(0, s * 9.4, 1.1), b2 = P(-30, s * 9.4, 1.1), a2 = P(-30, s * 5.5, h + .6), g = x.createLinearGradient(a[0], a[1], b[0], b[1]); g.addColorStop(0, top); g.addColorStop(.25, hide); g.addColorStop(1, '#0C0F18'); quad(x, a2, a, b, b2, hide); x.fillStyle = g; x.beginPath(); x.moveTo(a[0], a[1]); x.quadraticCurveTo(lerp(a[0], b[0], .3), lerp(a[1], b[1], .62), b[0], b[1]); x.lineTo(P(0, s * 5.1, 0)[0], P(0, s * 5.1, 0)[1]); x.lineTo(P(0, s * 5.1, h)[0], P(0, s * 5.1, h)[1]); x.fill(); x.strokeStyle = mix('#3A4157', '#E8C48A', kL * .6); x.lineWidth = max(.7, a[2] * .035); for (const w of [0, -10, -20, -30]) { const p = P(w, s * 9.4, 1.1), q = P(w, s * 13, 0); x.beginPath(); x.moveTo(p[0], p[1]); x.lineTo(q[0], q[1]); x.stroke(); } }
          const rg = x.createLinearGradient(0, bl[1], 0, tl[1]); rg.addColorStop(0, mix('#2A2A36', '#F0BC78', kL)); rg.addColorStop(1, top); if (bl[1] < tl[1]) quad(x, bl, br, tr, tl, rg);
          const dl = P(0, -5, h), dr = P(0, 5, 0); x.save(); x.beginPath(); x.rect(dl[0], dl[1], dr[0] - dl[0], dr[1] - dl[1]); x.clip(); const op = ease(cam.u, 17, 5); if (op > 0 || o.peek) inside(x, t, o); else { x.fillStyle = '#5A3518'; x.fillRect(dl[0], dl[1], dr[0] - dl[0], dr[1] - dl[1]); } x.restore();
          curtain(x, door(), 0, 5, h, op, 1, clamp(.4 + .45 * L + .25 * burn)); const gl = (dl[0] + dr[0]) / 2; x.save(); x.globalCompositeOperation = 'lighter'; glow(x, gl, dr[1], (dr[0] - dl[0]) * .75, GOLD, .28 * L * (1 - op)); glow(x, gl, (dl[1] + dr[1]) / 2, (dr[0] - dl[0]) * .6, '#FFC66A', .2 * L * (1 - op)); x.restore();
          for (let i = 0; i < 5; i++) { const a = P(0, -5 + i * 2.5, h), b = P(0, -5 + i * 2.5, 0), w = a[2] * .3, px = a[0] + (op ? (i - 2) * op * a[2] * (i === 2 ? 0 : .55) : 0), fade = i % 4 ? 1 - ease(cam.u, 15, 10) : 1; if (fade <= 0) continue; x.globalAlpha = fade; x.fillStyle = metal(x, px - w / 2, px + w / 2, GOLDS.map(c => mix('#14100E', c, .35 + .55 * L))); x.fillRect(px - w / 2, a[1], w, b[1] - a[1]); x.fillStyle = mix('#5A6070', '#FFE8B4', L); x.fillRect(px - w * .8, a[1] - w * .4, w * 1.6, w * .6); x.globalAlpha = 1; }
          const lt = P(0, -5.5, h + .6), rt = P(0, 5.5, h - .5); x.fillStyle = metal(x, lt[0], rt[0], [hide, top, mix(top, '#FFE3B0', .35 * L), top, hide]); x.beginPath(); x.moveTo(lt[0], lt[1]); x.lineTo(rt[0], lt[1]); for (let i = 0; i <= 10; i++) { const q = 1 - i / 10; x.lineTo(lerp(lt[0], rt[0], q), rt[1] + (i % 2 ? lt[2] * .16 : 0)); } x.fill(); }
        // the basin, the altar and its fire
        const near1 = ease(R, .78, 1); if (near1 > 0) { const b = thing(x, 'basin', 12, 0, near1); if (b) { x.save(); x.globalCompositeOperation = 'lighter'; glow(x, b[0], b[1] + b[5] * .19, b[4] * .5, '#FFD28A', .22 * b[3] * (.8 + .2 * sin(t * 1.7))); x.restore(); }
          const a = thing(x, 'altar', 27, 0, near1); if (a) { smoke(x, a[0], a[1] - a[5] * .3, a[4] * .8, t * 1.4, .55 * a[3], '#4A4A5C'); fire(x, a[0], a[1] + a[5] * .2, a[4] * .4, t, a[3]); } }
        // the wall you came through, and the one gate
        if (cam.u > 50.8) { const h = wh(.05), fade = clamp((cam.u - 51.5) / 4), op = ease(cam.u, 66, 54); x.globalAlpha = fade; for (const s of [-1, 1]) { for (let i = 0; i < 3; i++) panel(x, 50, s * (25 - i * 5), 50, s * (20 - i * 5), h, 1); for (let i = 0; i < 4; i++) post(x, 50, s * (25 - i * 5), h); } x.globalAlpha = 1; if (R > .3) { curtain(x, gate(), 50, 10, h, op, fade, clamp(.55 + .3 * L + .2 * burn)); [-10, -3.4, 3.4, 10].forEach(v => { const s = v < 0 ? -1 : 1; x.globalAlpha = fade * (abs(v) < 9 ? 1 - op : 1); post(x, 50, v + s * op * (abs(v) < 9 ? 4 : 0), h * 1.04); }); x.globalAlpha = 1; } }
      } else inside(x, t, o);
      return P(-25, 0, 11);
    };
    return { size, draw, get tall() { return tall; } };
  };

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
      const M = mountain(), C = court(), V = veil(); let W, H, tall, keys, ark;
      const END = .64; // from here on, the veil fills the screen
      // where you stand: [p, u (east to west), v (left, right), eye height, horizon, what you look at (u, v), where on screen it sits, zoom]
      const PATH = [[.09, 196, 0, 38, .5, 0, 0, .69], [.2, 176, 0, 31, .5, 0, 0, .69], [.25, 124, 0, 13, .48, 0, 0, .68], [.285, 77, 0, 4.6, .48, 50, 0, .69], [.318, 69, 0, 4.4, .48, 50, 0, .69], [.352, 47, -5, 4.4, .47, 27, 0, .75], [.382, 43, -5.4, 4.3, .47, 27, 0, .76], [.415, 24.5, -2.4, 4.3, .46, 12, 0, .71], [.44, 22, -2.6, 4.2, .46, 12, 0, .71], [.468, 7, -.6, 3.6, .46, -10, -1.2, .72], [.488, 1.6, .7, 3.1, .45, -10, -3.05, .7], [.514, .2, .7, 3.1, .45, -10, -3.05, .7], [.538, -.2, -.7, 3.1, .45, -10, 3.05, .69], [.558, -.8, -.7, 3.1, .45, -10, 3.05, .69], [.582, -7.4, 0, 3, .46, -17, 0, .7], [.6, -8.6, 0, 3, .47, -17, 0, .7], [END, -15.4, 0, 3.6, .5, -20, 0, .5]];
      const size = (w, h) => {
        W = w; H = h; tall = w < h * .8; M.size(w, h); C.size(w, h); V.size(w, h); const F = tall ? w * 1.55 : min(w * .9, h * 1.6);
        const k = PATH.map(([p, u, v, e, y, tu, tv, fx]) => { const f = tall ? .5 : fx; return [p, u, tall && u > 20 && u < 50 ? v * .6 : v, tall && u > 100 ? e * 1.5 : e, H * (tall ? (u > 100 ? .61 : u > 1.7 ? .68 : u < -14 ? .5 : .69) : y), W * f - (tv - (tall && u > 20 && u < 50 ? v * .6 : v)) * F / (u - tu)]; });
        // a curve through the stops that never halts at one
        const tan = k.map((q, i) => q.map((_, c) => { if (!i || i === k.length - 1) return 0; const a = (q[c] - k[i - 1][c]) / (q[0] - k[i - 1][0]), b = (k[i + 1][c] - q[c]) / (k[i + 1][0] - q[0]); return a * b <= 0 ? 0 : 2 * a * b / (a + b); })); keys = { k, tan };
        const aw = min(w, h) * (tall ? .74 : .52); ark = later(() => sheet(aw, aw, (x, s) => { x.fillStyle = '#05040E'; x.fillRect(s * .27, s * .62, s * .46, s * .2); x.fillRect(s * .25, s * .595, s * .5, s * .035); x.fillRect(s * .06, s * .735, s * .88, s * .018); x.fillRect(s * .3, s * .82, s * .03, s * .035); x.fillRect(s * .67, s * .82, s * .03, s * .035); for (const m of [-1, 1]) { x.beginPath(); x.moveTo(s * (.5 + m * .2), s * .6); x.bezierCurveTo(s * (.5 + m * .27), s * .5, s * (.5 + m * .25), s * .42, s * (.5 + m * .2), s * .4); x.bezierCurveTo(s * (.5 + m * .16), s * .42, s * (.5 + m * .15), s * .52, s * (.5 + m * .13), s * .6); x.fill(); for (let f = 0; f < 5; f++) { x.beginPath(); x.moveTo(s * (.5 + m * .21), s * (.46 + f * .016)); x.quadraticCurveTo(s * (.5 + m * (.2 - f * .012)), s * (.27 + f * .03), s * (.5 + m * (.02 + f * .024)), s * (.3 + f * .036)); x.quadraticCurveTo(s * (.5 + m * (.12 + f * .012)), s * (.37 + f * .026), s * (.5 + m * .17), s * (.52 + f * .01)); x.fill(); } } }, 46 / aw)); // tiny on purpose: drawn large again, it becomes a soft shadow
      };
      const eye = p => { const { k, tan } = keys; if (p <= k[0][0]) return k[0]; let i = 0; while (i < k.length - 2 && p > k[i + 1][0]) i++; const a = k[i], b = k[i + 1], h = b[0] - a[0], s = clamp((p - a[0]) / h), s2 = s * s, s3 = s2 * s; return a.map((_, c) => (2 * s3 - 3 * s2 + 1) * a[c] + (s3 - 2 * s2 + s) * h * tan[i][c] + (-2 * s3 + 3 * s2) * b[c] + (s3 - s2) * h * tan[i + 1][c]); };
      const shadow = (x, a, t) => { if (a <= 0) return; const im = ark(), s = im.w, cx = W / 2, cy = H * (tall ? .7 : .57); x.save(); x.globalCompositeOperation = 'lighter'; glow(x, cx, cy, s * 1.05, '#F0A648', .85 * a * (1 + .04 * sin(t * 1.3))); glow(x, cx, cy - s * .08, s * .5, '#FFE3A8', .7 * a); x.restore(); x.save(); x.globalAlpha = .95 * a; x.imageSmoothingQuality = 'high'; x.drawImage(im, cx - s / 2, cy - s * .58, s, s); x.restore(); };
      const draw = (x, p, t) => {
        if (p < END) {
          const pan = ease(p, .095, .15), glory = ease(p, .17, .215), [, u, v, e, y, cx] = eye(p), full = ease(p, .612, END);
          let from = [0, 0]; if (u > 1.5) from = M.draw(x, { down: ease(p, .004, .07), pan, gone: glory, hor: y, cx }, t); else { x.fillStyle = '#0B0708'; x.fillRect(0, 0, W, H); }
          if (p > .09) C.draw(x, { u, v, e, x: cx, y }, { rise: clamp((p - .115) / .065), land: ease(p, .1, .14), glory, from, veil: (x, l, t0, w, h) => { const q = (a, b) => lerp(a, b, full); x.drawImage(V.cloth, q(l, 0), q(t0, 0), q(w, W), q(h, H)); } }, t);
          if (full > 0) { x.globalAlpha = ease(full, .55, 1); x.drawImage(V.cloth, 0, 0, W, H); x.globalAlpha = 1; shadow(x, ease(full, .4, 1), t); }
          // quiet the picture behind the words
          const q = ease(p, .235, .27) * (1 - ease(p, .6, .63)); if (q > 0) { const g = tall ? x.createLinearGradient(0, 0, 0, H * .62) : x.createLinearGradient(0, 0, W * .62, 0); g.addColorStop(0, rgba('#080B12', .93 * q)); g.addColorStop(tall ? .66 : .56, rgba('#080B12', .8 * q)); g.addColorStop(1, rgba('#080B12', 0)); x.fillStyle = g; x.fillRect(0, 0, W, H); }
        } else { const q = (p - END) / (1 - END); V.draw(x, q, t); shadow(x, 1 - ease(q, .015, .1), t); }
        if (act.classList.contains('live')) { const c = p > .915 ? CREAM : p > .63 ? '#0B0C1A' : INK; act.style.backgroundColor = c; act.sky = c; }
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
