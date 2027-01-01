/* papamabotja.com: the teaching, in cut paper (2026-12-31). Garden, mountain, tabernacle, veil, people, garden again.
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
  const CREAM = '#F2ECE1';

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
  const jobs = [];
  let lively = 0; // until this moment, draw every frame: something is shaking

  /* ---------- Cut paper ----------
     The look of Davar's Christmas star, told as a pop-up book. Rules: thick textured paper in close tones; every edge is cut, so it catches
     the light and drops a shadow; and one other colour only, warm light coming through from behind. Light is only ever God's presence. */
  const { pow, floor } = Math, PI = Math.PI, PAD = 48;
  const NAVY = ['#26406B', '#21385F', '#1C3054', '#182949', '#13213D', '#0E1930'];
  const pop = (p, a, b) => { const x = clamp((p - a) / (b - a)); return x >= 1 ? 1 : 1 - pow(1 - x, 3) * cos(x * 4.2); }; // up like a pop-up page: a little past, then it settles
  const GRAIN = (() => { // a height map of pulp and fibres, lit from the top left
    const N = 512, h = new Float32Array(N * N), r = rng(11);
    const add = (cell, amp) => { const g = N / cell, v = Array.from({ length: g * g }, () => r()); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const fx = x / cell, fy = y / cell, x0 = floor(fx), y0 = floor(fy), a = fx - x0, b = fy - y0, u = a * a * (3 - 2 * a), w = b * b * (3 - 2 * b), q = (i, j) => v[((y0 + j) % g) * g + (x0 + i) % g]; h[y * N + x] += amp * lerp(lerp(q(0, 0), q(1, 0), u), lerp(q(0, 1), q(1, 1), u), w); } };
    add(32, .9); add(8, .8); add(4, .9); add(2, .8);
    for (let i = 0; i < 5200; i++) { let x = r() * N, y = r() * N, a = (r() - .5) * 1.5 + (r() < .25 ? PI / 2 : 0); const l = 6 + r() * 20, k = (r() - .35) * .7; for (let s = 0; s < l; s++) { h[((y | 0) + N) % N * N + ((x | 0) + N) % N] += k; x += cos(a); y += sin(a); a += (r() - .5) * .24; } }
    const mk = css => { const c = document.createElement('canvas'); c.width = c.height = N; const x = c.getContext('2d'), im = x.createImageData(N, N); for (let y = 0; y < N; y++) for (let q = 0; q < N; q++) { const d = h[((y + 1) % N) * N + (q + 1) % N] - h[((y - 1 + N) % N) * N + (q - 1 + N) % N], i = (y * N + q) * 4; if (css) { im.data[i] = im.data[i + 1] = im.data[i + 2] = d > 0 ? 255 : 0; im.data[i + 3] = min(34, abs(d) * 17); } else { im.data[i] = im.data[i + 1] = im.data[i + 2] = clamp(128 + d * 42, 0, 255); im.data[i + 3] = 255; } } x.putImageData(im, 0, 0); return c; };
    mk(1).toBlob(b => { if (b) { root.style.setProperty('--grain', `url(${URL.createObjectURL(b)})`); root.classList.add('paper'); } }); return mk(0); // the plain sections are printed on the same paper
  })();
  const grain = (x, w, h, a, off = 0) => { x.save(); x.globalCompositeOperation = 'overlay'; x.globalAlpha = a; x.scale(.62, .62); x.translate(-off, -off * .7); x.fillStyle = x.createPattern(GRAIN, 'repeat'); x.fillRect(off, off, w / .62 + 4, h / .62 + 4); x.restore(); };
  const drop = c => { c.width = c.height = 0; };
  /* A soft shadow without shadowBlur, which Safari is very slow at: shrink the shape, tint it, and let it grow back blurred */
  const shade = (x, src, W, H, lift, dark) => { const step = (from, k, tint) => sheet(max(2, W / k), max(2, H / k), (q, w, h) => { q.imageSmoothingQuality = 'high'; q.drawImage(from, 0, 0, w, h); if (tint) { q.globalCompositeOperation = 'source-in'; q.fillStyle = 'rgb(4,7,16)'; q.fillRect(0, 0, w, h); } }, 1), a = step(src, 3, 1), b = step(a, 7), c = step(b, 14 * max(.6, lift)), d = step(c, 6); x.save(); x.imageSmoothingQuality = 'high'; x.globalAlpha = dark; x.drawImage(d, 5 * lift, 9 * lift, W, H); x.globalAlpha = .5; x.drawImage(a, 1.2, 2.2, W, H); x.restore(); [a, b, c, d].forEach(drop); };
  /* Cut one sheet. box: the part of the scene it covers. paint: its shape, in scene coordinates; whatever it erases is a hole you see the light through. */
  const cut = (box, col, paint, o = {}) => {
    const [bx, by, x1, y1] = box, W = x1 - bx + PAD * 2, H = y1 - by + PAD * 2, d = o.d || min(DPR, innerWidth < 700 ? 1.5 : 1.25);
    const m = sheet(W, H, x => { x.translate(PAD - bx, PAD - by); x.fillStyle = x.strokeStyle = '#fff'; paint(x); }, d), at = (x, dx, dy) => x.drawImage(m, dx, dy, W, H);
    const body = sheet(W, H, x => { const g = x.createLinearGradient(0, 0, W * .5, H); g.addColorStop(0, mix(col, '#ffffff', o.sheen === undefined ? .1 : o.sheen)); g.addColorStop(.5, col); g.addColorStop(1, mix(col, '#04060c', .2)); x.fillStyle = g; x.fillRect(0, 0, W, H); if (o.over) { x.save(); x.translate(PAD - bx, PAD - by); o.over(x); x.restore(); } grain(x, W, H, o.grain || .5, (o.seed || 0) * 73 % 200); x.globalCompositeOperation = 'destination-in'; at(x, 0, 0); }, d);
    const rim = (dx, dy, c) => sheet(W, H, x => { at(x, 0, 0); x.globalCompositeOperation = 'destination-out'; at(x, dx, dy); x.globalCompositeOperation = 'source-in'; x.fillStyle = c; x.fillRect(0, 0, W, H); }, d);
    const e = o.edge || 1.1, lit = rim(e * .7, e, rgba(mix(col, '#ffffff', .72), o.rim || .85)), low = rim(-e * .8, -e * 1.1, 'rgba(3,5,12,.42)'), s = o.lift === undefined ? 1 : o.lift;
    const c = sheet(W, H, x => { if (s) shade(x, m, W, H, s, min(.95, (o.dark || .5) * 1.15)); x.drawImage(body, 0, 0, W, H); x.drawImage(low, 0, 0, W, H); x.drawImage(lit, 0, 0, W, H); }, d);
    [m, body, lit, low].forEach(drop); return { c, x: bx - PAD, y: by - PAD, w: W, h: H };
  };
  const lay = (x, L, dx = 0, dy = 0, s = 1, ox = L ? L.x + L.w / 2 : 0, oy = L ? L.y + L.h : 0) => { if (L) x.drawImage(L.c, ox + (L.x - ox) * s + dx, oy + (L.y - oy) * s + dy, L.w * s, L.h * s); };
  /* Asking for a sheet that isn't cut yet puts it first in line and draws without it: one sheet at a time, so scrolling never stops for them.
     Sheets are made while the page is idle and thrown away once you've passed them, or a phone runs out of memory */
  const stack = () => { const all = []; return { add(f) { const q = { v: null, f, w: 0 }; all.push(q); const make = () => { if (q.w && !q.v) { q.v = q.f(); fresh(); } q.w = 0; }; q.make = make; return () => { if (!q.v && q.w < 2) { q.w = 2; jobs.unshift(make); kick(1); } return q.v; }; }, warm() { all.forEach(q => { if (!q.v && !q.w) { q.w = 1; jobs.push(q.make); } }); kick(); }, free() { all.forEach(q => { q.w = 0; if (q.v) { drop(q.v.c); q.v = null; } }); }, clear() { this.free(); all.length = 0; } }; };
  const LIGHT = (x, x0, y0, w, h, cx, cy, r, k = 1) => { const g = x.createRadialGradient(cx, cy, 0, cx, cy, r); g.addColorStop(0, mix('#4A3420', '#FFF1CC', k)); g.addColorStop(.35, mix('#40301F', '#F9C66F', k)); g.addColorStop(.75, mix('#33281E', '#D98A35', k)); g.addColorStop(1, mix('#28211D', '#A35A1E', k)); x.fillStyle = g; x.fillRect(x0, y0, w, h); };

  /* ---------- Shapes scissors could make ---------- */
  const hills = (x, W, H, y, amp, f, ph) => { x.beginPath(); x.moveTo(-PAD, H + PAD); x.lineTo(-PAD, y); for (let i = -4; i <= 64; i++) { const u = i / 60; x.lineTo(u * W, y + sin(u * f + ph) * amp + sin(u * f * 2.7 + ph * 2) * amp * .28); } x.lineTo(W + PAD, H + PAD); x.fill(); };
  const limbs = (x, px, py, S) => { x.lineCap = 'round'; x.beginPath(); x.moveTo(px - S * .05, py + 4); x.quadraticCurveTo(px - S * .02, py - S * .3, px - S * .03, py - S * .5); x.lineTo(px + S * .03, py - S * .5); x.quadraticCurveTo(px + S * .025, py - S * .3, px + S * .06, py + 4); x.fill(); for (const [a, l] of [[-.75, .34], [-.35, .4], [.3, .42], [.8, .33]]) { x.lineWidth = S * .028; x.beginPath(); x.moveTo(px, py - S * .4); x.quadraticCurveTo(px + sin(a) * S * l * .4, py - S * .5, px + sin(a) * S * l, py - S * .4 - cos(a) * S * l); x.stroke(); } };
  const tree = (x, px, py, S, seed) => { const r = rng(seed); limbs(x, px, py, S); for (let i = 0; i < 15; i++) { const a = i / 15 * TAU; x.beginPath(); x.ellipse(px + cos(a) * S * .34, py - S * .73 + sin(a) * S * .15, S * lerp(.09, .14, r()), S * lerp(.075, .11, r()), 0, 0, TAU); x.fill(); } x.beginPath(); x.ellipse(px, py - S * .73, S * .37, S * .17, 0, 0, TAU); x.fill(); };
  const bare = (x, px, py, S, seed) => { const r = rng(seed), go = (a, b, an, l, w, d) => { const c = a + sin(an) * l, e = b - cos(an) * l; x.lineWidth = w; x.lineCap = 'round'; x.beginPath(); x.moveTo(a, b); x.quadraticCurveTo(a + sin(an) * l * .5 + (r() - .5) * l * .14, b - cos(an) * l * .5, c, e); x.stroke(); if (d < 5) for (const s of [-1, 1]) go(c, e, an * .8 + s * lerp(.3, .55, r()), l * lerp(.66, .8, r()), w * .66, d + 1); }; go(px, py + 4, (r() - .5) * .08, S * .3, S * .06, 0); };
  const blade = (x, px, py, a, L, w, slits) => { x.save(); x.translate(px, py); x.rotate(a); const b = L * .16; x.beginPath(); x.moveTo(0, 0); x.bezierCurveTo(L * .22, -w, L * .7, -w * .95 + b, L, b * 1.6); x.bezierCurveTo(L * .7, w * .8 + b, L * .22, w, 0, 0); x.fill(); x.globalCompositeOperation = 'destination-out'; x.lineWidth = max(1.6, w * .045); x.lineCap = 'round'; x.beginPath(); x.moveTo(L * .08, 0); x.quadraticCurveTo(L * .5, b * .3, L * .9, b * 1.32); x.stroke(); if (slits) for (let i = 0; i < 8; i++) { const v = .24 + i * .083, s = i % 2 ? 1 : -1, m = b * v * v * 1.5; x.beginPath(); x.moveTo(L * v, m + s * w * .18); x.quadraticCurveTo(L * (v + .05), m + s * w * .55, L * (v + .055), m + s * w * 1.2); x.lineTo(L * (v + .085), m + s * w * 1.2); x.quadraticCurveTo(L * (v + .06), m + s * w * .5, L * v, m + s * w * .18); x.fill(); } x.restore(); };
  const frond = (x, px, py, a, L) => { const dir = cos(a) < 0 ? -1 : 1, Q = v => [px + cos(a) * L * v, py + sin(a) * L * v + L * .4 * v * v]; x.lineWidth = L * .016; x.lineCap = 'round'; x.beginPath(); for (let v = 0; v <= 1.001; v += .05) x.lineTo(...Q(v)); x.stroke(); for (let v = .08; v < 1; v += .052) { const [qx, qy] = Q(v), an = a + v * .75 * dir, l = L * .24 * pow(sin(min(1, v * .97 + .03) * PI), .6); for (const s of [-1, 1]) { const e = an + s * .85, ex = qx + cos(e) * l, ey = qy + sin(e) * l + l * .3, nx = -sin(e) * L * .024, ny = cos(e) * L * .024; x.beginPath(); x.moveTo(qx - nx * .3, qy - ny * .3); x.quadraticCurveTo(qx + cos(e) * l * .5 + nx, qy + sin(e) * l * .5 + ny, ex, ey); x.quadraticCurveTo(qx + cos(e) * l * .5 - nx, qy + sin(e) * l * .5 - ny, qx - nx * .3, qy - ny * .3); x.fill(); } } };
  const thorn = (x, px, py, a, L, r) => { x.lineCap = 'round'; let q = a; for (let k = 0; k < 15; k++) { const l = L / 13, nx = px + cos(q) * l, ny = py + sin(q) * l; x.lineWidth = lerp(L * .026, L * .008, k / 15); x.beginPath(); x.moveTo(px, py); x.lineTo(nx, ny); x.stroke(); const s = k % 2 ? 1 : -1; x.beginPath(); x.moveTo(px, py); x.lineTo(px + cos(q + s * 1.3) * l * .66, py + sin(q + s * 1.3) * l * .66); x.lineTo(px + cos(q) * l * .5, py + sin(q) * l * .5); x.fill(); q += (r() - .5) * .7; px = nx; py = ny; } };
  const person = (x, px, py, h, o = {}) => { x.save(); x.translate(px, py); x.scale(h * (o.flip ? -1 : 1), h); x.beginPath(); x.ellipse(.012, -.9, .064, .08, 0, 0, TAU); x.fill(); if (o.hair) { x.beginPath(); x.moveTo(-.055, -.95); x.bezierCurveTo(-.12, -.9, -.11, -.74, -.085, -.68); x.lineTo(.02, -.74); x.lineTo(.03, -.96); x.fill(); } if (o.hood) { x.beginPath(); x.moveTo(.05, -.975); x.bezierCurveTo(-.07, -1.01, -.1, -.88, -.11, -.76); x.lineTo(.05, -.78); x.fill(); } x.fillRect(-.028, -.86, .06, .08); x.beginPath(); x.moveTo(-.035, -.815); x.bezierCurveTo(-.12, -.8, -.135, -.74, -.135, -.62); x.bezierCurveTo(-.13, -.4, -.12, -.2, -.14, 0); x.lineTo(.13, 0); x.bezierCurveTo(.1, -.24, .12, -.45, .125, -.64); x.bezierCurveTo(.12, -.75, .1, -.8, .035, -.815); x.fill(); x.lineCap = 'round'; if (o.staff) { x.lineWidth = .026; x.beginPath(); x.moveTo(.27, 0); x.lineTo(.24, -1.02); x.stroke(); x.lineWidth = .055; x.beginPath(); x.moveTo(.09, -.7); x.quadraticCurveTo(.15, -.56, .245, -.6); x.stroke(); } if (o.reach) { x.lineWidth = .05; x.beginPath(); x.moveTo(.09, -.72); x.quadraticCurveTo(.2, -.78, .25, -.95); x.stroke(); } x.restore(); };
  /* A cloud is a stack of sheets, each cut a little smaller than the one behind, from night blue down to the light at its heart */
  const CLOUD = ['#2B4672', '#3D5783', '#6C7391', '#B98A6A', '#F0BE74', '#FFE9B8'];
  const billow = (x, cx, cy, w, h, seed, n = 13) => { const r = rng(seed); x.beginPath(); x.ellipse(cx, cy, w * .4, h * .36, 0, 0, TAU); x.fill(); for (let i = 0; i < n; i++) { const a = i / n * TAU + r() * .3, low = sin(a) > .25 ? .72 : 1, q = h * lerp(.17, .33, r()) * low * (1 - .3 * abs(cos(a))); x.beginPath(); x.arc(cx + cos(a) * w * .4 * lerp(.9, 1.08, r()), cy + sin(a) * h * .3, q, 0, TAU); x.fill(); } };
  const column = (x, cx, top, bot, w, seed) => { const r = rng(seed), n = 9; for (let i = 0; i <= n; i++) { const u = i / n, y = lerp(bot, top, u), ww = w * lerp(.52, 1.12, pow(u, .8)); x.beginPath(); x.ellipse(cx, y, ww * .42, (bot - top) / n * .9, 0, 0, TAU); x.fill(); for (const s of [-1, 1]) { x.beginPath(); x.arc(cx + s * ww * lerp(.26, .42, r()), y + (r() - .5) * 8, ww * lerp(.18, .3, r()), 0, TAU); x.fill(); } } x.beginPath(); x.arc(cx, top, w * .42, 0, TAU); x.fill(); };

  /* ---------- The garden. day: as He made it. Then grey, the colour gone but every leaf still there. night: He comes looking.
     ash: the ground cursed, bare trees and thorns (Genesis 3:17-18), and only once God has spoken of them. anew: Revelation 22. ---------- */
  const garden = anew => {
    let W, H, U, gy, tall, D, N, A, F, ph; const gD = stack(), gN = stack(), gA = stack();
    const spots = l => { const r = rng(50 + l), out = [], n = tall ? [4, 4, 3][l] : [5, 5, 4][l]; for (const s of [-1, 1]) for (let i = 0; i < n; i++) { const v = (i + r() * .6) / n, y = lerp(tall ? .64 : [.12, -.02, -.06][l], 1.06, v); out.push([s < 0 ? -W * .035 : W * 1.035, y * H, (s < 0 ? 0 : PI) + s * lerp(-.1, -.8, r()) * (v > .55 ? 1 : -.42), U * lerp(.27, .42, r()) * [.95, 1, 1.05][l] * (tall ? .47 : 1), i + (s > 0 ? 1 : 0)]); } return out; };
    const leafy = l => x => spots(l).forEach(([px, py, a, L, i]) => (i + l) % 3 === 0 ? frond(x, px, py, a, L * 1.3) : blade(x, px, py, a, L * 1.1, L * ((i + l) % 3 === 1 ? .2 : .3), (i + l) % 3 === 2));
    const thorns = l => x => { const r = rng(80 + l); spots(l).forEach(([px, py, a, L]) => thorn(x, px, py, a, L * (tall ? 1.2 : 1.35), r)); };
    const size = (w, h) => {
      [gD, gN, gA].forEach(g => g.clear()); W = w; H = h; tall = w < h * .8; U = min(h, w * (tall ? 1.7 : .62)); gy = h * (tall ? .745 : .77); ph = U * .125;
      const far = (tall ? [.08, .3, .5, .7, .92] : [.13, .235, .335, .43, .57, .665, .77, .87]).map((a, i) => [a, U * (tall ? .2 : .24) * (1 + (i * 7 % 4) * .07), 5 + i]), mid = tall ? [[.1, .3, 31], [.9, .285, 36]] : [[.185, .46, 31], [.3, .33, 34], [.71, .32, 38], [.83, .47, 36]], full = [0, 0, W, H], low = y => [0, y, W, H], top = gy - U * (tall ? .4 : .5);
      const river = x => { x.globalCompositeOperation = 'destination-out'; const w = W * (tall ? .3 : .15); x.beginPath(); x.moveTo(W * .5 - w * .06, gy - H * .02); x.bezierCurveTo(W * .5 + w * .55, gy + H * .06, W * .5 - w * .95, gy + H * .09, W * .5 - w * .5, H + PAD); x.lineTo(W * .5 + w * .7, H + PAD); x.bezierCurveTo(W * .5 - w * .1, gy + H * .095, W * .5 + w * 1.05, gy + H * .06, W * .5 + w * .1, gy - H * .02); x.fill(); };
      const land = (g, c, sky, riv, lift, wood) => ({ sky: g.add(() => cut(full, sky, x => x.fillRect(-PAD, -PAD, W + PAD * 2, H + PAD * 2), { lift: 0, grain: .36, d: 1 })), river: g.add(() => cut(low(gy - H * .04), riv, x => x.fillRect(-PAD, gy - H * .035, W + PAD * 2, H), { lift: 0, d: 1 })), L: [
        g.add(() => cut(low(top), c[0], x => { hills(x, W, H, gy - H * .075, H * .014, 5, .4); far.forEach(([a, S, s]) => wood(x, a * W, gy - H * .06, S, s)); }, { seed: 1, dark: lift, sheen: .04 })), g.add(() => cut(low(top), c[1], x => { hills(x, W, H, gy - H * .035, H * .012, 4, 2); mid.forEach(([a, S, s]) => wood(x, a * W, gy - H * .02, U * S, s)); }, { seed: 2, dark: lift })), g.add(() => cut(low(gy - H * .03), c[2], x => { hills(x, W, H, gy + H * .012, H * .012, 4.4, 1.2); river(x); }, { seed: 3, dark: lift }))] });
      const front = (g, c, f, lift) => [3, 4, 5].map((k, l) => g.add(() => cut(tall ? low(H * .42) : full, c[k], f(l), { seed: 4 + l, dark: lift + .08, lift: 1.15 + l * .25, edge: 1.3 })));
      const cD = ['#CBD2AE', '#9DB38C', '#5C8A67', '#3F7159', '#225446', '#12392F'], cA = ['#CDC7BD', '#B3AFAA', '#8D8D90', '#7C7F88', '#5B606C', '#3E4452'], cN = ['#1F3256', '#1B2C4D', '#172643', '#142139', '#101B30', '#0C1526'];
      D = land(gD, cD, '#EFE3C9', '#BFD9D3', .34, tree); D.L.push(...front(gD, cD, leafy, .34)); const at = tall ? .1 : .3, S1 = U * (tall ? .3 : .33); F = { x: W * at + S1 * (tall ? .4 : .3), y0: gy - H * .02 - S1 * .5, y1: gy + H * (tall ? .034 : .052), r: U * (tall ? .017 : .0145) };
      D.fruit = gD.add(() => cut([-9, -9, 9, 9].map(v => v * U / 300), '#CC3F2B', x => { x.beginPath(); x.arc(0, 0, F.r, 0, TAU); x.fill(); x.fillRect(-F.r * .1, -F.r * 1.7, F.r * .2, F.r); }, { lift: .5, d: DPR }));
      const two = (g, c) => g.add(() => cut([-ph * .5, -ph * 1.05, ph * .5, 0], c, x => { person(x, -ph * .18, 0, ph); person(x, ph * .19, 0, ph * .93, { hair: 1, flip: 1 }); }, { lift: .6, d: DPR })), one = (g, c) => g.add(() => cut([-ph * .3, -ph * 1.05, ph * .3, 0], c, x => person(x, 0, 0, ph), { lift: .6, d: DPR }));
      D.two = two(gD, '#22382F'); D.one = one(gD, '#22382F');
      if (anew) { D.many = gD.add(() => cut([0, gy - ph * 1.1, W, gy + H * .1], '#22382F', x => { const n = tall ? 6 : 14, r = rng(5); for (let i = 0; i < n; i++) { const s = i % 2 ? 1 : -1, d = (floor(i / 2) + 1) / (n / 2); person(x, W * .5 + s * (W * (tall ? .06 : .075) + d * W * (tall ? .2 : .2)), gy + H * lerp(.02, .06, r()), ph * lerp(.72, 1, r()), { hair: i % 3 === 0, hood: i % 5 === 1, flip: s > 0, reach: i % 4 === 2 }); } }, { lift: .7 })); return; }
      N = land(gN, cN, NAVY[1], '#38527E', .55, tree); N.L.push(...front(gN, cN, leafy, .5)); N.two = two(gN, '#080E1A');
      A = land(gA, cA, '#DDD6CA', '#C4BEB5', .3, bare); A.L.push(...front(gA, cA, thorns, .3)); A.two = two(gA, '#3A404D');
    };
    const world = (x, S, k, o) => {
      const { t, up = () => 1, kind } = o, day = kind === 'day', dark = kind === 'night', lx = dark ? lerp(W * (tall ? -.05 : .1), W * (tall ? .6 : .635), o.look) : W * .5, ly = gy - H * (dark ? .085 : .1), show = a => { x.globalAlpha = k * a; };
      show(1); lay(x, S.sky()); if (kind !== 'ash') { const a = o.near; glow(x, lx, ly, U * (dark ? .72 : anew ? .95 : .62), '#F6B050', (dark ? .85 : .75) * a); glow(x, lx, ly, U * (anew ? .4 : .22), '#FFF3D0', a); }
      S.L.forEach((c, i) => {
        const u = up(i), side = i > 2; if (i === 2) { show(clamp(u * 2)); lay(x, S.river(), 0, (1 - u) * H * .3); show(1); }
        if (i === 3) { // everything that stands on the ground, before the leaves nearest you
          if (o.fruit && !o.loose) o.fruit(x); const man = (L, px, py, a, r = 1) => { if (a <= 0) return; show(a); lay(x, L, px, py + (1 - r) * ph); show(1); };
          if (day && !anew) { man(D.one(), W * .5 - ph * .18, gy + H * .038, o.adam * (1 - o.eve), o.adam); man(D.two(), W * .5, gy + H * .038, o.eve); } if (anew) { show(o.many); lay(x, D.many(), 0, (1 - o.many) * ph * .6); show(1); }
          if (dark) man(N.two(), W * (tall ? .66 : .725), gy + H * .042, 1); if (kind === 'ash') man(A.two(), W * (tall ? .3 : .42), gy + H * .05, 1);
        }
        lay(x, c(), side ? sin(t * .3 + i) * (kind === 'ash' ? .3 : 1.2) : 0, side ? sin(t * .24 + i * 2) * (kind === 'ash' ? .3 : 1.6) : (1 - u) * H * .45, side ? 1 + (1 - u) * .5 + o.step * (i - 2) * .025 : 1, W / 2, H * .62);
        if (dark && i < 2) { x.save(); x.globalCompositeOperation = 'lighter'; glow(x, lx, ly + H * .02, U * [.5, .34][i], '#E8953C', [.34, .3][i] * k); x.restore(); }
      }); if (o.fruit && o.loose) o.fruit(x); x.globalAlpha = 1; // once it comes loose it falls in front of everything, so you see it land
    };
    return { size, world, gD, gN, gA, get F() { return F; }, get D() { return D; }, get N() { return N; }, get A() { return A; }, get gy() { return gy; }, get tall() { return tall; }, get U() { return U; } };
  };

  /* ---------- Sinai, then the camp, then the glory over the tent (Exodus 19:18-20, 40:34) ---------- */
  const sinai = () => {
    let W, H, tall, cx, hy, tw, mw, mh, S, doors, C, stars, R, q1 = -99, q2 = -99, armed = 2; const g = stack();
    /* The mount quaked greatly (Exodus 19:18). A tremor as the cloud comes down, the full shake when it lands, and then the mountain is still.
       Pieces break off the ridges and tumble down the slope they were cut from; each path is worked out once, here, and played back. */
    const quake = s => s < 0 || s > 4.2 ? 0 : min(1, s / .16) * (s < 1.3 ? 1 : Math.exp((1.3 - s) * 1.5)), shape = (x, r, seed) => { const q = rng(seed), n = 6 + floor(q() * 3); x.beginPath(); for (let i = 0; i < n; i++) { const a = (i + q() * .6) / n * TAU, l = r * lerp(.66, 1.08, q()); x.lineTo(cos(a) * l, sin(a) * l * .84); } x.fill(); };
    const tumble = (L, u0, r, q) => {
      const at = v => { let i = 1; while (i < L.length - 1 && L[i][0] < v) i++; const [a, b] = [L[i - 1], L[i]], k = (b[1] - a[1]) / (b[0] - a[0] || 1); return [a[1] + (v - a[0]) * k, k]; }, peak = L.reduce((m, n) => n[1] < m[1] ? n : m)[0], dir = u0 * mw < peak ? -1 : 1, G = mh * 1.9, path = [], dt = 1 / 60;
      let px = u0 * mw, py = at(px)[0] - r * .3, vx = dir * mh * lerp(.1, .3, q()), vy = -mh * lerp(.12, .34, q()), a = q() * TAU, w = dir * lerp(2, 6, q()), still = 0;
      for (let n = 0; n < 330 && still < 6; n++) {
        path.push(px, py, a); vy += G * dt; px += vx * dt; py += vy * dt; a += w * dt; if (px < 2 || px > mw - 2) { vx = 0; px = clamp(px, 2, mw - 2); } const [gy, k] = at(px);
        if (py > gy - r * .45) { py = gy - r * .45; const l = hypot(1, k), nx = k / l, ny = -1 / l, vn = vx * nx + vy * ny, tx = 1 / l, ty = k / l, vt = (vx * tx + vy * ty) * .975; if (vn < 0) { const b = vn < -mh * .12 ? -vn * lerp(.26, .46, q()) : 0; vx = tx * vt + nx * b; vy = ty * vt + ny * b; } w = vt / r * .6; still = abs(vt) < mh * .03 && abs(k) < .7 ? still + 1 : 0; }
      } return path;
    };
    const line = (pts, r, rough) => { let a = pts; for (let k = 0, q = rough; k < 4; k++, q *= .52) a = a.flatMap((p, i) => i < a.length - 1 ? [p, [(p[0] + a[i + 1][0]) / 2, (p[1] + a[i + 1][1]) / 2 + (r() - .5) * q]] : [p]); return a; }, ridge = (x, a) => { x.beginPath(); a.forEach(p => x.lineTo(...p)); x.lineTo(a[a.length - 1][0], mh + PAD); x.lineTo(a[0][0], mh + PAD); x.fill(); };
    return { g, get hy() { return hy; }, get cx() { return cx; }, size(w, h) {
      g.clear(); W = w; H = h; tall = w < h * .8; cx = w * (tall ? .5 : .69); hy = h * (tall ? .79 : .7); tw = tall ? W * .86 : W * .47; mw = tall ? W * 1.5 : W * .86; mh = H * (tall ? .44 : .62); doors = {}; const r0 = rng(3); stars = Array.from({ length: tall ? 34 : 70 }, () => [r0() * W, r0() * H * .6, lerp(.7, 2.1, r0())]);
      const M = (c, k, seed, dx) => { const a = line([[0, mh], [mw * .12, mh * .84], [mw * .22, mh * .8], [mw * .33, mh * (.52 + k)], [mw * .41, mh * (.44 + k)], [mw * (.5 + dx), mh * (.06 + k)], [mw * .57, mh * (.26 + k)], [mw * .64, mh * (.33 + k)], [mw * .75, mh * (.62 + k * .5)], [mw * .87, mh * .8], [mw, mh]], rng(seed), mh * .05), im = g.add(() => cut([0, 0, mw, mh], c, x => ridge(x, a), { seed, lift: 1.1, edge: 1.3 })); im.line = a; return im; };
      S = { sky: g.add(() => cut([0, 0, W, H], NAVY[0], x => { x.fillRect(-PAD, -PAD, W + PAD * 2, H + PAD * 2); x.globalCompositeOperation = 'destination-out'; stars.forEach(([a, b, s]) => { x.beginPath(); x.arc(a, b, s, 0, TAU); x.fill(); }); }, { lift: .25 })), M: [M('#1E3259', 0, 4, 0), M('#1A2C4F', .2, 9, .035), M('#162645', .42, 14, -.05)] }; // the stars are pin pricks
      // what breaks off: [how far along the ridge, how big, when], for each of the three sheets; then the chips that come with it
      const rr = rng(23), big = mh * (tall ? .034 : .028), cuts = ['#3A5688', '#33507F', '#2C4672'].map((c, i) => [0, 1].map(n => { const r = big * [1.25, .8][n]; return { r, im: g.add(() => cut([-r * 1.1, -r * 1.1, r * 1.1, r * 1.1], c, x => shape(x, r, 5 + i * 7 + n), { seed: 3 + i * 2 + n, lift: .6, edge: 1, d: DPR })) }; }));
      R = [[[.46, 0, .05], [.535, 1, .2], [.56, 0, .5], [.43, 1, .75], [.62, 1, 1.05]], [[.49, 1, .12], [.585, 0, .3], [.4, 0, .62], [.66, 1, .9]], [[.38, 1, .22], [.52, 0, .42], [.47, 1, .85], [.61, 0, 1.15]]].map((l, i) => { const L = S.M[i].line; return [...l.map(([u, n, d]) => ({ q: cuts[i][n], d, path: tumble(L, u, cuts[i][n].r, rr) })), ...Array.from({ length: tall ? 6 : 9 }, () => { const r = mh * lerp(.006, .012, rr()); return { c: ['#4A6796', '#3F5B8A', '#365080'][i], r, d: rr() * 1.3, seed: floor(rr() * 99), path: tumble(L, lerp(.36, .68, rr()), r, rr) }; })]; });
      const cw = mh * 1.02, chh = mh * .5; C = { cw, chh, back: CLOUD.map((c, i) => g.add(() => { const k = 1 - i * .155; return cut([-cw * .62, -chh * .72, cw * .62, chh * .6], c, x => billow(x, [0, .02, -.02, .015, 0, 0][i] * cw, i * chh * .035, cw * k, chh * k, 21 + i * 5, 15 - i), { seed: i, lift: .8, edge: 1.2, rim: i > 3 ? .5 : .8, d: 1.2 }); })), front: [['#35507E', .62, .19, 41, -.2, .19], ['#2B4672', .74, .2, 47, .14, .25]].map(([c, a, b, s, dx, dy]) => ({ dx: dx * mh, dy: dy * mh, im: g.add(() => cut([-mh * a * .62, -mh * b * .8, mh * a * .62, mh * b * .75], c, x => billow(x, 0, 0, mh * a, mh * b, s, 12), { seed: s, lift: 1.2, edge: 1.2 })) })) };
      const top = H * .02, bot = 0, pw = tw * .3; S.pillar = [CLOUD[0], CLOUD[1], CLOUD[2], CLOUD[3], CLOUD[4], CLOUD[5]].map((c, i) => g.add(() => cut([-pw * .9, -H * .56, pw * .9, 30], c, x => column(x, 0, -H * lerp(tall ? .3 : .46, tall ? .19 : .3, i / 5), -2, pw * (1 - i * .155), 61 + i * 3), { seed: i, lift: .7, edge: 1.1, rim: i > 3 ? .5 : .8, d: 1.2 }))); void top; void bot;
      const tent = (x, px, py, z, door) => { x.beginPath(); x.moveTo(px - z * 1.2, py); x.quadraticCurveTo(px - z * .4, py - z * .42, px - z * .06, py - z); x.lineTo(px + z * .06, py - z); x.quadraticCurveTo(px + z * .4, py - z * .42, px + z * 1.2, py); x.fill(); if (door) { x.save(); x.globalCompositeOperation = 'destination-out'; x.beginPath(); x.moveTo(px - z * .1, py + 1); x.lineTo(px, py - z * .52); x.lineTo(px + z * .1, py + 1); x.fill(); x.restore(); } };
      const row = (i, c, y, z0, n, seed, gap, door) => { const r = rng(seed), list = []; for (let k = 0; k < n; k++) { const px = (k + .5 + (r() - .5) * .5) / n * W, z = z0 * lerp(.8, 1.25, r()), on = r() < door; if (abs(px - cx) >= gap) list.push([px, y + H * .008, z, on]); } doors[i] = list.filter(d => d[3]); return g.add(() => cut([0, y - z0 * 1.4, W, H], c, x => { hills(x, W, H, y, H * .006, 5, seed); list.forEach(([a, b, z, on]) => tent(x, a, b, z, on)); }, { seed, lift: 1 })); };
      S.camp = [row(0, NAVY[2], hy - H * .02, H * .036, tall ? 8 : 17, 5, tw * .54, .8), row(1, NAVY[3], hy + H * .085, H * .07, tall ? 4 : 9, 9, tw * .36, .7), row(2, NAVY[4], hy + H * .2, H * .15, tall ? 2 : 4, 13, 0, .6)];
      const fh = tw * .13; S.fence = g.add(() => cut([0, 0, tw, fh], '#CDBF9F', x => { for (let i = 0; i < 10; i++) { if (i > 2 && i < 7) continue; const a = i / 10 * tw; x.beginPath(); x.moveTo(a + 2, fh * .06); x.quadraticCurveTo(a + tw * .05, fh * .17, a + tw * .1 - 2, fh * .06); x.lineTo(a + tw * .1 - 2, fh); x.lineTo(a + 2, fh); x.fill(); } }, { seed: 7, lift: .6, sheen: .3, d: DPR }));
      S.gate = ['#2F4A9A', '#5B3A86', '#9C2F43'].map((c, k) => g.add(() => cut([0, 0, tw * .4, fh], c, x => { for (let i = k; i < 12; i += 3) x.fillRect(i / 12 * tw * .4 + .8, fh * .04, tw * .4 / 12 - 1.6, fh * .96); }, { seed: 8 + k, lift: .5, d: DPR })));
      S.tab = g.add(() => cut([0, 0, tw * .42, tw * .2], '#7A4634', x => { const w = tw * .42, h = tw * .2; x.beginPath(); x.moveTo(0, h); x.quadraticCurveTo(w * .14, h * .5, w * .2, h * .04); x.quadraticCurveTo(w * .5, h * .1, w * .8, h * .04); x.quadraticCurveTo(w * .86, h * .5, w, h); x.fill(); }, { seed: 6, lift: 1.1, d: DPR }));
    }, draw(x, o, t) {
      const { down, pan, rise, raised, glory, push } = o, k = lerp(1, tall ? .56 : .62, pan), base = lerp(H * 1.02, hy + H * .01, pan), h2 = mh * k, top = base - h2, mx = lerp(W * (tall ? .5 : .69), cx, pan), hot = down * (1 - glory), beat = 1 + .03 * sin(t * 2.3) + .02 * sin(t * 5.1);
      x.save(); if (push > 0) { const s = 1 + push * .1; x.translate(cx, hy); x.scale(s, s); x.translate(-cx, -hy); }
      x.fillStyle = NAVY[0]; x.fillRect(-W, -H, W * 3, H * 3); if (S.sky()) { LIGHT(x, 0, 0, W, H, mx, top, max(W, H) * 1.6, .9); lay(x, S.sky()); } const cy = lerp(-H * .3, top + h2 * .015, down);
      // the cloud on the mountain, its heart burning (Exodus 19:18)
      if (glory < 1) glow(x, mx, cy, h2 * .9, '#F0A248', .55 * hot);
      if (down < .3) { armed = 2; q1 = q2 = -99; } else if (!reduce && armed && [...S.M, ...C.back, ...R.flat().filter(o => o.q).map(o => o.q.im)].filter(f => !f()).length === 0) { if (armed > 1 && down > .4) { armed = 1; if (pan < .5) q1 = t, lively = t + 4.2, rush = 0; } if (armed > 0 && down > .88) { armed = 0; if (pan < .5) q2 = t, lively = t + 5.5, rush = 0; else q2 = -50; } }
      const q = mh * .0125 * max(.5 * quake(t - q1), quake(t - q2));
      S.M.forEach((m, i) => {
        const jx = q ? q * (.6 * sin(t * 61 + i * 2.1) + .4 * sin(t * 43 + i * 5)) : 0, jy = q ? q * .6 * (.6 * sin(t * 53 + i * 3.7) + .4 * sin(t * 71 + i)) : 0;
        lay(x, m(), mx - mw / 2 + jx, base - mh + i * H * .012 + jy, k, mw / 2, mh);
        R[i].forEach(o => { const s = t - q2 - o.d; if (q2 === -99 || s < 0) return; const n = min(floor(s * 60), o.path.length / 3 - 1) * 3, im = o.q && o.q.im(); if (o.q && !im) return; x.save(); x.translate(mx + (o.path[n] - mw / 2) * k + jx, base + (o.path[n + 1] - mh) * k + i * H * .012 + jy); x.scale(k, k); x.rotate(o.path[n + 2]); if (im) lay(x, im, 0, 0, 1, 0, 0); else { x.fillStyle = o.c; shape(x, o.r, o.seed); } x.restore(); });
        if (hot > 0) { x.save(); x.globalCompositeOperation = 'lighter'; glow(x, mx, top + h2 * (.04 + i * .16), h2 * [.42, .3, .2][i], '#D9822F', [.46, .3, .16][i] * hot * beat); x.restore(); } });
      if (glory < 1) { C.back.forEach((im, i) => { const s = k * (i > 3 ? beat : 1), a = i > 2 ? hot : 1 - glory; if (a <= 0) return; x.globalAlpha = a; lay(x, im(), mx + sin(t * .22 + i * 1.3) * (5 - i), cy + sin(t * .3 + i) * 2 - i * 1.5, s, 0, 0); }); x.globalAlpha = 1; x.save(); x.globalCompositeOperation = 'lighter'; glow(x, mx, cy, h2 * .34 * beat, '#FFB95A', .5 * hot); x.restore(); }
      if (glory < 1) { x.globalAlpha = (1 - glory) * clamp(down * 1.4 - .3); C.front.forEach((c, i) => lay(x, c.im(), mx + c.dx * k + sin(t * .2 + i * 2) * 7 + (1 - down) * W * (i ? .3 : -.3), top + c.dy * k, k, 0, 0)); x.globalAlpha = 1; }
      if (rise > 0) {
        const layer = i => { const u = pop(rise, i * .14, .62 + i * .15), dy = (1 - u) * H * .4; if (!S.camp[i]()) return; doors[i].forEach(([a, b, z], n) => { x.fillStyle = mix('#E8993C', '#FFD890', .5 + .5 * sin(t * 2 + n)); x.fillRect(a - z * .16, b + dy - z * .56, z * .32, z * .58); }); lay(x, S.camp[i](), 0, dy); x.save(); x.globalCompositeOperation = 'lighter'; doors[i].forEach(([a, b, z]) => glow(x, a, b + dy - z * .2, z * .75, '#C9772A', .3 * u)); x.restore(); };
        layer(0);
        if (raised > 0) {
          const dy = (1 - pop(raised, 0, 1)) * H * .3, fy = hy + H * .03 + dy, fh = tw * .13, ty = fy - fh * .8 - tw * .155; x.save(); x.beginPath(); x.rect(-W, -H, W * 3, H + fy + 6); x.clip();
          // the cloud leaves the mountain and stands over the tent, night blue outside, fire at its heart (Exodus 40:38). Every sheet only drifts slowly sideways
          if (glory > 0) { const oy = lerp(cy - ty, 0, ease(glory, 0, .8)); glow(x, cx, ty - H * .16 + oy, H * .42, '#F0A248', .6 * glory); S.pillar.forEach((im, i) => { const u = ease(glory, i * .09, .5 + i * .1); if (u <= 0) return; x.globalAlpha = u; lay(x, im(), cx + sin(t * .24 + i * 1.4) * max(3, 6 - i), ty + 10 + oy + (1 - u) * -H * .06, lerp(.7, 1, u), 0, 0); }); x.globalAlpha = 1; x.save(); x.globalCompositeOperation = 'lighter'; glow(x, cx, ty - H * .1, H * .2, '#FFB95A', .42 * glory); x.restore(); }
          lay(x, S.tab(), cx - tw * .21, fy - fh * .8 - tw * .16); if (S.fence()) x.fillStyle = mix('#22304C', '#FFE0A0', lerp(.1, 1, glory)), x.fillRect(cx - tw / 2 + 3, fy - fh * .92, tw - 6, fh * .92); if (glory > 0) glow(x, cx, fy - fh * .4, tw * .5, '#FFF6DC', .7 * glory);
          lay(x, S.fence(), cx - tw / 2, fy - fh); S.gate.forEach(q => lay(x, q(), cx - tw * .2, fy - fh)); x.save(); x.globalCompositeOperation = 'lighter'; glow(x, cx, fy - fh * .4, tw * .62, '#E8953C', .36 * glory); x.restore(); x.restore();
        }
        layer(1); if (glory > 0) { x.save(); x.globalCompositeOperation = 'lighter'; x.translate(cx, hy + H * .05); x.scale(1, .16); glow(x, 0, 0, tw * .9, '#E08A34', .5 * glory); x.restore(); } layer(2);
      }
      x.restore();
    } };
  };

  /* ---------- What the tabernacle held, each cut out of its own sheet, with the light behind it. w by h, standing on the bottom edge ---------- */
  const flameCut = (x, px, py, w, h) => { x.beginPath(); x.moveTo(px, py - h); x.quadraticCurveTo(px + w * .9, py - h * .32, px, py); x.quadraticCurveTo(px - w * .9, py - h * .32, px, py - h); x.fill(); };
  const horns = (x, w, y, h, a, b) => { for (const s of [0, 1]) { x.save(); x.translate(s ? w * b : w * a, y + 1); x.scale(s ? -1 : 1, 1); x.beginPath(); x.moveTo(0, 0); x.quadraticCurveTo(-w * .01, -h * .08, -w * .04, -h * .13); x.quadraticCurveTo(w * .05, -h * .08, w * .075, 0); x.fill(); x.restore(); } };
  const PIECE = {
    gate: [1.36, (x, w, h) => { const b = (a, c, d, e) => x.fillRect(w * a, h * c, w * d, h * e); b(0, .1, 1, .035); for (const a of [0, .19, .79, .98]) b(a, .1, .02, .9); for (let i = 0; i < 3; i++) for (const s of [0, 1]) { const px = s ? .835 + i * .05 : .045 + i * .05; b(px, .19, .016, .76); } x.beginPath(); x.moveTo(w * .235, h * .18); x.lineTo(w * .765, h * .18); x.bezierCurveTo(w * .74, h * .5, w * .66, h * .7, w * .765, h); x.lineTo(w * .235, h); x.bezierCurveTo(w * .34, h * .7, w * .26, h * .5, w * .235, h * .18); x.fill(); }],
    altar: [1.02, (x, w, h) => { const y = h * .46; x.beginPath(); for (const [px, s] of [[.3, .55], [.42, .85], [.52, 1], [.62, .8], [.72, .5]]) { const b = y - h * .035, hh = h * .4 * s; x.moveTo(w * (px - .055), b); x.bezierCurveTo(w * (px - .09), b - hh * .4, w * (px - .01), b - hh * .6, w * (px + .008), b - hh); x.bezierCurveTo(w * (px + .03), b - hh * .62, w * (px + .09), b - hh * .42, w * (px + .055), b); x.closePath(); } x.fill(); x.fillRect(w * .26, y - h * .06, w * .5, h * .025); const box = (a, b, c, d) => x.fillRect(w * a, h * b, w * c, h * d); box(.14, .46, .72, .05); horns(x, w, y, h, .14, .86); box(.17, .54, .66, .035); box(.17, .93, .66, .07); for (let r = 0; r < 3; r++) for (let i = 0; i < 9; i++) { const a = .17 + .66 * (i + .5) / 9, b = .645 + r * .1, dx = .66 / 9 * .4, dy = .042; x.beginPath(); x.moveTo(w * a, h * (b - dy)); x.lineTo(w * (a + dx), h * b); x.lineTo(w * a, h * (b + dy)); x.lineTo(w * (a - dx), h * b); x.fill(); } }],
    basin: [1.12, (x, w, h) => { const c = w / 2; for (let i = 0; i < 3; i++) { x.lineWidth = h * .016; x.lineCap = 'round'; const e = w * (.36 - i * .1), y = h * (.24 - i * .055); x.beginPath(); for (let j = 0; j <= 20; j++) x.lineTo(c - e + e * 2 * j / 20, y + sin(j * .95 + i) * h * .009); x.stroke(); } x.beginPath(); x.moveTo(w * .04, h * .31); x.lineTo(w * .96, h * .31); x.bezierCurveTo(w * .93, h * .56, w * .72, h * .64, c + w * .05, h * .65); x.lineTo(c - w * .05, h * .65); x.bezierCurveTo(w * .28, h * .64, w * .07, h * .56, w * .04, h * .31); x.fill(); x.beginPath(); x.moveTo(c - w * .045, h * .675); x.lineTo(c + w * .045, h * .675); x.bezierCurveTo(c + w * .06, h * .86, c + w * .2, h * .92, c + w * .25, h); x.lineTo(c - w * .25, h); x.bezierCurveTo(c - w * .2, h * .92, c - w * .06, h * .86, c - w * .045, h * .675); x.fill(); }],
    lamp: [1, (x, w, h) => { const c = w / 2, top = h * .13, q = h * .034; x.lineWidth = q; x.lineCap = 'round'; [1, 2, 3].forEach(i => { const R = w * .145 * i; x.beginPath(); x.moveTo(c - R, top + q); x.bezierCurveTo(c - R, top + R * 1.02, c - R * .62, top + h * .1 + R * 1.02, c, top + h * .12 + R * 1.06); x.bezierCurveTo(c + R * .62, top + h * .1 + R * 1.02, c + R, top + R * 1.02, c + R, top + q); x.stroke(); }); x.fillRect(c - q * .6, top, q * 1.2, h * .76); [-3, -2, -1, 0, 1, 2, 3].forEach(i => { const px = c + i * w * .145; x.beginPath(); x.moveTo(px - q * 1.15, top + q * .1); x.quadraticCurveTo(px, top + q * 1.7, px + q * 1.15, top + q * .1); x.fill(); flameCut(x, px, top - q * .35, q * 1.1, q * 2.7); }); x.beginPath(); x.moveTo(c - q * .8, h * .84); x.bezierCurveTo(c - w * .04, h * .93, c - w * .16, h * .94, c - w * .2, h); x.lineTo(c + w * .2, h); x.bezierCurveTo(c + w * .16, h * .94, c + w * .04, h * .93, c + q * .8, h * .84); x.fill(); }],
    bread: [1.16, (x, w, h) => { for (const s of [.31, .69]) for (let i = 0; i < 6; i++) { x.beginPath(); x.ellipse(w * (s + (i % 2 ? .008 : -.006)), h * (.49 - i * .078), w * .155, h * .029, 0, 0, TAU); x.fill(); } x.fillRect(w * .05, h * .545, w * .9, h * .075); for (let i = 0; i < 15; i++) { x.beginPath(); x.arc(w * (.09 + i * .0585), h * .652, h * .011, 0, TAU); x.fill(); } for (const p of [.09, .84]) { x.beginPath(); x.moveTo(w * p, h * .68); x.lineTo(w * (p + .07), h * .68); x.lineTo(w * (p + .05), h); x.lineTo(w * (p + .02), h); x.fill(); } x.fillRect(w * .19, h * .84, w * .62, h * .03); }],
    incense: [.72, (x, w, h) => { const c = w / 2, y = h * .47; x.lineCap = 'round'; for (const [a, b, l] of [[-.09, .05, .84], [.06, -.06, 1], [.18, .04, .7]]) { x.lineWidth = w * .035; x.beginPath(); for (let i = 0; i <= 26; i++) { const u = i / 26; x.lineTo(c + w * a + sin(u * 6.4 + a * 30) * w * (.03 + .06 * u) + b * u * w, y - h * .045 - u * l * h * .4); } x.stroke(); } x.fillRect(w * .1, y, w * .8, h * .045); horns(x, w * 1, y, h * .9, .1, .9); for (const [a, b] of [[.545, .17], [.74, .17]]) { x.save(); x.beginPath(); x.rect(w * .17, h * a, w * .66, h * b); x.rect(w * .26, h * (a + .035), w * .48, h * (b - .07)); x.fill('evenodd'); x.beginPath(); x.moveTo(c, h * (a + .045)); x.lineTo(c + w * .09, h * (a + b / 2)); x.lineTo(c, h * (a + b - .045)); x.lineTo(c - w * .09, h * (a + b / 2)); x.fill(); x.restore(); } x.fillRect(w * .1, h * .94, w * .8, h * .06); }]
  };
  const ARK = (x, w, h) => { x.fillRect(w * .24, h * .6, w * .52, h * .06); x.fillRect(w * .27, h * .69, w * .46, h * .22); x.fillRect(w * .02, h * .78, w * .22, h * .03); x.fillRect(w * .76, h * .78, w * .22, h * .03); x.fillRect(w * .29, h * .93, w * .05, h * .05); x.fillRect(w * .66, h * .93, w * .05, h * .05); for (const m of [-1, 1]) for (let f = 0; f < 5; f++) { x.beginPath(); x.moveTo(w * (.5 + m * (.235 - f * .02)), h * (.56 - f * .015)); x.quadraticCurveTo(w * (.5 + m * (.27 - f * .02)), h * (.26 + f * .045), w * (.5 + m * (.035 + f * .012)), h * (.14 + f * .062)); x.quadraticCurveTo(w * (.5 + m * (.2 - f * .015)), h * (.3 + f * .05), w * (.5 + m * (.205 - f * .02)), h * (.56 - f * .015)); x.fill(); } };

  /* ---------- People, each cut with a small window the light can come to live in (1 Corinthians 3:16) ---------- */
  const crowd = () => {
    let W, H, rows; const g = stack();
    const bust = (x, s, kind) => { x.beginPath(); x.moveTo(-s * .62, s * 4); x.lineTo(-s * .62, s * 1.3); x.bezierCurveTo(-s * .64, s * .62, -s * .5, s * .5, -s * .17, s * .4); x.lineTo(-s * .14, s * .16); x.lineTo(s * .14, s * .16); x.lineTo(s * .17, s * .4); x.bezierCurveTo(s * .5, s * .5, s * .64, s * .62, s * .62, s * 1.3); x.lineTo(s * .62, s * 4); x.fill(); x.beginPath(); x.ellipse(0, 0, s * .25, s * .31, 0, 0, TAU); x.fill();
      if (kind === 0) { x.beginPath(); x.ellipse(0, -s * .1, s * .36, s * .37, 0, 0, TAU); x.fill(); } else if (kind === 1) { x.beginPath(); x.ellipse(0, -s * .06, s * .27, s * .3, 0, 0, TAU); x.fill(); x.beginPath(); x.arc(0, -s * .42, s * .13, 0, TAU); x.fill(); } else if (kind === 2) { x.beginPath(); x.moveTo(-s * .27, s * .02); x.bezierCurveTo(-s * .44, -s * .5, -s * .1, -s * .62, s * .12, -s * .52); x.bezierCurveTo(s * .42, -s * .46, s * .34, -s * .1, s * .27, s * .02); x.fill(); } else if (kind === 4) { x.beginPath(); x.moveTo(-s * .33, s * .56); x.bezierCurveTo(-s * .36, s * .1, -s * .38, -s * .42, 0, -s * .42); x.bezierCurveTo(s * .38, -s * .42, s * .36, s * .1, s * .33, s * .56); x.fill(); } };
    const size = (w, h) => { g.clear(); W = w; H = h; const r = rng(44), C = ['#5B7096', '#38517D', '#1F3560']; rows = C.map((c, q) => { const s = h * lerp(.2, .32, q / 2) * (w < 600 ? .82 : 1), n = Math.ceil(w / (s * 1.32)) + 1, all = []; for (let i = 0; i < n; i++) { const px = (i + (q % 2 ? .1 : .6)) * s * 1.32 - s * .3 + (r() - .5) * s * .2, py = h * (.3 + q * .2) + (r() - .5) * s * .3 + (r() < .14 ? s * .42 : 0); all.push({ x: px, y: py, s: s * lerp(.88, 1.06, r()), k: floor(r() * 6), d: hypot(px - w / 2, (py - h * .62) * 1.4) / w }); } return { all, im: g.add(() => cut([0, 0, W, H], c, x => all.forEach(m => { x.save(); x.translate(m.x, m.y); bust(x, m.s, m.k); x.globalCompositeOperation = 'destination-out'; flameCut(x, 0, m.s * 1.06, m.s * .17, m.s * .42); x.restore(); }), { seed: q + 2, lift: 1, dark: .4 })) }; }); };
    const draw = (x, p, t) => { x.clearRect(0, 0, W, H); const reach = ease(p, .1, .8) * .75; rows.forEach(R => { if (!R.im()) return; const on = m => clamp((reach - m.d) * 9); R.all.forEach((m, i) => { const a = on(m); x.fillStyle = mix('#142038', '#FFE2A0', a); x.fillRect(m.x - m.s * .2, m.y + m.s * .6, m.s * .4, m.s * .5); if (a > 0) glow(x, m.x, m.y + m.s * .92, m.s * .2, '#FFFBEC', a); void i; }); lay(x, R.im(), 0, 0); x.save(); x.globalCompositeOperation = 'lighter'; R.all.forEach((m, i) => { const a = on(m); if (a > 0) glow(x, m.x, m.y + m.s * .9, m.s * .62 * (1 + .06 * sin(t * 3 + i * 1.9)), '#D98430', .5 * a); }); x.restore(); }); const q = x.createLinearGradient(0, H * .82, 0, H); q.addColorStop(0, rgba(CREAM, 0)); q.addColorStop(1, CREAM); x.fillStyle = q; x.fillRect(0, H * .82, W, H * .18); };
    return { size, draw, stacks: [g] };
  };

  /* ---------- The five cards on "He never stopped coming" ---------- */
  const CARDS = [
    { holes: x => { x.beginPath(); x.arc(330, 262, 104, PI, 0); x.fill(); flameCut(x, 176, 268, 20, 118); }, tops: [['#1A2C4F', x => { tree(x, 62, 268, 170, 5); tree(x, 128, 270, 130, 8); }], ['#13213D', x => hills(x, 520, 390, 268, 5, 4, 1)], ['#0C1526', x => { person(x, 312, 290, 104); person(x, 356, 292, 97, { hair: 1, flip: 1 }); }]] },
    { holes: x => { x.beginPath(); x.arc(352, 205, 92, 0, TAU); x.fill(); }, tops: [['#1A2C4F', x => hills(x, 520, 390, 250, 16, 5, 2.4)], ['#13213D', x => { x.beginPath(); x.moveTo(-60, 440); x.lineTo(-60, 352); x.bezierCurveTo(120, 350, 220, 262, 340, 254); x.bezierCurveTo(430, 250, 500, 262, 580, 258); x.lineTo(580, 440); x.fill(); }], ['#0C1526', x => person(x, 292, 268, 112, { hood: 1 })]] },
    { holes: x => x.fillRect(243, 206, 24, 22), tops: [['#9A3B3C', 0], ['#B9743A', 1], ['#C9A24A', 2], ['#4F7A5C', 3], ['#3F639A', 4]].map(([c, i]) => [c, x => { x.lineWidth = 13; x.beginPath(); x.arc(255, 268, 176 - i * 15, PI, 0); x.stroke(); }]).concat([['#6B4632', x => { x.beginPath(); x.moveTo(130, 236); x.bezierCurveTo(140, 292, 176, 304, 255, 304); x.bezierCurveTo(334, 304, 370, 292, 380, 236); x.lineTo(352, 244); x.lineTo(158, 244); x.fill(); x.fillRect(180, 192, 150, 54); x.beginPath(); x.moveTo(162, 196); x.lineTo(194, 164); x.lineTo(316, 164); x.lineTo(348, 196); x.fill(); x.globalCompositeOperation = 'destination-out'; x.fillRect(243, 206, 24, 22); }], ['#2C4775', x => { x.beginPath(); x.moveTo(-60, 440); x.lineTo(-60, 278); for (let i = -1; i < 10; i++) x.quadraticCurveTo(i * 60 + 30, 256, i * 60 + 60, 278); x.lineTo(640, 440); x.fill(); }], ['#1C3054', x => { x.beginPath(); x.moveTo(-60, 440); x.lineTo(-60, 316); for (let i = -1; i < 10; i++) x.quadraticCurveTo(i * 64 + 8, 292, i * 64 + 40, 316); x.lineTo(640, 440); x.fill(); }]]) },
    { holes: x => { const r = rng(8); for (let i = 0; i < 90; i++) { x.beginPath(); x.arc(14 + r() * 492, 12 + r() * 220, .9 + r() * r() * 3.4, 0, TAU); x.fill(); } x.beginPath(); x.moveTo(376, 306); x.lineTo(392, 226); x.lineTo(408, 306); x.fill(); }, tops: [['#1A2C4F', x => { x.beginPath(); x.moveTo(290, 304); x.quadraticCurveTo(366, 254, 386, 182); x.lineTo(398, 182); x.quadraticCurveTo(418, 254, 494, 304); x.fill(); x.globalCompositeOperation = 'destination-out'; x.beginPath(); x.moveTo(376, 306); x.lineTo(392, 226); x.lineTo(408, 306); x.fill(); }], ['#13213D', x => hills(x, 520, 390, 300, 6, 4, 2)], ['#0C1526', x => person(x, 178, 318, 128, { staff: 1, hood: 1 })]] },
    { holes: x => { for (const [a, b, w, h] of [[300, 292, 62, 214], [250, 290, 40, 146], [352, 290, 42, 152], [216, 288, 24, 92], [386, 288, 24, 96]]) flameCut(x, a, b, w, h); }, tops: [['#4A2C20', x => { const r = rng(4), go = (a, b, an, l, w, d) => { const c = a + sin(an) * l, e = b - cos(an) * l; x.lineWidth = w; x.lineCap = 'round'; x.beginPath(); x.moveTo(a, b); x.lineTo(c, e); x.stroke(); if (d < 4) for (const s of [-1, 1]) go(c, e, an + s * lerp(.25, .55, r()), l * .78, w * .68, d + 1); }; for (const a of [-.75, -.25, .2, .7]) go(300, 296, a, 40, 7, 0); }], ['#13213D', x => hills(x, 520, 390, 290, 5, 4, .6)], ['#0C1526', x => person(x, 112, 306, 124, { staff: 1, hood: 1 })]] }
  ];
  const card = (i, lit) => { const C = CARDS[i], W = 520, H = 390, box = [0, 0, W, H], round = x => { x.beginPath(); x.roundRect ? x.roundRect(0, 0, W, H, 16) : x.rect(0, 0, W, H); }; return sheet(W + PAD * 2, H + PAD * 2, x => { x.translate(PAD, PAD); const base = cut(box, NAVY[1], q => { round(q); q.fill(); q.globalCompositeOperation = 'destination-out'; C.holes(q); }, { seed: i, lift: 1.2, dark: .6 }), c = [[330, 230], [352, 205], [255, 217], [300, 160], [300, 220]][i]; x.save(); round(x); x.clip(); LIGHT(x, 0, 0, W, H, c[0], c[1], 330, lit); x.restore(); lay(x, base); if (lit) { x.save(); round(x); x.clip(); x.globalCompositeOperation = 'lighter'; glow(x, c[0], c[1], 230, '#C9772A', .42); x.restore(); } x.save(); round(x); x.clip(); C.tops.forEach(([col, f], n) => { const L = cut(box, col, f, { seed: n + i, lift: .8 }); lay(x, L); drop(L.c); }); if (lit) { x.globalCompositeOperation = 'lighter'; glow(x, c[0], c[1], 170, '#E8953C', .22); } x.restore(); drop(base.c); }, 1.5); };

  /* ---------- The lesson: a pop-up book, with the whole story standing up out of its pages ---------- */
  const book = () => {
    let W, H, U, cx, by, L; const g = stack();
    const size = (w, h) => {
      g.clear(); W = w; H = h; U = min(w * .92, h * 1.36); cx = w / 2; by = h * .76; const u = U / 100, at = (x, y) => [cx + x * u, by + y * u], add = (x0, y0, x1, y1, c, f, o) => g.add(() => cut([x0 * u, y0 * u, x1 * u, y1 * u], c, x => { x.scale(u, u); f(x); }, o));
      const page = s => x => { x.beginPath(); x.moveTo(0, -9); x.quadraticCurveTo(s * 14, -14, s * 40, -9.5); x.lineTo(s * 46, 8); x.quadraticCurveTo(s * 16, 1.5, 0, 9); x.fill(); };
      const P = (x, y, L2) => ({ x: cx + x * u, y: by + y * u, im: L2 });
      L = { u, cover: add(-50, -12, 50, 14, '#0E1930', x => { x.beginPath(); x.moveTo(-42, -11); x.lineTo(42, -11); x.lineTo(49, 10.5); x.quadraticCurveTo(18, 5, 0, 12.5); x.quadraticCurveTo(-18, 5, -49, 10.5); x.fill(); }, { lift: 1.4, dark: .6 }), pages: [2, 1, 0].flatMap(n => [-1, 1].map(s => ({ dy: n * .9, im: add(s < 0 ? -47 : 0, -15, s < 0 ? 0 : 47, 10, ['#F4EAD3', '#E6D9BC', '#D6C7A5'][n], page(s), { seed: n + s + 2, lift: n ? .3 : .5, dark: .4 }) }))),
        pops: [ // back to front, and each comes up in its turn
          P(0, -7, add(-34, -36, 34, 0, '#2A4675', x => { x.beginPath(); for (const [a, b] of [[-34, 0], [-25, -9], [-18, -12], [-9, -27], [-4, -33], [2, -28], [8, -22], [15, -20], [24, -9], [34, 0]]) x.lineTo(a, b); x.fill(); }, { seed: 4, lift: 1.1, d: DPR })),
          P(-4, -37, add(-15, -9, 15, 7, '#6C7391', x => billow(x, 0, 0, 24, 12, 21, 14), { seed: 2, lift: .8, d: DPR })), P(-4, -36.6, add(-11, -7, 11, 5, '#F0BE74', x => billow(x, 0, 0, 16, 8, 31, 12), { seed: 3, lift: .5, d: DPR })), P(-4, -36.4, add(-8, -5, 8, 4, '#FFEFC8', x => billow(x, 0, 0, 9, 4.6, 36, 11), { seed: 3, lift: .4, d: DPR })),
          P(4, -4.4, add(-17, -14, 17, 0, '#7A4634', x => { x.beginPath(); x.moveTo(-9.5, -4.4); x.quadraticCurveTo(-6, -8, -5, -12.6); x.quadraticCurveTo(0, -11.6, 5, -12.6); x.quadraticCurveTo(6, -8, 9.5, -4.4); x.fill(); }, { seed: 6, lift: .9, d: DPR })), P(4, -4.2, add(-17, -7, 17, 0, '#D9CBAA', x => { for (let i = 0; i < 10; i++) if (i < 3 || i > 6) x.fillRect(-15 + i * 3 + .15, -5.4, 2.7, 5.4); }, { seed: 7, lift: .6, d: DPR })), P(4, -4.2, add(-7, -7, 7, 0, '#5B3A86', x => { for (let i = 0; i < 9; i++) x.fillRect(-6 + i * 1.333 + .08, -5.2, 1.17, 5.2); }, { seed: 8, lift: .5, d: DPR })),
          P(-29, -1.5, add(-15, -32, 15, 1, '#5C8A67', x => tree(x, 0, 0, 27, 34), { seed: 5, lift: 1.1, d: DPR })), P(-21.6, -13.4, add(-2, -2, 2, 2, '#CC3F2B', x => { x.beginPath(); x.arc(0, 0, .95, 0, TAU); x.fill(); x.fillRect(-.1, -1.7, .2, 1); }, { lift: .4, d: DPR })), P(-37.5, 2.6, add(-10, -20, 10, 1, '#225446', x => tree(x, 0, 0, 16.5, 31), { seed: 9, lift: 1.1, d: DPR })),
          P(28, .4, add(-10, -30, 10, 1, '#26406B', x => { x.beginPath(); x.moveTo(-8, 0); x.lineTo(-8, -20); x.arc(0, -20, 8, PI, 0); x.lineTo(8, 0); x.fill(); x.globalCompositeOperation = 'destination-out'; x.fillRect(-.95, -24.4, 1.9, 18); x.fillRect(-4.6, -19.6, 9.2, 1.9); }, { seed: 3, lift: 1.2, dark: .8, d: DPR })), P(39.5, 3.6, add(-8, -16, 8, 1, '#3F7159', x => tree(x, 0, 0, 13, 38), { seed: 11, lift: 1, d: DPR })),
          P(-11.5, 2.4, add(-4, -10, 4, 0, '#0E1930', x => { person(x, -1.5, 0, 8.4); person(x, 1.6, 0, 7.8, { hair: 1, flip: 1 }); }, { lift: .6, d: DPR }))
        ], cross: at(28, .4) };
    };
    const draw = (x, p, t) => {
      x.clearRect(0, 0, W, H); const open = ease(p, .12, .4), { u } = L, beat = 1 + .03 * sin(t * 2.4) + .02 * sin(t * 5.7); lay(x, L.cover(), cx, by, 1, 0, 0); L.pages.forEach(q => lay(x, q.im(), cx, by + q.dy * u, 1, 0, 0)); glow(x, cx, by - 16 * u, 44 * u, '#F0A248', .5 * open); glow(x, cx, by - 8 * u, 22 * u, '#FFF1CC', .55 * open);
      L.pops.forEach((q, i) => { const k = pop(p, .2 + i * .034, .42 + i * .034); if (k <= .02) return; const im = q.im(); if (i === 10 && im) { const w = 6 * u * k; x.fillStyle = '#FFE0A0'; x.fillRect(q.x - w, q.y - 26 * u * k, w * 2, 21 * u * k); glow(x, q.x, q.y - 18 * u * k, 9 * u * k, '#FFFBEA', 1); } lay(x, im, q.x, q.y, k * (i === 3 ? beat : 1), 0, 0); if (i === 10 && im) { x.save(); x.globalCompositeOperation = 'lighter'; glow(x, q.x, q.y - 18 * u * k, 13 * u * k * beat, '#C9772A', .42); x.restore(); } if (i === 3) { x.save(); x.globalCompositeOperation = 'lighter'; glow(x, q.x, q.y, 13 * u * k * beat, '#F0A248', .36); x.restore(); } });
      x.save(); x.globalCompositeOperation = 'lighter'; x.translate(cx, by - 2 * u); x.scale(1, .2); glow(x, 0, 0, 40 * u, '#E8953C', .3 * open); x.restore();
    };
    return { size, draw, stacks: [g] };
  };

  /* ---------- Each scene as a function of p ---------- */
  const SCENES = {
    garden(act) {
      const G = garden(), dusk = act.querySelector('.dusk'); let W, H, off, octx, k;
      return { stacks: [G.gD, G.gN, G.gA], near() { G.gD.warm(); G.gN.warm(); G.gA.warm(); },
        size(w, h) { W = w; H = h; G.size(w, h); off = document.createElement('canvas'); k = min(DPR, 1.25); off.width = round(w * k); off.height = round(h * k); octx = off.getContext('2d'); },
        draw(x, p, t) {
          // the order of Genesis 2 and 3: given, commanded, taken, hidden, called, told the cost
          const F = G.F, step = clamp((p + .1) / .5), night = ease(p, .458, .532), curse = ease(p, .655, .705), dark = ease(p, .925, .97), spread = clamp((p - .402) / .046);
          // the fruit: it swings, comes loose, lands, bounces twice and lies still. Only then does the colour go
          const u = clamp((p - .335) / .037), b1 = clamp((p - .372) / .016), b2 = clamp((p - .388) / .01), fallen = F.y1 - F.y0, fy = u < 1 ? F.y0 + fallen * u * u : F.y1 - fallen * (b1 < 1 ? .17 * 4 * b1 * (1 - b1) : b2 < 1 ? .045 * 4 * b2 * (1 - b2) : 0), fx = F.x + G.U * (.02 * b1 + .012 * b2) + (u === 0 ? sin(t * 1.4) * 1.2 + sin(p * 900) * 2.5 * ease(p, .31, .335) : 0);
          const fruit = c => { const a = ease(p, .045, .075); if (a <= 0) return; const near = clamp(1 - (F.y1 - fy) / fallen); c.save(); c.globalAlpha *= a; if (near > 0) { c.save(); c.globalAlpha *= .5 * near; c.fillStyle = '#0A1510'; c.beginPath(); c.ellipse(fx + F.r * .3, F.y1 + F.r * .95, F.r * lerp(2.4, 1.15, near), F.r * .28, 0, 0, TAU); c.fill(); c.restore(); } c.translate(fx, fy); c.rotate((b1 * 1.4 + b2 * .7) * 1.1); lay(c, G.D.fruit(), 0, 0, 1, 0, 0); c.restore(); const hit = clamp((p - .372) / .014); if (hit > 0 && hit < 1) { c.save(); c.globalAlpha = (1 - hit) * .8; c.strokeStyle = '#F3ECD8'; c.lineWidth = 1.6; for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const q = F.r * (1.6 + hit * 2.6), an = -.25 - i * .42; c.beginPath(); c.moveTo(F.x + s * cos(an) * q, F.y1 + F.r * .6 + sin(an) * q); c.lineTo(F.x + s * cos(an) * (q + F.r * .9), F.y1 + F.r * .6 + sin(an) * (q + F.r * .9)); c.stroke(); } c.restore(); } };
          const day = (c, a) => G.world(c, G.D, 1, { t, kind: 'day', step, near: ease(p, -.02, .1) * (a ? 1 : .0), up: i => pop(p, -.06 + i * .017, .06 + i * .02), adam: ease(p, .055, .085), eve: ease(p, .165, .185), fruit: a ? fruit : 0, loose: p > .335 });
          const grey = c => { day(c, 0); c.globalCompositeOperation = 'saturation'; c.fillStyle = '#808080'; c.fillRect(0, 0, W, H); c.globalCompositeOperation = 'multiply'; c.fillStyle = '#E2DDD5'; c.fillRect(0, 0, W, H); c.globalCompositeOperation = 'source-over'; fruit(c); };
          const layer = f => { octx.setTransform(k, 0, 0, k, 0, 0); octx.globalCompositeOperation = 'source-over'; octx.globalAlpha = 1; octx.clearRect(0, 0, W, H); f(octx); }, over = a => { x.globalAlpha = a; x.drawImage(off, 0, 0, W, H); x.globalAlpha = 1; };
          if (curse < 1) {
            if (night < 1) { if (spread < 1) day(x, 1); if (spread >= 1) grey(x); else if (spread > 0) { layer(grey); const R = spread * hypot(W, H) * 1.15, m = octx.createRadialGradient(fx, F.y1, R * .74, fx, F.y1, R); m.addColorStop(0, '#000'); m.addColorStop(1, 'rgba(0,0,0,0)'); octx.globalCompositeOperation = 'destination-in'; octx.fillStyle = m; octx.fillRect(0, 0, W, H); over(1); } }
            if (night > 0) { const n = c => G.world(c, G.N, 1, { t, kind: 'night', step, near: ease(p, .485, .54), look: ease(p, .495, .63) }); if (night < 1) { layer(n); over(night); } else n(x); }
          }
          if (curse > 0 && dark < 1) { const c = q => G.world(q, G.A, 1, { t, kind: 'ash', step, near: 0 }); if (curse < 1) { layer(c); over(curse); } else c(x); }
          if (dark > 0) { x.globalAlpha = dark; x.fillStyle = '#182949'; x.fillRect(0, 0, W, H); grain(x, W, H, .4 * dark); x.globalAlpha = 1; }
          if (dusk) dusk.style.setProperty('--n', night > .42 ? 1 : 0);
          if (act.classList.contains('live')) { const n = dark > .5 || (night > .5 && curse < .5), a = spread > .5; act.style.backgroundColor = n ? (dark > .5 ? '#182949' : '#101B30') : a ? '#5B606C' : '#3F7159'; act.sky = n ? (dark > .5 ? '#182949' : NAVY[1]) : a ? '#D8D2C6' : '#EFE3C9'; }
        }
      };
    },
    tent(act) {
      const M = sinai(), gP = [], gV = stack(), END = .64, KEYS = ['gate', 'altar', 'basin', 'lamp', 'bread', 'incense'], AT = [.279, .334, .4, .466, .527, .571, .625], INKS = ['#26406B', '#2C3A6E', '#23476B', '#2A3A66', '#27426F', '#303A6B']; let W, H, tall, P, V, X, T; const gT = stack();
      // Davar's own 3D rendering of each piece, for anyone who wants to see it (assets/tabernacle)
      const film = {}, pic = k => { const key = (tall ? 'm-' : 'd-') + k; if (!film[key]) { film[key] = new Image(); film[key].onload = () => { live.forEach(l => { if (l.act === act) l.last = -9; }); wake(); }; film[key].src = `assets/tabernacle/${key}-05.webp`; } return film[key]; }; let shown = 0;
      act.querySelectorAll('[data-render]').forEach(b => b.addEventListener('click', () => { const on = act.classList.toggle('render'); act.querySelectorAll('[data-render]').forEach(q => { q.textContent = on ? 'Back to paper' : "See Davar's rendering"; q.setAttribute('aria-pressed', on); }); live.forEach(l => { if (l.act === act) l.last = -9; }); wake(); }));
      const size = (w, h) => {
        M.size(w, h); gP.forEach(g => g.clear()); gP.length = 0; gV.clear(); W = w; H = h; tall = w < h * .8;
        P = KEYS.map((k, i) => { const g = stack(); gP.push(g); const [ratio, path] = PIECE[k], bh = tall ? min(H * .345, W * .8 / ratio) : min(H * .66, W * .4 / ratio), bw = bh * ratio, bx = W * (tall ? .5 : .7) - bw / 2, by = tall ? H * .88 - bh : H * .49 - bh / 2; return { box: [bx, by, bw, bh], im: g.add(() => cut([0, 0, W, H], INKS[i], x => { x.fillRect(-PAD, -PAD, W + PAD * 2, H + PAD * 2); x.save(); x.globalCompositeOperation = 'destination-out'; x.translate(bx, by); path(x, bw, bh); x.restore(); }, { seed: 3 + i, lift: 1.1, dark: .95, edge: 1.4 })) }; });
        const n = tall ? 10 : 22, VC = ['#2A3A74', '#3D2F6B', '#5E2A50'], cx = W / 2, r = rng(7); let a = 0, b = 0; const jag = Array.from({ length: 220 }, () => { b = b * .97 + (r() - .5) * 5; a = a * .5 + (r() - .5) * 5; return a + b; }), J = y => { const i = clamp(y / H, 0, .999) * 218, q = floor(i); return lerp(jag[q], jag[q + 1], i - q); };
        const strips = q => x => { for (let i = -1; i <= n; i++) if (((i % 3) + 3) % 3 === q) x.fillRect(i / n * W - 1.5, -PAD, W / n + 3, H + PAD * 2); }, half = (s, ragged) => { const p2 = new Path2D(), out = y => clamp(max(cy - y, y - cy - ch) / 34); /* the rip runs straight through the open cross, so no torn edge is ever left inside it */ p2.moveTo(s < 0 ? -PAD * 2 : W + PAD * 2, -PAD * 2); for (let y = -PAD * 2; y <= H + PAD * 2; y += H / 160) p2.lineTo(cx + (J(y) + (ragged ? -s * (5 + 5 * abs(sin(y * .21) + sin(y * .083))) : 0)) * out(y), y); p2.lineTo(s < 0 ? -PAD * 2 : W + PAD * 2, H + PAD * 2); p2.closePath(); return p2; };
        // the veil: strips of blue, purple and scarlet (Exodus 26:31), flattened into one sheet
        const cloth = (hole, side) => gV.add(() => { const L = [0, 1, 2].map(q => cut([0, 0, W, H], VC[q], x => { strips(q)(x); if (side) { x.globalCompositeOperation = 'destination-in'; x.fill(side); } if (hole) { x.globalCompositeOperation = 'destination-out'; hole(x); } }, { seed: q * 3, rim: .5, lift: .34, dark: .6, edge: 1.2 })), c = sheet(W + PAD * 2, H + PAD * 2, x => L.forEach(l => x.drawImage(l.c, 0, 0, l.w, l.h)), min(DPR, innerWidth < 700 ? 1.5 : 1.25)), v = { c, x: -PAD, y: -PAD, w: L[0].w, h: L[0].h }; L.forEach(l => drop(l.c)); const deep = sheet(v.w, v.h, x => { shade(x, c, v.w, v.h, 1, .9); x.drawImage(c, 0, 0, v.w, v.h); }, c.width / v.w); drop(c); v.c = deep; return v; });
        const as = min(W * .8, H * (tall ? .4 : .5)), ax = cx - as / 2, ay = H * (tall ? .53 : .36), S2 = min(H * .5, W * .44), wy = H * (tall ? .4 : .36), wings = x => { x.lineCap = 'round'; [-1, 1].forEach(s => { for (let l = 0; l < 2; l++) for (let f = 0; f < 9; f++) { const q = f / 8, bx = cx + s * S2 * (.24 + l * .04), by = wy + S2 * (.16 + l * .1), an = lerp(-1.2, .3, q) - l * .06, L = S2 * lerp(.9, .5, q) * (1 - l * .28), ex = bx + s * cos(an) * L, ey = by + sin(an) * L, w2 = max(3, S2 * .012); x.beginPath(); x.moveTo(bx, by); x.quadraticCurveTo(bx + s * cos(an - .3) * L * .6, by + sin(an - .3) * L * .6, ex, ey); x.quadraticCurveTo(bx + s * cos(an - .3) * L * .6 + s * w2 * .4, by + sin(an - .3) * L * .6 + w2 * 1.7, bx, by); x.fill(); } }); }; // the cherubim in the veil: only their wings
        const ch = H * (tall ? .38 : .44), cy = H * (tall ? .085 : .06), t0 = ch * .055; X = [cx, cy + ch * .32, ch]; const cross = x => { const m = ch * .32, cw = ch * .62; x.beginPath(); x.moveTo(cx - t0 * .7, cy); x.lineTo(cx + t0 * .7, cy); x.lineTo(cx + t0 * .9, cy + m - t0); x.lineTo(cx + cw / 2, cy + m - t0 * .8); x.lineTo(cx + cw / 2, cy + m + t0 * .8); x.lineTo(cx + t0 * .95, cy + m + t0); x.lineTo(cx + t0 * .8, cy + ch); x.lineTo(cx - t0 * .8, cy + ch); x.lineTo(cx - t0 * .95, cy + m + t0); x.lineTo(cx - cw / 2, cy + m + t0 * .8); x.lineTo(cx - cw / 2, cy + m - t0 * .8); x.lineTo(cx - t0 * .9, cy + m - t0); x.fill(); };
        // the tomb, the stone rolled back from the door (Matthew 28:2)
        gT.clear(); { const fy = H * (tall ? .9 : .89), dw = H * (tall ? .08 : .088), dx = W * .5, dh = H * (tall ? .19 : .205), rock = (c, side, mid, seed, holed) => gT.add(() => cut([0, fy - dh * mid - 12, W, H], c, x => { const q = rng(seed); x.beginPath(); x.moveTo(-PAD, H + PAD); x.lineTo(-PAD, fy - dh * side); for (let i = 0; i <= 26; i++) { const u = i / 26, hump = Math.exp(-pow((u - .5) * (tall ? 2.6 : 3.8), 2)); x.lineTo(u * W, fy - dh * lerp(side, mid, hump) + (q() - .5) * dh * .05); } x.lineTo(W + PAD, H + PAD); x.fill(); if (holed) { x.globalCompositeOperation = 'destination-out'; x.beginPath(); x.moveTo(dx - dw * holed, fy + 2); x.lineTo(dx - dw * holed, fy - dh * holed * .55); x.arc(dx, fy - dh * holed * .55, dw * holed, PI, 0); x.lineTo(dx + dw * holed, fy + 2); x.fill(); } }, { seed, lift: 1.1, dark: .34, sheen: .18 })); T = { fy, dx, dw, dh, sky: gT.add(() => cut([0, 0, W, H], '#F7EBD0', x => x.fillRect(-PAD, -PAD, W + PAD * 2, H + PAD * 2), { lift: 0, grain: .34, d: 1 })), L: [rock('#E9D8B6', 1.05, 2.05, 5, 0), rock('#D9C49C', .62, 1.76, 9, 1.16), rock('#C7AE84', .24, 1.46, 14, 1)], ground: gT.add(() => cut([0, fy - 6, W, H], '#A98F66', x => hills(x, W, H, fy + 3, 3, 5, 1), { seed: 4, lift: .9, dark: .4 })), stone: gT.add(() => cut([-dw * 1.5, -dw * 1.5, dw * 1.5, dw * 1.5], '#B79C70', x => { x.beginPath(); for (let i = 0; i <= 40; i++) { const a = i / 40 * TAU, q = dw * 1.34 * (1 + .012 * sin(i * 2.7)); x.lineTo(cos(a) * q, sin(a) * q); } x.fill(); }, { seed: 6, lift: 1.3, dark: .55, d: DPR, over: x => { x.strokeStyle = 'rgba(70,50,24,.28)'; x.lineWidth = 2; for (const q of [.5, .86]) { x.beginPath(); x.arc(0, 0, dw * 1.34 * q, 0, TAU); x.stroke(); } } })) }; }
        V = { ark: cloth(x => { wings(x); x.save(); x.translate(ax, ay); ARK(x, as, as); x.restore(); }), plain: cloth(0), cross: cloth(cross), as, ay, torn: [-1, 1].map(s => [gV.add(() => cut([0, 0, W, H], '#DCD2BE', x => { x.fill(half(s, 1)); x.globalCompositeOperation = 'destination-out'; cross(x); }, { seed: 9, lift: 1.3, dark: .9, grain: .75, sheen: .3 })), cloth(cross, half(s, 0))]) };
      };
      const draw = (x, p, t) => {
        const beat = 1 + .03 * sin(t * 3.1) + .02 * sin(t * 7.3), render = act.classList.contains('render'); shown = clamp(shown + (render ? .06 : -.06));
        if (p > .36) M.g.free(); if (p > .5) gV.warm(); else if (p < .42) gV.free();
        if (p < END + .02) {
          if (p < .3) M.draw(x, { down: ease(p, .004, .06), pan: ease(p, .092, .145), rise: clamp((p - .102) / .066), raised: clamp((p - .148) / .03), glory: ease(p, .178, .216), push: ease(p, .216, .29) }, t);
          P.forEach((q, i) => {
            const a = AT[i], b = AT[i + 1]; if (p > a - .09 && p < a) gP[i].warm(); if (p > b + .06 || p < a - .12) return gP[i].free(); const u = ease(p, a - .013, a + .013); if (u <= 0 || p > b + .016) return; if (!q.im()) { x.globalAlpha = u; x.fillStyle = INKS[i]; x.fillRect(0, 0, W, H); x.globalAlpha = 1; return; }
            const [bx, by, bw, bh] = q.box, dx = (1 - u) * (W * 1.08), on = ease(p, a, a + .022), cx = bx + bw / 2, cy = by + bh * .42, R = max(bw, bh); // each piece is a new sheet laid on the last
            LIGHT(x, bx - 14 + dx, by - 14, bw + 28, bh + 28, cx + dx + sin(t * .5) * bw * .05, cy + (1 - on) * bh * .5, R * .95 * beat, on); lay(x, q.im(), dx, 0); x.save(); x.globalCompositeOperation = 'lighter'; glow(x, cx + dx, cy, R * .92 * beat, '#C9772A', .32 * on); x.restore();
            if (shown > 0) { const im = pic(KEYS[i]); if (im.naturalWidth) { const r = max(W / im.naturalWidth, H / im.naturalHeight) * lerp(1.02, 1.1, clamp((p - a) / (b - a))), w = im.naturalWidth * r, h = im.naturalHeight * r; x.globalAlpha = shown * u; x.drawImage(im, W * (tall ? .5 : .67) - w * (tall ? .5 : .67), (H - h) / 2, w, h); const g = tall ? x.createLinearGradient(0, 0, 0, H * .62) : x.createLinearGradient(0, 0, W * .62, 0); g.addColorStop(0, 'rgba(7,10,17,.9)'); g.addColorStop(tall ? .62 : .5, 'rgba(7,10,17,.72)'); g.addColorStop(1, 'rgba(7,10,17,0)'); x.fillStyle = g; x.fillRect(0, 0, W, H); x.globalAlpha = 1; } }
          });
          if (render && KEYS[AT.findIndex((a, i) => p < AT[i + 1])]) pic(KEYS[max(0, AT.findIndex((a, i) => p < AT[i + 1]))]);
        }
        const come = ease(p, AT[6] - .013, AT[6] + .012);
        if (come > 0) {
          const q = clamp((p - END) / (1 - END)), dx = (1 - come) * W * 1.08, arkOn = ease(p, .628, .65) * (1 - ease(q, .062, .085)), plain = ease(q, .075, .1), crossIn = ease(q, .232, .255), on = ease(q, .25, .33), open = clamp((q - .52) / .29), wide = ease(q, .7, .86);
          const plainInk = () => { x.fillStyle = '#322F6C'; x.fillRect(dx, 0, W, H); };
          if (crossIn < 1 && !(plain < 1 ? V.ark() : V.plain())) plainInk(); else if (crossIn < 1) { LIGHT(x, dx, 0, W, H, W / 2 + dx, V.ay + V.as * .3, V.as * 1.15 * beat, arkOn); if (plain < 1) lay(x, V.ark(), dx, 0); if (plain > 0) { x.globalAlpha = plain; lay(x, V.plain()); x.globalAlpha = 1; } if (arkOn > 0) { x.save(); x.globalCompositeOperation = 'lighter'; glow(x, W / 2 + dx, V.ay + V.as * .35, V.as * .9 * beat, '#C9772A', .38 * arkOn); x.restore(); } }
          if (crossIn > 0 && !(open > 0 ? V.torn[0][1]() && V.torn[1][1]() : V.cross()) && wide < 1) plainInk(); else if (crossIn > 0) {
            x.save(); if (crossIn < 1) x.globalAlpha = crossIn; LIGHT(x, 0, 0, W, H, X[0], X[1], max(W, H) * lerp(.42, .95, open) * beat, max(on, open)); if (wide > 0) { x.globalAlpha = wide; x.fillStyle = '#FFF6E0'; x.fillRect(0, 0, W, H); grain(x, W, H, .2); x.globalAlpha = 1; }
            // torn from the top: each half turns about a point below the page, so it opens there first
            if (open <= 0) lay(x, V.cross()); else if (wide < 1) [-1, 1].forEach((s, i) => { x.save(); const ang = s * (pow(open, 1.5) * .17 + wide * .1); x.translate(W / 2 + s * wide * W * .66, H * 1.04); x.rotate(ang); x.translate(-W / 2, -H * 1.04); lay(x, V.torn[i][0]()); lay(x, V.torn[i][1]()); x.restore(); });
            x.restore(); const dawn = ease(p, .936, .956); if (p > .8) gT.warm(); else gT.free();
            if (dawn > 0) { const { fy, dx, dw, dh } = T, up = i => pop(p, .934 + i * .006, .964 + i * .008), roll = pop(p, .962, .99); x.globalAlpha = dawn; lay(x, T.sky()); x.globalAlpha = 1; glow(x, dx, fy - dh, H * .75, '#F9C56C', .55 * dawn); glow(x, dx, fy - dh * 1.2, H * .36, '#FFF9E6', .9 * dawn); T.L.forEach((c, i) => { const dy = (1 - up(i)) * H * .4; if (i === 1 && T.L[1]() && T.L[2]()) { LIGHT(x, dx - dw * 1.3, fy - dh * 1.18 + dy, dw * 2.6, dh * 1.2, dx, fy - dh * .4 + dy, dh * 1.6, dawn); glow(x, dx, fy - dh * .4 + dy, dh * .8, '#FFFDF2', dawn); } lay(x, c(), 0, dy); }); const g2 = (1 - up(2)) * H * .4; x.save(); x.globalCompositeOperation = 'lighter'; glow(x, dx, fy - dh * .4 + g2, dh * 1.5 * beat, '#C98A3A', .4 * dawn); x.restore(); lay(x, T.ground(), 0, g2); x.save(); x.translate(lerp(dx + dw * .2, dx + dw * 2.75, roll), fy - dw * 1.24 + g2); x.rotate(roll * 1.9); lay(x, T.stone(), 0, 0, 1, 0, 0); x.restore(); x.save(); x.globalCompositeOperation = 'lighter'; x.translate(dx, fy + H * .02 + g2); x.scale(1, .2); glow(x, 0, 0, dh * 1.5, '#D99A48', .5 * dawn); x.restore(); }
            x.save(); x.globalCompositeOperation = 'lighter'; glow(x, X[0], X[1], X[2] * lerp(.62, 1.5, open) * beat, '#C9772A', .4 * on * (1 - wide)); x.restore();
          }
        }
        if (act.classList.contains('live')) { const c = p > .945 ? '#A98F66' : p > .9 ? '#FBF1DA' : p > .632 ? '#3A2F6E' : p > .279 ? INKS[max(0, min(5, AT.findIndex((a, i) => p < AT[i + 1])))] : p > .12 ? NAVY[4] : NAVY[1]; act.style.backgroundColor = c; act.sky = p > .945 ? '#F7EBD0' : p > .12 && p < .279 ? NAVY[0] : c; }
      };
      return { size, draw, get stacks() { return [M.g, gV, gT, ...gP]; }, near() { M.g.warm(); } };
    },
    anew(act) { const G = garden(1); return { stacks: [G.gD], near() { G.gD.warm(); }, size: G.size, draw(x, p, t) { G.world(x, G.D, 1, { t, kind: 'day', step: clamp((p + .3) / 1.3), near: ease(p, -.2, .5), up: i => pop(p, -.28 + i * .07, .12 + i * .08), many: ease(p, .2, .5), adam: 0, eve: 0 }); if (act.classList.contains('live')) act.style.backgroundColor = '#3F7159', act.sky = '#EFE3C9'; } }; },
    crowd: () => crowd(),
    book: () => book()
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
  let busy = 0, rush = 0; const kick = now => { if (now) rush = 1; if (jobs.length && (!busy || now)) { if (busy) return; busy = 1; now ? setTimeout(prep, 4) : idle(prep); } };
  const fresh = () => { seen.forEach(s => { s.last = -9; }); wake(); }; // a sheet is ready: draw again with it
  const prep = () => { const s = live.find(l => !l.w && l.host.clientWidth); if (s) { fit(s); return idle(prep); } if (!rush && performance.now() / 1000 < lively) return setTimeout(prep, 150); const j = jobs.shift(); if (j) { j(); if (!jobs.length) rush = 0; rush ? setTimeout(prep, 4) : idle(prep); } else busy = 0; };
  busy = 1; if (document.readyState === 'complete') idle(prep); else addEventListener('load', () => idle(prep), { once: true });

  let raf = 0, tick = 0, stir = 0;
  const seen = new Set();
  const frame = now => {
    raf = 0; let any = false, went = false; const t = reduce ? 3 : now / 1000;
    seen.forEach(s => {
      fit(s); if (!s.w) return; if (reduce) { const b = s.host.getBoundingClientRect(); if (b.bottom < innerHeight * -.3 || b.top > innerHeight * 1.3) return; } /* still pictures share their paper, so only those on screen may ask for it */ const r = s.act.getBoundingClientRect(), vh = s.pinned ? s.stage.offsetHeight : innerHeight;
      const p = reduce ? s.still : s.pinned ? -r.top / (r.height - vh) : clamp((vh - s.host.getBoundingClientRect().top) / (vh * .9)), moved = abs(p - s.last) > .00002;
      any = true; if (s.pinned) { words(s, p); s.bars && s.bars(p, r); }
      if (moved) stir = now; if (!moved && (reduce || now - (s.drew || 0) < (t < lively ? 0 : now - stir < 4000 ? 30 : 62))) return; s.drew = now; // standing still: a slow flicker is plenty, and kinder to a battery
      went = went || moved; s.last = p; s.scene.draw(s.x, s.pinned ? clamp(p, -.2, 1) : p, t);
      if (s.edge && s.act.sky) { s.edge.style.backgroundColor = s.act.sky; s.edge.style.transform = `translate3d(0,${(clamp(-r.top, 0, r.height - vh) - vh * .5).toFixed(1)}px,0)`; }
    });
    if (!(tick % 8)) tone();
    if (went) { const d = now - prev; slow = d > 24 && d < 200 ? slow + 1 : max(0, slow - 1.5); if (slow > 24 && Q > 1.25) { Q = Q > 1.6 ? 1.5 : 1.25; slow = 0; } } prev = now;
    tick++; if (any && !reduce && !document.hidden && now - stir < 25000) raf = requestAnimationFrame(frame); // nobody's here: rest until they are
  };
  const wake = () => { if (!raf) raf = requestAnimationFrame(frame); };
  if ('IntersectionObserver' in window) { const io = new IntersectionObserver(es => { es.forEach(e => live.forEach(s => { if (s.act === e.target) e.isIntersecting ? seen.add(s) : seen.delete(s); })); wake(); }, { rootMargin: '30% 0px' }); new Set(live.map(s => s.act)).forEach(a => io.observe(a)); const far = new IntersectionObserver(es => es.forEach(e => { const s = live.find(l => l.act === e.target); if (!s) return; if (e.isIntersecting) { fit(s); s.scene.near ? s.scene.near() : (s.scene.stacks || []).forEach(g => g.warm()); } else (s.scene.stacks || []).forEach(g => g.free()); }), { rootMargin: '220% 0px' }); new Set(live.map(s => s.act)).forEach(a => far.observe(a)); } else live.forEach(s => seen.add(s));
  addEventListener('resize', () => { seen.forEach(s => s.last = -9); wake(); }, { passive: true }); addEventListener('scroll', wake, { passive: true }); document.addEventListener('visibilitychange', () => { stir = performance.now(); wake(); }); ['pointermove', 'touchstart', 'keydown'].forEach(e => addEventListener(e, () => { stir = performance.now(); wake(); }, { passive: true })); wake();

  /* Safari fills the strips behind its status and address bars with the page's own background, so that follows the scene */
  const tones = [...document.querySelectorAll('main > .act, main > .ink')];
  let was = '', tq = 0;
  const tone = () => { tq = 0; const m = innerHeight / 2, s = tones.find(e => { const r = e.getBoundingClientRect(); return r.top <= m && r.bottom > m; }), c = s ? s.sky || s.style.backgroundColor || getComputedStyle(s).backgroundColor : ''; if (c !== was) document.body.style.backgroundColor = was = c; };
  addEventListener('scroll', () => { tq = tq || requestAnimationFrame(tone); }, { passive: true }); setTimeout(tone, 300);

  /* ---------- "He never stopped coming": one line of light, from stop to stop ---------- */
  const trail = document.querySelector('.trail');
  if (trail) {
    trail.querySelectorAll('.pic').forEach((p, i) => jobs.push(() => { [0, 1].forEach(lit => { const c = card(i, lit); c.className = lit ? 'cardlit on' : 'cardart'; c.setAttribute('aria-hidden', 'true'); p.append(c); }); p.classList.add('cut'); })); kick();
    const list = [...trail.querySelectorAll('li')], NS = 'http://www.w3.org/2000/svg', svg = document.createElementNS(NS, 'svg'), base = document.createElementNS(NS, 'path'), path = document.createElementNS(NS, 'path'), dot = document.createElement('i');
    svg.setAttribute('aria-hidden', 'true'); svg.classList.add('thread'); base.setAttribute('class', 'base'); svg.append(base, path); dot.className = 'spark'; trail.prepend(svg, dot); let len = 0, marks = [];
    const lay = () => {
      const R = trail.getBoundingClientRect(), pts = list.map(li => { const r = li.querySelector('.pic').getBoundingClientRect(); return [r.left - R.left + r.width / 2, r.top - R.top + r.height * .62]; });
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
