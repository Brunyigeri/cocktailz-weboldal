(() => {
  const root = document.documentElement;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const small = innerWidth < 700;
  const motion = !!(window.gsap && window.ScrollTrigger) && !reduce;
  const hero = $('.hero'), drink = $('.drink');
  const mk = (tag, cls, parent) => { const e = document.createElement(tag); e.className = cls; e.setAttribute('aria-hidden', 'true'); parent.appendChild(e); return e; };

  // image fallback chain: data-fb="next.png last.jpg"
  $$('img[data-fb]').forEach(img => {
    const list = img.dataset.fb.split(' ');
    const next = () => {
      const fb = list.shift(); if (!fb) return;
      img.src = fb; img.classList.remove('missing');
      if (fb.includes('bar-background')) img.classList.add('fallback');
    };
    img.addEventListener('error', next);
    if (img.complete && img.naturalWidth === 0 && img.loading !== 'lazy') next();
  });

  // ping-pong background video: desktop only, plays only while visible
  if (!reduce && !small) $$('[data-video]').forEach(bg => {
    const v = mk('video', '', bg);
    v.muted = v.loop = v.playsInline = true;
    let seen = false;
    const play = () => { if (seen) v.play().catch(() => {}); };
    v.addEventListener('loadeddata', () => { v.classList.add('ready'); play(); });
    v.addEventListener('error', () => v.remove());
    new IntersectionObserver(e => { seen = e[e.length - 1].isIntersecting; if (seen) play(); else v.pause(); }).observe(bg);
    v.src = bg.dataset.video;
  });

  // light particles: gold dust on the hero, one kind per cocktail page
  const particles = (host, type, color, count) => {
    if (reduce) return;
    const c = mk('canvas', 'fx', host), ctx = c.getContext('2d'), dpr = Math.min(devicePixelRatio || 1, 2);
    let w = 0, h = 0, run = true, t = 0;
    const size = () => { w = c.width = host.clientWidth * dpr; h = c.height = host.clientHeight * dpr; c.style.width = host.clientWidth + 'px'; c.style.height = host.clientHeight + 'px'; };
    size(); addEventListener('resize', size);
    const make = first => ({ x: Math.random() * w, y: first ? Math.random() * h : type === 'rain' ? -20 : h + 20, r: (Math.random() * 1.6 + .5) * dpr, s: Math.random() * .6 + .25, p: Math.random() * 6.28 });
    const P = Array.from({ length: small ? count / 2 : count }, () => make(true));
    new IntersectionObserver(e => { run = e[e.length - 1].isIntersecting; }).observe(host);
    const line = (x1, y1, x2, y2) => { ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); };
    (function frame() {
      requestAnimationFrame(frame); if (!run) return;
      t += .016; ctx.clearRect(0, 0, w, h); ctx.lineWidth = dpr;
      P.forEach((p, i) => {
        let a;
        if (type === 'rain') { p.y += (7 + p.s * 7) * dpr; p.x -= 1.4 * dpr; a = .22; }
        else if (type === 'sparkle') a = Math.pow(Math.abs(Math.sin(t * .9 + p.p)), 6);
        else if (type === 'ember') { p.y -= p.s * .9 * dpr; p.x += Math.sin(t * .8 + p.p) * .6 * dpr; a = Math.max(0, p.y / h) * .9; }
        else { p.y -= p.s * .35 * dpr; p.x += Math.sin(t + p.p) * .25 * dpr; a = .25 + .55 * Math.abs(Math.sin(t * 1.3 + p.p)); }
        ctx.strokeStyle = ctx.fillStyle = `rgba(${color},${a})`;
        if (type === 'rain') line(p.x, p.y, p.x + 3 * dpr, p.y - 16 * dpr);
        else if (type === 'sparkle') { const L = p.r * 5 * a; line(p.x - L, p.y, p.x + L, p.y); line(p.x, p.y - L, p.x, p.y + L); }
        else { ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.283); ctx.fill(); }
        if (p.y < -30 || p.y > h + 30 || p.x < -30) P[i] = make(false);
      });
    })();
  };
  if (hero) particles(hero, 'dust', '201,163,90', 70);
  const THEME = { 'blue-moonwalk': ['dust', '90,150,255', 70], 'pink-lady': ['sparkle', '255,170,205', 60], 'brooklyn': ['rain', '200,215,255', 90], 'budapest-sunset': ['ember', '255,150,70', 60] }[document.body.dataset.slug];
  if (drink && THEME) particles(drink, ...THEME);

  // header and progress bar
  const header = $('.site-header'), bar = mk('div', 'progress', document.body);
  const onScroll = () => {
    header.classList.toggle('scrolled', scrollY > 80);
    const m = root.scrollHeight - innerHeight;
    bar.style.transform = `scaleX(${m > 0 ? scrollY / m : 0})`;
  };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  // intro curtain (home, once per session) and the circular page change
  let introDelay = 0;
  if (!reduce) {
    let first = false;
    if (hero && !location.hash) try { first = !sessionStorage.getItem('cz-seen'); sessionStorage.setItem('cz-seen', '1'); } catch (e) {}
    const wipe = mk('div', 'wipe', document.body);
    if (first) {
      const c = mk('div', 'curtain', document.body);
      c.innerHTML = '<svg viewBox="0 0 80 40"><use href="#logo"/></svg>';
      introDelay = 1.9;
      setTimeout(() => c.remove(), 2600);
    } else {
      wipe.classList.add('in');
      wipe.addEventListener('animationend', () => wipe.classList.remove('in'), { once: true });
    }
    document.addEventListener('click', e => {
      const a = e.target.closest('a');
      if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || a.target === '_blank') return;
      const u = new URL(a.href, location.href);
      if (u.origin !== location.origin || !/\.html$/.test(u.pathname) || u.pathname === location.pathname) return;
      e.preventDefault();
      // a keyboard click has no pointer position: open from the centre
      if (e.detail) { wipe.style.setProperty('--x', e.clientX + 'px'); wipe.style.setProperty('--y', e.clientY + 'px'); }
      wipe.classList.add('out');
      setTimeout(() => { location.href = a.href; }, 650);
    });
    addEventListener('pageshow', e => { if (e.persisted) wipe.classList.remove('out'); });
  }

  // smooth scroll
  let lenis = null;
  if (window.Lenis && motion) {
    lenis = new Lenis({ duration: 1.2 });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(t => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }

  // in-page links; a pinned section is measured by its spacer
  const goTo = (el, instant) => {
    const spacer = el.closest('.pin-spacer'), y = (spacer || el).getBoundingClientRect().top + scrollY;
    if (lenis) lenis.scrollTo(y, { immediate: instant, duration: 1.4, force: true }); else scrollTo(0, y);
  };
  $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
    const id = a.getAttribute('href'), target = $(id);
    if (!target) return;
    e.preventDefault();
    if (id === '#top') { if (lenis) lenis.scrollTo(0, { duration: 1.4 }); else scrollTo(0, 0); return; }
    goTo(target);
    target.setAttribute('tabindex', '-1'); target.focus({ preventScroll: true });
  }));

  if (!motion) { root.classList.remove('js'); window.__intro = true; return; }
  window.__intro = true;
  gsap.registerPlugin(ScrollTrigger);

  // the shared gesture: pictures open from the foam's circle
  const open = (el, at, trigger, delay = 0) => gsap.fromTo(el, { clipPath: `circle(0% at ${at})` }, {
    clipPath: `circle(125% at ${at})`, duration: 1.5, delay, ease: 'power3.inOut', clearProps: 'clipPath',
    scrollTrigger: trigger && { trigger, start: 'top 78%', once: true }
  });

  // ===== HOME =====
  if (hero) {
    gsap.timeline({ delay: introDelay, defaults: { ease: 'power3.out' } })
      .to('.hero .line > span', { y: 0, duration: 1.1 })
      .to('.hero .sub, .hero .btn', { opacity: 1, duration: .7, stagger: .12 }, '-=.5');

    // leaving the hero, the bar closes into a glass-sized circle
    gsap.timeline({ scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true }, defaults: { ease: 'none' } })
      .fromTo('.hero .bg', { clipPath: 'circle(82% at 50% 50%)' }, { clipPath: 'circle(14% at 50% 72%)' }, 0)
      .to('.hero-inner', { y: -90, opacity: 0, duration: .3 }, 0);

    // pins are created in page order, so each one is measured after the pins above it
    const mm = gsap.matchMedia();

    // foam printing: scroll drives the print head across logo, face and pattern
    const print = $('.print'), sheets = $$('.sheet', print), kinds = $$('.kinds li', print), headEl = $('.print-head', print);
    const STEP = 1.3;
    const printing = trigger => {
      print.classList.add('is-live');
      const tl = gsap.timeline({ defaults: { ease: 'none', duration: 1 }, scrollTrigger: { ...trigger, scrub: .5 } });
      sheets.forEach((s, i) => {
        tl.fromTo(s, { clipPath: 'inset(0% 0% 100% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)' }, i * STEP)
          .fromTo(headEl, { top: '0%' }, { top: '100%', immediateRender: i === 0 }, i * STEP);
      });
      tl.to({}, { duration: .3 });
      const mark = () => { const n = Math.min(sheets.length - 1, Math.floor(tl.time() / STEP)); kinds.forEach((k, i) => k.classList.toggle('on', i === n)); };
      tl.eventCallback('onUpdate', mark); mark();
    };
    mm.add('(min-width: 901px) and (min-height: 700px)', () => {
      print.classList.add('is-pinned');
      ScrollTrigger.create({ trigger: print, start: 'top top', end: '+=160%', pin: true });
      printing({ trigger: print, start: 'top 55%', end: () => '+=' + innerHeight * 2.05, invalidateOnRefresh: true });
      return () => print.classList.remove('is-pinned', 'is-live');
    });
    mm.add('(max-width: 900px), (max-height: 699px)', () => {
      printing({ trigger: '.sheets', start: 'top 75%', end: () => '+=' + innerHeight * .9 });
      return () => print.classList.remove('is-live');
    });

    // who it is for: the active word follows the normal scroll (no pin), hover takes over
    const aud = $('.aud'), people = $$('li', aud);
    mm.add('(min-width: 901px)', () => {
      aud.classList.add('is-live');
      let now = -1, step = -1;
      const show = i => {
        if (i === now) return;
        people.forEach((p, k) => { p.classList.toggle('was', k === now); p.classList.remove('on'); });
        void aud.offsetWidth; // restart the circle even when going back to the last photo
        people[i].classList.remove('was'); void aud.offsetWidth;
        people[i].classList.add('on'); now = i;
      };
      show(0);
      void aud.offsetHeight; // commit the collapsed height before transitions switch on
      aud.classList.add('is-ready');
      const onEnter = people.map((p, i) => { const f = () => show(i); p.addEventListener('pointerenter', f); return f; });
      ScrollTrigger.create({
        trigger: aud, start: 'center 80%', end: 'center 25%',
        onUpdate: st => { const i = Math.min(people.length - 1, Math.floor(st.progress * people.length)); if (i !== step) { step = i; show(i); } }
      });
      return () => {
        aud.classList.remove('is-live', 'is-ready');
        people.forEach((p, i) => { p.classList.remove('on', 'was'); p.removeEventListener('pointerenter', onEnter[i]); });
      };
    });

    // how it goes: the korong is made once, on its own clock; hovering a step replays it
    const making = $('.making'), steps = $('.steps'), stepEls = $$('li', steps);
    if (making) {
      const disc = $('.m-disc', making), d = { y: 310, sx: 1, sy: 1 };
      const place = () => disc.setAttribute('transform', `matrix(${d.sx} 0 0 ${d.sy} 300 ${d.y})`);
      const m = s => $$(s, making);
      const tl = gsap.timeline({ paused: true, defaults: { ease: 'power2.inOut' } });
      tl.fromTo(m('.m-logo'), { strokeDasharray: 420, strokeDashoffset: 420 }, { strokeDashoffset: 0, duration: .9 }, 0)
        .addLabel('s0', .8)
        .fromTo(m('.m-ring'), { strokeDashoffset: 1, opacity: 0 }, { strokeDashoffset: 0, opacity: 1, duration: .8 }, .9)
        .addLabel('s1', 1.7)
        .fromTo(m('.m-line'), { strokeDashoffset: 1, opacity: 0 }, { strokeDashoffset: 0, opacity: 1, duration: 1, stagger: .08 }, 1.9)
        .fromTo(m('.m-drink'), { opacity: 0 }, { opacity: 1, duration: .8 }, 2.4)
        .fromTo(d, { y: 310, sx: 1, sy: 1 }, { y: 120, sx: .93, sy: .215, duration: 1, onUpdate: place }, 1.9)
        .to(d, { y: 200, duration: .6, ease: 'bounce.out', onUpdate: place }, 2.95)
        .fromTo(m('.m-ripple'), { opacity: .9, scale: 1, transformOrigin: '50% 50%' }, { opacity: 0, scale: 1.3, duration: .9, ease: 'power2.out', immediateRender: false }, 3.2)
        .addLabel('s2', 4.1);
      const mark = () => { const t = tl.time(), n = t < .9 ? 0 : t < 1.9 ? 1 : 2; stepEls.forEach((s, i) => s.classList.toggle('on', i <= n)); };
      tl.eventCallback('onUpdate', () => { place(); mark(); });
      steps.classList.add('is-live'); place(); mark();
      let played = false;
      ScrollTrigger.create({ trigger: making, start: 'top 60%', once: true, onEnter: () => tl.play().then(() => { played = true; }) });
      if (matchMedia('(hover: hover)').matches) {
        stepEls.forEach((s, i) => s.addEventListener('pointerenter', () => { if (played) tl.tweenTo('s' + i, { duration: .9, ease: 'power2.inOut' }); }));
        steps.addEventListener('pointerleave', () => { if (played) tl.tweenTo('s2', { duration: 1.2, ease: 'power2.inOut' }); });
      }
    }

    // table scene: pinned on desktop, scrolling moves the focus from glass to glass
    const tbl = $('.table'), glasses = $$('.glass', tbl), layers = $$('.layer', tbl), cap = $('.caption', tbl);
    mm.add('(min-width: 901px) and (min-height: 600px)', () => {
      tbl.classList.add('is-pinned');
      let active = -1, capTl = null;
      const fill = () => {
        $('strong', cap).textContent = $('h3', glasses[active]).textContent;
        $('p', cap).textContent = $('p', glasses[active]).textContent;
      };
      const focus = i => {
        if (i === active) return;
        const first = active < 0; active = i;
        glasses.forEach((g, k) => g.classList.toggle('active', k === i));
        // layers stack in order and the ones below stay opaque, so the table never flashes through
        layers.forEach((l, k) => l.classList.toggle('on', k <= i));
        if (first) { fill(); return; }
        // old text leaves, then the new one arrives: .7s in all, like the cards
        if (capTl) capTl.kill();
        capTl = gsap.timeline()
          .to(cap.children, { opacity: 0, y: -12, duration: .22, ease: 'power2.in' })
          .add(fill)
          .set(cap.children, { y: 16 })
          .to(cap.children, { opacity: 1, y: 0, duration: .48, ease: 'power3.out' });
      };
      focus(0);
      const onFocus = glasses.map((g, i) => { const f = () => focus(i); g.addEventListener('focus', f); return f; });
      ScrollTrigger.create({
        trigger: tbl, start: 'top top', end: '+=160%', pin: true,
        onUpdate: st => focus(Math.min(glasses.length - 1, Math.floor(st.progress * glasses.length)))
      });
      return () => {
        tbl.classList.remove('is-pinned');
        if (capTl) capTl.kill();
        gsap.set(cap.children, { clearProps: 'opacity,transform' });
        glasses.forEach((g, i) => { g.classList.remove('active'); g.removeEventListener('focus', onFocus[i]); });
        layers.forEach(l => l.classList.remove('on'));
      };
    });
    mm.add('(max-width: 900px), (max-height: 599px)', () => { glasses.forEach(g => open($('.g-photo', g), '50% 55%', g)); });

    // collabs and team
    $$('.strip .frame').forEach((f, i) => {
      open(f, '50% 45%', '.strip', i * .14);
      gsap.fromTo($('img', f), { yPercent: -4 }, { yPercent: 4, ease: 'none', scrollTrigger: { trigger: f, start: 'top bottom', end: 'bottom top', scrub: true } });
    });
    open('.team-photo', '45% 30%', '.team-grid');
    gsap.fromTo('.contact .bg', { yPercent: -10 }, { yPercent: 6, ease: 'none', scrollTrigger: { trigger: '.contact', start: 'top bottom', end: 'bottom bottom', scrub: true } });
  }

  // ===== COCKTAIL PAGES =====
  if (drink) {
    gsap.to('[data-reveal]', { opacity: 1, y: 0, duration: 1, delay: .35, stagger: .15, ease: 'power3.out' });
    open('.drink-photo .frame', '50% 50%', null, .25);
    gsap.from('.drink-photo', { scale: .92, duration: 1.8, delay: .25, ease: 'power3.out' });
    gsap.to('.drink .bg', { yPercent: 18, ease: 'none', scrollTrigger: { trigger: drink, start: 'top top', end: 'bottom top', scrub: true } });
    if ($('.second')) open('.second .frame', '50% 60%', '.second-grid');
    gsap.fromTo('.next-bg', { yPercent: -10 }, { yPercent: 10, ease: 'none', scrollTrigger: { trigger: '.next', start: 'top bottom', end: 'bottom top', scrub: true } });
  }

  // section headlines: words rise out of their mask, after the pins above are measured
  $$('[data-rise]').forEach(h => {
    h.innerHTML = h.textContent.trim().split(/\s+/).map(w => `<span class="w"><span>${w}</span></span>`).join(' ');
    gsap.from($$('.w > span', h), { yPercent: 130, duration: 1, stagger: .07, ease: 'power3.out', scrollTrigger: { trigger: h, start: 'top 85%', once: true } });
  });

  // late fonts and arriving on index.html#section both need the pinned heights first
  addEventListener('load', () => {
    ScrollTrigger.refresh();
    const target = location.hash.length > 1 && document.getElementById(location.hash.slice(1));
    if (target) goTo(target, true);
  });
  if (document.fonts) document.fonts.ready.then(() => ScrollTrigger.refresh());
})();
