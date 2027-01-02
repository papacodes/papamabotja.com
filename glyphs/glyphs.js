/* The glyphs (2027-01-02): the one source of truth for Papa's four crystals.
   Their shapes, colours, cores, stages, smoke and lore live here and nowhere else.
   Used by crystals.js (the site's footer and scroll scenes), tools/blueprints.mjs (the drawings), the videos (Remotion, a synced copy) and /links/.
   Change a glyph here and every use follows. The story behind each one: glyph-lore.md in Papa's notes.
   Plain script: in a page it sets window.Glyphs; in Node, require() returns the same object. glyphs/render.js draws them. */
(function (root) {
  'use strict';
  /* ---------- Who they are ---------- */
  const GLYPHS = [
    { id: 'faith', name: 'Faith', colour: '#2F5BFF', form: 'Eight tall raw points growing from one root, like quartz',
      core: { name: "The Holy Spirit's light", at: 'a small seed in the root' },
      lore: 'It starts as one plain stone. The Holy Spirit enters it as a very faint light, and that light is where the growth comes from. As the points grow, the light grows brighter, until it shines: "Ye are the light of the world" (Matthew 5:14). The light is His, not the stone\'s (2 Corinthians 4:7).',
      stages: 'v: 0 the root with a faint light, 1 fully grown and bright',
      plan: { rooms: ['Point 1', 'Point 2', 'Point 3', 'Point 4', 'Point 5', 'Point 6', 'Point 7', 'Point 8', 'The root'], codes: ['P1', 'P2', 'P3', 'P4', 'P5', 'P6', 'P7', 'P8', 'ROOT'], levels: [
        { id: 'root', name: 'Foundation', say: "The root, with the Spirit's light in it", rows: [8], fixed: true },
        { id: 'down', name: 'Lower ground', say: 'The two points that grow down', rows: [6, 7] },
        { id: 'low', name: 'Level 1', say: 'The short points', rows: [1, 2, 3, 5] },
        { id: 'high', name: 'Level 2', say: 'The tall points', rows: [0, 4] }] },
      footer: { rest: .4, full: 1, up: 1.4 }, // before anyone comes near: a few faint points
      smoke: { rest: .20, awake: 2.4 } }, // the main thing on the site: the only glyph that smokes hard when chosen
    { id: 'ai', name: 'AI workflow', colour: '#05E05C', form: 'Six cubes grown through each other, like green fluorite',
      core: { name: 'The AI itself: Claude, GPT and the rest', at: 'inside the first cube' },
      lore: 'Without the AI the glyph is powerless: one dull cube, a new chat that starts from zero. Context wakes it, then Memory, Standards, Rituals, Skills and Agents each grow another cube around it.',
      stages: 'v: 0 one dull cube, 1 Context, 2 Memory, 3 Standards, 4 Rituals, 5 Skills, 6 Agents, 7 awake',
      layers: ['Context', 'Memory', 'Standards', 'Rituals', 'Skills', 'Agents'],
      plan: { rooms: ['Context', 'Memory', 'Standards', 'Rituals', 'Skills', 'Agents'], levels: [
        { id: 'core', name: 'Foundation', say: 'The core: the AI itself, in one bare cube', rows: [], fixed: true },
        { id: 'context', name: 'Level 1', say: 'Context: one page it reads first', rows: [0], off: .62 },
        { id: 'memory', name: 'Level 2', say: 'Memory: what it keeps', rows: [1] },
        { id: 'standards', name: 'Level 3', say: 'Standards: your taste and rules', rows: [2] },
        { id: 'rituals', name: 'Level 4', say: 'Rituals: every session closed properly', rows: [3] },
        { id: 'skills', name: 'Level 5', say: 'Skills: repeat work in one command', rows: [4] },
        { id: 'agents', name: 'Level 6', say: 'Agents: work while you are away', rows: [5] }] },
      footer: { rest: 1.3, full: 6.4, up: 2.1 }, // at rest the AI and Context: one lit cube. Near: the layers pop up one by one
      smoke: { rest: .12, awake: .42 } },
    { id: 'resume', name: 'Résumé', colour: '#FF2A3D', form: 'A flower of 18 thin blades, an invented form',
      core: { name: 'Passion for coding', at: 'the centre of the bud' },
      lore: 'Ten years of coding grew out of one passion. It starts as a closed bud with the passion at its centre. The first years grew the small inner ring, a little flower; each ring after it is wider, so the biggest moves are the outer ring, the recent years.',
      stages: 'v: 0 a closed bud, 1 fully open; awake: 0 to 1',
      plan: { rooms: [...Array(8)].map((_, i) => 'Outer blade ' + (i + 1)).concat([...Array(6)].map((_, i) => 'Middle blade ' + (i + 1)), [...Array(4)].map((_, i) => 'Inner blade ' + (i + 1))), codes: [...Array(8)].map((_, i) => 'O' + (i + 1)).concat([...Array(6)].map((_, i) => 'M' + (i + 1)), [...Array(4)].map((_, i) => 'I' + (i + 1))), up: 'z', levels: [
        { id: 'bud', name: 'Foundation', say: 'The closed bud, with the passion at its centre', rows: [], fixed: true },
        { id: 'inner', name: 'Level 1', say: 'The inner ring: the first years', rows: [14, 15, 16, 17] },
        { id: 'middle', name: 'Level 2', say: 'The middle ring: the years between', rows: [8, 9, 10, 11, 12, 13] },
        { id: 'outer', name: 'Level 3', say: 'The outer ring: the recent years', rows: [0, 1, 2, 3, 4, 5, 6, 7] }] },
      footer: { rest: .12, full: 1, up: 1.8 }, // at rest a bud with its first small ring; near: it grows out, ring by ring, to the wide recent years
      smoke: { rest: .12, awake: .42 } },
    { id: 'davar', name: 'Davar', colour: '#FF5A1F', form: 'One rounded, many-sided stone, like garnet',
      core: { name: 'The Word', at: 'deep in the rough rock' },
      lore: 'Rough, dark rock while it is only a classroom idea. The idea shapes it, and it lights up when the idea turns to Scripture.',
      stages: 'v: 0 rough rock, 1 to 3 the idea shapes it, 4 it turns to Scripture, 5 finished, 6 awake',
      plan: { rooms: ['The stone'], exclusive: true, levels: [ // one stone in three phases: only one shows at a time
        { id: 'rock', name: 'Foundation', say: 'Rough rock: a classroom idea', rows: [0], at: .06, fixed: true },
        { id: 'shaped', name: 'Phase 2', say: 'The idea shapes it', rows: [0], at: .4 },
        { id: 'word', name: 'Phase 3', say: 'It turns to Scripture', rows: [0], at: 1 }] },
      footer: { rest: 1.2, full: 5.4, up: 1.9 }, // at rest rough rock; near: it takes shape and lights when it turns to Scripture
      smoke: { rest: .12, awake: .42 } },
  ];
  const SCENE_SMOKE = [.20, 1.30]; // the big single stone at the top of /ai/, /resume/ and /davar/
  const CORE_GOLD = 1; // Faith's core is gold: the Holy Spirit is God's presence, and gold means His presence on the faith page (Papa, 2027-01-02). The stone stays blue
  // each glyph's footer: rest and full are stages (units above); up is the seconds it takes to grow when someone comes near

  const COL = [[.10, .34, 1], [.02, .88, .36], [1, .05, .11], [1, .125, 0]];

  let sd = 5;
  const R = (a = 0, b = 1) => (sd = (sd * 16807) % 2147483647, a + (b - a) * sd / 2147483647);
  const nm = v => { const l = Math.hypot(...v); return v.map(x => x / l); }, dt = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const basis = (ax, roll = 0) => { ax = nm(ax); const u = nm(cross(Math.abs(ax[1]) > .9 ? [1, 0, 0] : [0, 1, 0], ax)), w = cross(u, ax), c = Math.cos(roll), s = Math.sin(roll); return [u.map((x, i) => x * c + w[i] * s), ax, w.map((x, i) => x * c - u[i] * s)]; };
  const lean = (n, a) => nm(n.map(x => x + R(-a, a))), mix = (a, b, k) => a + (b - a) * k;
  const rows = [], range = [];
  // a stone = its faces, and where it sits at growth k (0 not there, 1 full)
  const put = (faces, rad, place, bud, rough) => rows.push({ f: faces.map(([n, d]) => [nm(n), d]), rad, place, bud, rough }); // bud: still there at 0, only closed
  const grows = (c, B) => k => ({ c: c.map(x => x * (.5 + .5 * k)), B, s: k });
  const begin = () => range.push([rows.length]), end = () => range.at(-1).push(rows.length);

  const point = (c, ax, rad, len, roll) => { // six uneven sides that taper, a tip that's never centred, a broken root
    const f = [];
    for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3 + R(-.13, .13), x = Math.cos(a), z = Math.sin(a); f.push([[x, R(.015, .09), z], rad * R(.72, 1.14)]); f.push([[x, i % 2 ? R(.62, .8) : R(.9, 1.3), z], (len * (i % 2 ? .80 : .72) + rad * .3) * R(.84, 1.04) * .78]); }
    f.push([[R(-.5, .5), -1, R(-.5, .5)], rad * R(.9, 1.3)]); f.push([[R(-1, 1), -1, R(-1, 1)], rad * R(.8, 1.2)]); f.push([[R(-1, 1), -.7, R(-1, 1)], rad * R(.9, 1.2)]);
    put(f, len * 1.5, grows(c, basis(ax, roll)));
  };
  begin(); // 0 Faith
  point([0, -.35, 0], [.05, 1, .03], .33, 1.62, .3); point([-.2, -.42, .14], [-.52, 1, .28], .19, .86, 1); point([.24, -.46, .1], [.62, 1, .2], .17, .74, 2); point([.06, -.5, .26], [.16, .8, .75], .15, .56, .4);
  point([-.1, -.42, -.2], [-.3, 1, -.5], .2, .98, .8); point([.14, -.5, -.18], [.5, .9, -.6], .16, .72, .2); point([-.08, -.62, .05], [-.25, -1, .1], .2, .62, .6); point([.1, -.6, .0], [.35, -1, -.1], .15, .42, .1);
  { const keep = sd; sd = 77; const f = [], h = .3, j = .09; // the root: a plain rounded stone; the Spirit's light enters it and the points grow from there
    for (const [a, b] of [[0, 1], [0, 2], [1, 2]]) for (const x of [-1, 1]) for (const y of [-1, 1]) { const n = [0, 0, 0]; n[a] = x; n[b] = y; f.push([lean(n, j), h * R(.88, 1.04)]); }
    for (let i = 0; i < 3; i++) for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) if (R() > .25) { const n = [x, y, z]; n[i] *= 2; f.push([lean(n, j * 1.4), h * R(.94, 1.06)]); }
    const B = basis([.2, 1, -.1], .7); put(f, h * 1.8, () => ({ c: [0, -.56, 0], B, s: 1 }), true); sd = keep; }
  end();
  const cube = (c, h, B) => { // cubes that grew through each other, corners broken off
    const f = [];
    for (const [i, j] of [[0, 1], [0, -1], [1, 1], [1, -1], [2, 1], [2, -1]]) { const n = [0, 0, 0]; n[i] = j; f.push([lean(n, .025), h * R(.86, 1.08)]); }
    for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) if (R() > .45) f.push([lean([x, y, z], .25), h * R(1.28, 1.66)]);
    put(f, h * 1.95, grows(c, B));
  };
  begin(); { const B = basis([.5, 1, .42], .62); cube([0, 0, 0], .5, B); cube([.36, -.3, .3], .34, B); cube([-.42, .3, .16], .3, B); cube([.3, .44, -.14], .27, B); cube([-.34, -.42, -.1], .33, B); cube([-.1, -.1, .5], .2, B); } end(); // 1 AI
  const blade = (a, up, len, wid, th) => { // a flower of thin blades: k opens it, from a closed bud to full bloom
    const f = [[[R(-.05, .05), R(-.06, .02), 1], th * R(.8, 1.3)], [[R(-.05, .05), R(-.06, .02), -1], th * R(.8, 1.3)]];
    f.push([[1, R(-.34, -.2), R(-.2, .2)], wid * R(.44, .6)], [[-1, R(-.34, -.2), R(-.2, .2)], wid * R(.44, .6)], [[1, R(.62, .9), R(-.3, .3)], (wid * .56 + len * .5) * R(.9, 1.06)], [[-1, R(.62, .9), R(-.3, .3)], (wid * .56 + len * .5) * R(.9, 1.06)], [[R(-.25, .25), 1, R(-.3, .3)], len * R(.86, 1)], [[0, -1, 0], .04], [[.4, .5, 1], len * .42 + th], [[-.4, .5, 1], len * .45 + th]);
    put(f, len * 1.1, k => {
      const u = mix(1.42, up, k), ax = nm([Math.cos(a) * Math.cos(u), Math.sin(a) * Math.cos(u), Math.sin(u)]), side = nm(cross([0, 0, 1], ax)), nr = cross(ax, side), off = mix(.1, 0, k);
      return { c: [Math.cos(a) * off + ax[0] * .05, Math.sin(a) * off + ax[1] * .05, ax[2] * .05 - .35 * (1 - k)], B: [side, ax, nr], s: mix(.78, 1, k) };
    }, true);
  };
  begin(); // 2 Résumé
  for (let i = 0; i < 8; i++) blade(i * .785 + R(-.12, .12), R(.05, .24), R(1.0, 1.2), .36, .055);
  for (let i = 0; i < 6; i++) blade(i * 1.047 + .4 + R(-.14, .14), R(.5, .66), R(.66, .82), .3, .045);
  for (let i = 0; i < 4; i++) blade(i * 1.57 + .2 + R(-.2, .2), R(.95, 1.15), R(.44, .56), .22, .045);
  end();
  begin(); { const f = [], h = .78, j = .06; // 3 Davar: a rounded many-sided stone, like a garnet straight from the rock
    for (const [a, b] of [[0, 1], [0, 2], [1, 2]]) for (const x of [-1, 1]) for (const y of [-1, 1]) { const n = [0, 0, 0]; n[a] = x; n[b] = y; f.push([lean(n, j), h * R(.9, 1.03)]); }
    for (let i = 0; i < 3; i++) for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) if (R() > .06) { const n = [x, y, z]; n[i] *= 2; f.push([lean(n, j * 1.4), h * R(.95, 1.05)]); }
    f.push([lean([.5, -.7, .5], .2), h * .86]); const B = basis([R(-.5, .5), 1, R(-.5, .5)], R(0, 3)); put(f, h * 1.7, k => ({ c: [0, 0, 0], B, s: mix(.86, 1, k) }), true, f.map(() => R(-.34, .30))); } end(); // rough: how far each face is off before the stone is finished


  const HEART = [[0, -.3, 0], [0, 0, 0], [0, 0, .16], [0, 0, 0]], GAIN = [1.15, 1.55, 2.5, 1], FIT = [.98, 1, .98, 1];

  /* ---------- Where each core sits. Faith's rises out of the root as the points grow ---------- */
  const coreAt = (kind, grow) => {
    if (kind !== 0) return HEART[kind];
    const [r0, r1] = range[0]; let av = 0; for (let r = r0; r < r1 - 1; r++) av += grow[r] / (r1 - 1 - r0);
    return [0, -.56 + .26 * av, 0];
  };

  /* ---------- Stages: set glyph `kind` to value v (units in GLYPHS[kind].stages). Writes how far each stone has grown into grow[], and lum/th/open into g ---------- */
  const c01 = x => Math.min(1, Math.max(0, x)), ease = x => x * x * (3 - 2 * x);
  function shape(kind, grow, g, v, awake = 0) {
    const [r0, r1] = range[kind];
    if (kind === 0) { grow[r1 - 1] = 1; for (let i = 0; i < r1 - 1 - r0; i++) grow[r0 + i] = ease(c01((v - i * .06) / .58)); g.lum = .1 + .9 * v; }
    else if (kind === 1) { const at = k => ease(c01((v - k + .45) / .75)); grow[r0] = .62 + .38 * at(1); g.lum = .12 + .5 * at(1) + .076 * (at(2) + at(3) + at(4) + at(5) + at(6)); g.th = .55 * at(7); for (let i = 1; r0 + i < r1; i++) grow[r0 + i] = at(1 + i); }
    else if (kind === 3) { const at = k => ease(c01((v - k + .5) / .8)); grow[r0] = .12 * at(1) + .14 * at(2) + .14 * at(3) + .45 * at(4) + .15 * at(5); g.lum = .14 + .05 * (at(1) + at(2) + at(3)) + .5 * at(4) + .21 * at(5); g.th = .5 * at(6); }
    else { // the flower grows from the centre out: inner ring (first years), then middle, then outer (recent years)
      for (let r = r0; r < r1; r++) { const i = r - r0, [s, l] = i >= 14 ? [.02 + (i % 2) * .06, .38] : i >= 8 ? [.28 + (i % 3) * .07, .4] : [.52 + (i % 4) * .06, .3]; grow[r] = ease(c01((v - s) / l)); }
      g.open = ease(c01(v / .8)); g.lum = .35 + .65 * ease(c01(v)); g.th = .5 * awake; }
  }

  /* ---------- Plans: a glyph built up level by level, like a house. on = the ids of the levels that are built ---------- */
  function planState(kind, on) {
    const P = GLYPHS[kind].plan, [r0] = range[kind], grow = rows.map(() => 1), has = new Set(on);
    for (let r = r0; r < range[kind][1]; r++) grow[r] = 0;
    let top = P.levels[0];
    for (const L of P.levels) { const yes = L.fixed || has.has(L.id); if (P.exclusive) { if (yes) top = L; continue; } for (const i of L.rows) grow[r0 + i] = yes ? (L.at ?? 1) : (L.off ?? 0); }
    if (P.exclusive) for (const i of top.rows) grow[r0 + i] = top.at ?? 1;
    const opt = P.levels.filter(L => !L.fixed), built = P.exclusive ? P.levels.indexOf(top) / (P.levels.length - 1) : opt.filter(L => has.has(L.id)).length / opt.length;
    return { grow, lum: .16 + .84 * built, open: kind === 2 ? .25 + .75 * built : 1, built };
  }

  const api = { planState, GLYPHS, COL, HEART, GAIN, FIT, SCENE_SMOKE, CORE_GOLD, rows, range, dt, cross, nm, coreAt, shape };
  root.Glyphs = Object.assign(root.Glyphs || {}, api);
  if (typeof module === 'object' && module.exports) module.exports = root.Glyphs;
})(typeof globalThis !== 'undefined' ? globalThis : this);
