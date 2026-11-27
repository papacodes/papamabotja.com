/* papamabotja.com loading system, shared by every page (2026-11-27).
   Three rules, so a slow connection feels progressive and a fast one never waits:
   1. Never show an empty box. Every photo carries a 1 KB blurred preview inline and pulls into focus when the real one lands.
   2. Never make a fast connection wait. Loaders only appear after 300 ms; cached images skip the animation entirely.
   3. Never hide what you've scrolled past. A fast scroll or an anchor jump shows everything above at once. */
(() => {
  window.flowReady = true;
  const root = document.documentElement;
  const on = root.classList.contains('js'); // false if the safety timeout already gave up on us
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Progress line: tracks the photos you can actually see ---------- */
  const bar = document.createElement('div');
  bar.className = 'loadbar';
  bar.setAttribute('aria-hidden', 'true');
  document.body.appendChild(bar);
  let total = 0, done = 0, shown = 0, showTimer = 0, trickle = 0;
  const paint = () => bar.style.setProperty('--p', shown.toFixed(3));
  const track = () => {
    if (total === 0) {
      showTimer = setTimeout(() => bar.classList.add('on'), 300);
      // creep toward the next step so the line never looks stalled
      trickle = setInterval(() => { const next = Math.min((done + 0.9) / total, 0.96); shown += (next - shown) * 0.12; paint(); }, 200);
    }
    total++;
  };
  const settle = () => {
    done++;
    shown = Math.max(shown, done / total); paint();
    if (done < total) return;
    clearTimeout(showTimer); clearInterval(trickle);
    setTimeout(() => {
      bar.classList.remove('on');
      setTimeout(() => { if (done === total) { total = done = shown = 0; paint(); } }, 500);
    }, 250);
  };

  /* ---------- Photos ----------
     The inline boot script marks each photo .ok once it's loaded and decoded (it runs before this file
     arrives, so slow connections are covered from the first byte). Here we only feed the progress line. */
  const imgs = [...document.querySelectorAll('img[data-lq]')];
  imgs.forEach(img => { if (!img.classList.contains('ok') && img.complete && img.naturalWidth) img.classList.add('ok', 'now'); });
  if ('IntersectionObserver' in window) {
    const near = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return;
      near.unobserve(e.target);
      if (!e.target.classList.contains('ok')) { e.target.dataset.tracked = '1'; track(); }
    }), { rootMargin: '25% 0px' });
    imgs.forEach(img => img.classList.contains('ok') || near.observe(img));
    document.addEventListener('lq', () => imgs.forEach(img => {
      if (img.dataset.tracked === '1' && img.classList.contains('ok')) { img.dataset.tracked = 'done'; settle(); }
    }));
  }

  /* ---------- Reveal on scroll ---------- */
  const start = () => {
    const pending = new Set(document.querySelectorAll('.rv, [data-reveal]'));
    const show = (el, instant) => {
      if (instant) el.classList.add('now');
      el.classList.add('in');
      pending.delete(el);
      io && io.unobserve(el);
    };
    if (!on || reduce || !('IntersectionObserver' in window)) { pending.forEach(el => show(el, true)); return; }
    var io = new IntersectionObserver(es => es.forEach(e => e.isIntersecting && show(e.target)), { rootMargin: '0px 0px -6% 0px' });
    pending.forEach(el => io.observe(el));
    // Rule 3: anything already above the viewport (fast scroll, #anchor, restored scroll) shows instantly
    let ticking = false;
    const sweep = () => { ticking = false; pending.forEach(el => { if (el.getBoundingClientRect().bottom < 0) show(el, true); }); };
    addEventListener('scroll', () => { if (!ticking && pending.size) { ticking = true; requestAnimationFrame(sweep); } }, { passive: true });
    sweep();
  };
  // A prerendered page (hover on the front door) waits until it's actually shown, so you still see it arrive
  if (document.prerendering) document.addEventListener('prerenderingchange', start, { once: true }); else start();

  /* ---------- Gentle parallax for [data-parallax] (only while on screen) ---------- */
  const px = [...document.querySelectorAll('[data-parallax]')];
  if (px.length && !reduce && 'IntersectionObserver' in window) {
    const live = new Set();
    let raf = 0;
    const frame = () => {
      raf = 0;
      const vh = innerHeight;
      live.forEach(el => {
        const r = el.parentElement.getBoundingClientRect();
        const off = (r.top + r.height / 2 - vh / 2) / vh; // -1 .. 1 around the centre
        el.style.setProperty('--py', (off * parseFloat(el.dataset.parallax) * 100).toFixed(1) + 'px');
      });
    };
    const pio = new IntersectionObserver(es => es.forEach(e => e.isIntersecting ? live.add(e.target) : live.delete(e.target)));
    px.forEach(el => pio.observe(el));
    addEventListener('scroll', () => { if (live.size && !raf) raf = requestAnimationFrame(frame); }, { passive: true });
    frame();
  }

  /* ---------- Prefetch the page behind a link the moment you show intent ---------- */
  const fetched = new Set();
  const prefetch = a => {
    const href = a.getAttribute('href');
    if (!href || fetched.has(href)) return;
    fetched.add(href);
    const l = document.createElement('link');
    l.rel = 'prefetch'; l.href = href;
    document.head.appendChild(l);
  };
  document.querySelectorAll('a[data-prefetch]').forEach(a => {
    ['pointerenter', 'focus', 'touchstart'].forEach(ev => a.addEventListener(ev, () => prefetch(a), { once: true, passive: true }));
  });

  /* ---------- [data-perf]: what this page actually cost to load ---------- */
  const perf = document.querySelector('[data-perf]');
  if (perf && performance.getEntriesByType) {
    addEventListener('load', () => setTimeout(() => {
      const nav = performance.getEntriesByType('navigation')[0];
      if (!nav) return;
      const kb = Math.round([nav, ...performance.getEntriesByType('resource')].reduce((s, r) => s + (r.transferSize || 0), 0) / 1024);
      const ms = Math.max(0, nav.loadEventStart - (nav.activationStart || 0));
      const time = ms < 50 ? 'instantly' : `in ${(ms / 1000).toFixed(2)}s`;
      perf.textContent = kb > 0 ? `Hand-built, no framework · ${kb} KB · loaded ${time}` : `Hand-built, no framework · loaded ${time} from cache`;
      perf.hidden = false;
    }, 0), { once: true });
  }
})();
