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

  /* Run now, then at most once a frame while scrolling or resizing */
  const onScroll = fn => {
    let q = 0;
    const run = () => { q = 0; fn(); }, ask = () => { q = q || requestAnimationFrame(run); };
    addEventListener('scroll', ask, { passive: true }); addEventListener('resize', ask, { passive: true });
    fn();
  };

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

  /* ---------- [data-words]: scripture that lights up word by word as it rises ---------- */
  if (on && !reduce) document.querySelectorAll('[data-words]').forEach(el => {
    const walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), nodes = [];
    while (walk.nextNode()) nodes.push(walk.currentNode);
    nodes.forEach(n => {
      const f = document.createDocumentFragment();
      n.data.split(/(\s+)/).forEach(t => {
        if (!t.trim()) { f.append(t); return; }
        const w = document.createElement('span'); w.className = 'w'; w.textContent = t; f.append(w);
      });
      n.replaceWith(f);
    });
    const words = [...el.querySelectorAll('.w')];
    onScroll(() => {
      const k = (innerHeight * .88 - el.getBoundingClientRect().top) / (innerHeight * .38);
      words.forEach((w, i) => w.classList.toggle('lit', k * words.length > i + .5));
    });
  });

  /* ---------- [data-clip]: a few silent seconds of a posted message, once per visit into view ----------
     Skipped on data saver, slow connections and reduced motion; those keep the still. */
  const net = navigator.connection || {};
  if (!reduce && !net.saveData && !/2g|3g/.test(net.effectiveType || '') && 'IntersectionObserver' in window) {
    const vio = new IntersectionObserver(es => es.forEach(e => {
      let v = e.target.querySelector('video');
      if (!e.isIntersecting) { if (v) { v.pause(); v.classList.remove('on'); } return; }
      if (!v) {
        v = document.createElement('video');
        v.muted = true; v.playsInline = true; v.setAttribute('aria-hidden', 'true'); v.tabIndex = -1;
        v.src = e.target.dataset.clip;
        v.addEventListener('playing', () => v.classList.add('on'));
        v.addEventListener('ended', () => v.classList.remove('on'));
        e.target.append(v);
      }
      v.currentTime = 0;
      v.play().catch(() => {}); // autoplay refused (e.g. low power mode): the still stays
    }), { threshold: .7 });
    document.querySelectorAll('[data-clip]').forEach(f => vio.observe(f));
  }

  /* ---------- [data-scrub]: ties --t to the scroll ----------
     "from to": eases 0 to 1 as the element's middle passes those heights on screen (0 top, 1 bottom), then holds.
     "through": 1 to 0 at a steady pace from the moment it enters the screen until it has left. Never holds. */
  if (on && !reduce) document.querySelectorAll('[data-scrub]').forEach(el => {
    const through = el.dataset.scrub === 'through', [from, to] = el.dataset.scrub.split(' ').map(Number);
    let last = -1;
    onScroll(() => {
      const r = el.getBoundingClientRect(), clamp = v => Math.min(1, Math.max(0, v));
      const x = clamp(through ? r.bottom / (innerHeight + r.height) : (from - (r.top + r.height / 2) / innerHeight) / (from - to));
      const t = +(through ? x : x * x * (3 - 2 * x)).toFixed(4);
      if (t !== last) el.style.setProperty('--t', last = t);
    });
  });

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

  /* ---------- Footer: the year keeps itself current; the Adakin band's glow follows the pointer ---------- */
  document.querySelectorAll('[data-year]').forEach(y => { y.textContent = Math.max(+y.textContent, new Date().getFullYear()); });
  const band = document.querySelector('.credit-band');
  if (band) band.addEventListener('pointermove', e => { const r = band.getBoundingClientRect(); band.style.setProperty('--mx', ((e.clientX - r.left) / r.width * 100).toFixed(1) + '%'); });

  /* ---------- Links out: say where they go and ask first, then open in a new tab ---------- */
  const leave = document.getElementById('leave');
  if (leave && leave.showModal) {
    const NAMES = { 'ig.me': 'Instagram', 'instagram.com': 'Instagram', 'tiktok.com': 'TikTok', 'facebook.com': 'Facebook', 'play.google.com': 'Google Play', 'davarapp.co.za': 'Davar', 'adakindigital.com': 'Adakin Digital', 'linkedin.com': 'LinkedIn' };
    const go = leave.querySelector('[data-leave-go]');
    document.addEventListener('click', e => {
      const a = e.target.closest('a[href^="http"]');
      if (!a || a === go || a.host === location.host) return;
      e.preventDefault();
      const host = a.hostname.replace(/^www\./, '');
      leave.querySelector('[data-leave-name]').textContent = a.dataset.name ? a.dataset.name : a.classList.contains('in-davar') ? a.title.replace('Read ', '') : NAMES[host] || 'another website'; // "John 3:16 in Davar"
      leave.querySelector('[data-leave-host]').textContent = host;
      go.href = a.href;
      a.classList.add('lit'); // on a phone there's no hover, so the mark lights while the box is open
      leave.addEventListener('close', () => a.classList.remove('lit'), { once: true });
      leave.showModal();
    });
    go.addEventListener('click', () => leave.close());
    leave.querySelector('[data-leave-stay]').addEventListener('click', () => leave.close());
    leave.addEventListener('click', e => { if (e.target === leave) { const r = leave.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) leave.close(); } });
  }

  /* ---------- Papa's mark, or any of his own words in the teaching: say whose words they are ---------- */
  const whose = document.getElementById('whose');
  if (whose && whose.showModal) {
    document.addEventListener('click', e => { if (e.target.closest('a, .page, dialog') || (e.target.closest('button') && !e.target.closest('.pm-mark')) || String(getSelection())) return; if (e.target.closest('.mine, .beat .after, .trail h3, .within .after, .came .part-h p, .card .after, .answer .after, .ans .ctx p')) whose.showModal(); });
    whose.querySelector('[data-whose-close]').addEventListener('click', () => whose.close());
    whose.addEventListener('click', e => { const r = whose.getBoundingClientRect(); if (e.target === whose && (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)) whose.close(); });
  }

  /* ---------- "Share it": the phone's own share sheet, or the link copied ---------- */
  document.querySelectorAll('[data-share]').forEach(b => { const was = b.textContent; b.addEventListener('click', async () => {
    const url = b.dataset.share; if (navigator.share) { try { await navigator.share({ title: 'The Architecture of Redemption', text: 'A free Bible lesson on Davar: The Architecture of Redemption', url }); } catch {} return; }
    try { await navigator.clipboard.writeText(url); b.textContent = 'Link copied'; } catch { b.textContent = 'Press and hold the button beside this to copy'; } setTimeout(() => { b.textContent = was; }, 2600);
  }); });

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
