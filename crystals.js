/* The crystals on the site (2027-01-02): the footer of every page (<footer class="worlds">) and the scroll scene on /ai/, /resume/ and /davar/ (<div class="scene">).
   The glyphs themselves (shapes, cores, stages, smoke, lore) are in glyphs/glyphs.js and are drawn by glyphs/render.js; this file only places them on the page.
   Without WebGL 2 the footer is plain links (crystals.css).
   Gold light belongs to God's presence on the faith page, so the only gold in a glyph is the light at Faith's core, the Holy Spirit (Glyphs.CORE_GOLD). */
(() => {
  const G = window.Glyphs; if (!G || !G.engine) return;
  const { engine, range, GLYPHS, still } = G;
  const near = (el, fn, m = '110% 0px') => { const io = new IntersectionObserver(e => { if (e.some(x => x.isIntersecting)) { io.disconnect(); fn(); } }, { rootMargin: m }); io.observe(el); };

  /* ---------- The footer: every page but the one you're on. Faith is the biggest, in the middle ---------- */
  document.querySelectorAll('footer.worlds').forEach(f => {
    const links = [...f.querySelectorAll('nav a')], id = a => +a.dataset.stone;
    let y = 24, r = 7; const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647, a1 = [], b1 = []; // the torn edge
    for (let x = 0; x <= 1200; x += 7) { y += (rnd() - .5) * 7 + (24 - y) * .1; a1.push(x + ' ' + y.toFixed(1)); b1.push(x + ' ' + (y + 3 + rnd() * 5).toFixed(1)); }
    f.querySelectorAll('.tear path').forEach((p, i) => p.setAttribute('d', 'M0 0L' + (i ? a1 : b1).join('L') + `L1200 ${i ? 24 : 28}L1200 0Z`));
    if (f.classList.contains('flat')) return; // /resume/: the torn edge and his name, nothing else
    const say = f.querySelector('[role=status]');
    near(f, () => {
      const E = engine(f, { smoke: GLYPHS.map(g => [g.smoke.rest, g.smoke.awake]), place: E => {
        const wide = E.w >= 700, faith = links.some(a => id(a) === 0), gap = wide ? Math.min(290, E.w * .27) : E.w * (faith ? .315 : .335), base = E.h - 132;
        links.forEach((a, k) => {
          const i = id(a), g = E.st[i], big = i === 0; g.ton = 1; g.ts = big ? (wide ? 118 : 88) : faith ? (wide ? 78 : 50) : (wide ? 96 : 61); g.tx = E.w / 2 + (k - 1) * gap; g.ty = E.h - (base - g.ts * 1.32);
          const top = E.h - g.ty - g.ts * 1.2; a.classList.toggle('big', big); Object.assign(a.style, { left: g.tx + 'px', top: top + 'px', width: Math.max(88, g.ts * 2.2) + 'px', height: base + 40 - top + 'px' });
        });
      } });
      if (!E) { f.classList.add('flat'); return; }
      { // every glyph grows when someone comes near: from its resting stage to full, at a steady pace, so the stages arrive one by one
        const ids = links.map(id), p = ids.map(() => 0), c01 = x => Math.min(1, Math.max(0, x)); let last = 0;
        E.before = E => {
          const now = performance.now() / 1000, dt = last ? Math.min(.1, now - last) : 0; last = now;
          ids.forEach((i, k) => { const g = E.st[i], F = GLYPHS[i].footer, want = g.th || g.tl ? 1 : 0, th = g.th;
            p[k] = still ? want : c01(p[k] + (want ? dt / F.up : -dt / (F.up * .7)));
            G.shape(i, E.grow, g, F.rest + (F.full - F.rest) * p[k], p[k]); g.th = th; }); // the stage sets the light; the hover still says how awake it is
        };
        E.before(E);
      }
      links.forEach(a => {
        const g = E.st[id(a)], b = a.querySelector('b'), name = b.textContent, out = a.host !== location.host;
        const on = () => { g.th = 1; a.classList.add('awake'); E.still(); }, off = () => { g.th = 0; a.classList.remove('awake'); E.still(); };
        a.addEventListener('pointerenter', on); a.addEventListener('pointerdown', on); a.addEventListener('focus', () => a.matches(':focus-visible') && on());
        for (const e of ['pointerleave', 'pointercancel', 'blur']) a.addEventListener(e, off);
        const rest = () => { E.busy = 0; g.tl = 0; off(); a.classList.remove('loading'); b.textContent = name; if (say) say.textContent = ''; };
        addEventListener('pageshow', e => e.persisted && rest()); // came back with the browser's back button
        if (out) return; // Davar: the "you're leaving" box answers the tap (flow.js)
        a.addEventListener('click', e => {
          if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button) return;
          e.preventDefault(); if (E.busy) return;
          E.busy = 1; g.tl = 1; a.classList.add('loading'); b.textContent = 'Opening…'; if (say) say.textContent = 'Opening ' + name; E.still();
          setTimeout(() => { location.href = a.href; }, still ? 0 : 420); // long enough to see it answer; the ring then stays until the page arrives
        });
      });
      f.cx = E;
    });
  });

  /* ---------- The scene at the top of /ai/, /resume/ and /davar/: words change over one stone that grows as you scroll ---------- */
  const scenes = () => document.documentElement.dataset.lock || document.querySelectorAll('.scene:not([data-on])').forEach(sc => {
    sc.dataset.on = '';
    const stage = sc.querySelector('.stage'), beats = [...sc.querySelectorAll('.beat')], cue = sc.querySelector('.cue'), kind = +sc.dataset.stone, N = beats.length;
    const live = !still && document.documentElement.classList.contains('js'), c01 = x => Math.min(1, Math.max(0, x)), ease = x => x * x * (3 - 2 * x);
    let p = 0, now = -1;
    if (live) { sc.classList.add('live'); sc.style.setProperty('--n', N); }
    const E = engine(stage, { floor: -600, sharp: 1.1, cap: true, place: E => {
      const wide = E.w >= 600 && E.w > E.h, g = E.st[kind]; g.ton = 1;
      const k = kind === 2 ? .86 : 1; g.ts = k * (wide ? Math.min(E.w * .19, E.h * .31) : Math.min(E.w * .36, E.h * .19)); g.tx = wide ? E.w * .72 : E.w / 2; g.ty = wide ? E.h * .5 : E.h * .69;
    } });
    if (!E) { sc.classList.add('flat'); }
    const read = () => { const b = sc.getBoundingClientRect(); return c01(-b.top / Math.max(1, b.height - innerHeight)) * (N - 1); };
    const shape = x => { // what has grown by beat x, in each glyph's own stages (glyphs/glyphs.js)
      const g = E.st[kind];
      if (kind === 1) G.shape(1, E.grow, g, x - 2); // beats 3 to 8 are the six layers, beat 9 wakes it
      else if (kind === 3) G.shape(3, E.grow, g, x);
      else if (kind === 2) G.shape(2, E.grow, g, x / (N - 1.6), ease(c01(x - (N - 2))));
      else G.shape(0, E.grow, g, c01(x / (N - 1)));
    };
    if (E) { E.scene = true; if (live) E.before = () => shape(p); else { shape(N - 1); E.draw(23); } sc.cx = E; }
    if (!live) return;
    const scroll = () => {
      p = read(); const k = Math.round(p);
      beats.forEach((b, i) => { const d = Math.abs(p - i), o = c01(1.55 - d * 2.9); b.style.opacity = o; b.style.transform = `translateY(${((i - p) * 46).toFixed(1)}px)`; });
      if (k !== now) { now = k; beats.forEach((b, i) => { b.classList.toggle('on', i === k); b.inert = i !== k; }); if (cue) cue.classList.toggle('gone', k === N - 1); sc.style.setProperty('--at', k); }
    };
    addEventListener('scroll', scroll, { passive: true }); addEventListener('resize', scroll, { passive: true }); scroll();
    if (cue) cue.addEventListener('click', () => { const b = sc.getBoundingClientRect(); scrollTo({ top: scrollY + b.top + (b.height - innerHeight) * Math.min(N - 1, now + 1) / (N - 1), behavior: 'smooth' }); });
  });
  scenes(); document.addEventListener('scenes', scenes); // /resume/ swaps its page in once the private link has opened it
})();
