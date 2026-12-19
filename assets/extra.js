(() => {
  const root = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(pointer: fine)').matches;
  const small = innerWidth < 700;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const hero = $('.hero'), drink = $('.drink');
  const mk = (tag, cls, parent) => { const e = document.createElement(tag); if (cls) e.className = cls; if (parent) parent.appendChild(e); return e; };

  // image fallback chain: data-fb="next.png last.jpg" (webp → png → bar-background.jpg)
  const guard = img => {
    const list = (img.dataset.fb || '').split(' ').filter(Boolean); if (!list.length) return;
    const next = () => {
      const fb = list.shift(); if (!fb) { img.removeEventListener('error', next); return; }
      img.src = fb; img.classList.remove('missing');
      if (fb.includes('bar-background')) img.classList.add('fallback');
    };
    img.addEventListener('error', next);
    if (img.complete && img.naturalWidth === 0) next();
  };
  $$('img[data-fb]').forEach(guard);

  // background video over its poster image: desktop only, plays only while visible, removed if the file is missing
  const addVideo = (bg, src) => {
    if (reduce || small) return;
    const v = mk('video', '', bg);
    v.muted = true; v.loop = true; v.playsInline = true; v.preload = 'metadata';
    v.setAttribute('aria-hidden', 'true');
    let seen = false;
    v.addEventListener('loadeddata', () => { v.classList.add('ready'); if (seen) v.play().catch(() => {}); });
    v.addEventListener('error', () => v.remove());
    new IntersectionObserver(e => { seen = e[0].isIntersecting; if (seen) v.play().catch(() => {}); else v.pause(); }).observe(bg);
    v.src = src;
  };

  // particles
  const particles = (host, o) => {
    if (reduce) return;
    const c = mk('canvas', 'fx', host); c.setAttribute('aria-hidden', 'true');
    const ctx = c.getContext('2d'); const dpr = Math.min(devicePixelRatio || 1, 2);
    let w = 0, h = 0, run = true, t = 0;
    const size = () => { const r = host.getBoundingClientRect(); w = c.width = r.width * dpr; h = c.height = r.height * dpr; c.style.width = r.width + 'px'; c.style.height = r.height + 'px'; };
    size(); addEventListener('resize', size);
    const n = Math.round(o.count * (small ? .5 : 1));
    const mkp = init => ({ x: Math.random() * w, y: init ? Math.random() * h : (o.type === 'rain' ? -20 : h + 20), r: (Math.random() * 1.6 + .5) * dpr, s: Math.random() * .6 + .25, p: Math.random() * 6.28 });
    const P = Array.from({ length: n }, () => mkp(true));
    new IntersectionObserver(e => { run = e[0].isIntersecting; }).observe(host);
    const frame = () => {
      requestAnimationFrame(frame); if (!run) return; t += .016; ctx.clearRect(0, 0, w, h);
      for (const p of P) {
        let a = .6;
        if (o.type === 'dust') { p.y -= p.s * .35 * dpr; p.x += Math.sin(t + p.p) * .25 * dpr; a = .25 + .55 * Math.abs(Math.sin(t * 1.3 + p.p)); }
        else if (o.type === 'ember') { p.y -= p.s * .9 * dpr; p.x += Math.sin(t * .8 + p.p) * .6 * dpr; a = Math.max(0, p.y / h) * .9; }
        else if (o.type === 'rain') { p.y += (7 + p.s * 7) * dpr; p.x -= 1.4 * dpr; a = .22; }
        else { a = Math.pow(Math.abs(Math.sin(t * .9 + p.p)), 6); }
        if (o.type === 'rain') { ctx.strokeStyle = `rgba(${o.color},${a})`; ctx.lineWidth = dpr; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x + 3 * dpr, p.y - 16 * dpr); ctx.stroke(); }
        else if (o.type === 'sparkle') { const L = p.r * 5 * a; ctx.strokeStyle = `rgba(${o.color},${a})`; ctx.lineWidth = dpr; ctx.beginPath(); ctx.moveTo(p.x - L, p.y); ctx.lineTo(p.x + L, p.y); ctx.moveTo(p.x, p.y - L); ctx.lineTo(p.x, p.y + L); ctx.stroke(); }
        else { ctx.fillStyle = `rgba(${o.color},${a})`; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.283); ctx.fill(); }
        if (p.y < -30 || p.y > h + 30 || p.x < -30) Object.assign(p, mkp(false), { x: Math.random() * w });
      }
    };
    frame();
  };

  const bubbles = (host, n) => {
    if (reduce) return;
    const b = mk('div', 'bubbles', host); b.setAttribute('aria-hidden', 'true');
    for (let i = 0; i < n; i++) { const e = mk('i', '', b); const s = 6 + Math.random() * 20; e.style.cssText = `left:${Math.random() * 100}%;width:${s}px;height:${s}px;animation-duration:${9 + Math.random() * 10}s;animation-delay:${-Math.random() * 14}s`; }
  };

  // floating ingredients
  const SRC = ['ing-lemon', 'ing-ice', 'ing-berries', 'ing-mint'];
  const floaters = (host, items) => {
    if (reduce || !window.gsap) return;
    const layer = mk('div', 'float-layer', host); layer.setAttribute('aria-hidden', 'true');
    const mids = [];
    items.forEach((it, i) => {
      const o = mk('div', 'fl' + (it.blur ? ' blur' : ''), layer);
      o.style.cssText = `left:${it.x}%;top:${it.y}%;width:${small ? it.s * .6 : it.s}px`;
      const m = mk('div', '', o); const im = mk('img', '', m);
      // depth of field: b = blur in px (near and far layers soft, the middle one sharp)
      if (it.b != null) im.style.filter = `blur(${it.b}px) drop-shadow(0 14px 18px rgba(0,0,0,.45))`;
      im.alt = ''; im.loading = host === hero ? 'eager' : 'lazy'; im.decoding = 'async';
      const name = SRC[(it.k ?? i) % 4];
      im.addEventListener('error', () => { if (im.src.endsWith('.webp')) im.src = `assets/${name}.png`; else o.remove(); });
      im.src = `assets/${name}.webp`;
      gsap.to(im, { y: 14 + Math.random() * 14, rotation: (Math.random() - .5) * 40, duration: 2.5 + Math.random() * 2.5, repeat: -1, yoyo: true, ease: 'sine.inOut' });
      gsap.set(im, { rotation: (Math.random() - .5) * 60 });
      mids.push({ m, d: it.d });
      if (window.ScrollTrigger) gsap.to(o, { y: -it.d * 200, ease: 'none', scrollTrigger: { trigger: host, start: 'top bottom', end: 'bottom top', scrub: true } });
    });
    if (fine) {
      const q = mids.map(o => ({ x: gsap.quickTo(o.m, 'x', { duration: 1.2 }), y: gsap.quickTo(o.m, 'y', { duration: 1.2 }), d: o.d }));
      host.addEventListener('pointermove', e => { const r = host.getBoundingClientRect(); const nx = (e.clientX - r.left) / r.width - .5, ny = (e.clientY - r.top) / r.height - .5; q.forEach(o => { o.x(nx * -90 * o.d); o.y(ny * -90 * o.d); }); });
    }
  };

  // mouse parallax on a background / element
  const parallax = (host, target, k) => {
    if (reduce || !fine || !window.gsap) return;
    const qx = gsap.quickTo(target, 'x', { duration: 1.4 }), qy = gsap.quickTo(target, 'y', { duration: 1.4 });
    host.addEventListener('pointermove', e => { const r = host.getBoundingClientRect(); qx(((e.clientX - r.left) / r.width - .5) * -k); qy(((e.clientY - r.top) / r.height - .5) * -k); });
  };

  // progress bar + grain
  const bar = mk('div', 'progress', document.body);
  const upd = () => { const m = document.documentElement.scrollHeight - innerHeight; bar.style.transform = `scaleX(${m > 0 ? scrollY / m : 0})`; };
  addEventListener('scroll', upd, { passive: true }); upd();
  if (!reduce) mk('div', 'grain', document.body).setAttribute('aria-hidden', 'true');

  // cursor: "View" on glasses and photos, a bigger ring on buttons, off on touch screens
  if (fine && !reduce) {
    root.classList.add('has-cursor');
    const ring = mk('div', 'cursor', document.body), dot = mk('div', 'cursor-dot', document.body);
    ring.setAttribute('aria-hidden', 'true'); dot.setAttribute('aria-hidden', 'true');
    let x = innerWidth / 2, y = innerHeight / 2, rx = x, ry = y;
    addEventListener('pointermove', e => { x = e.clientX; y = e.clientY; ring.classList.add('on'); dot.classList.add('on'); dot.style.transform = `translate(${x}px,${y}px)`; }, { passive: true });
    addEventListener('pointerover', e => {
      const v = e.target.closest('.glass,.sw-photo,.next a');
      const b = !v && e.target.closest('.btn,button,.icon-btn');
      ring.classList.toggle('view', !!v); ring.classList.toggle('big', !!b);
      ring.classList.toggle('hover', !v && !b && !!e.target.closest('a'));
      ring.textContent = v ? 'View' : '';
    });
    document.addEventListener('mouseleave', () => { ring.classList.remove('on'); dot.classList.remove('on'); });
    (function loop() { rx += (x - rx) * .18; ry += (y - ry) * .18; ring.style.transform = `translate(${rx}px,${ry}px)`; requestAnimationFrame(loop); })();
  }

  // intro curtain (home, once per session) and page wipe
  let curtain = false;
  if (hero && !reduce) { try { curtain = !sessionStorage.getItem('cz-seen'); sessionStorage.setItem('cz-seen', '1'); } catch (e) {} }
  if (curtain) {
    const c = mk('div', 'curtain', document.body); c.setAttribute('aria-hidden', 'true');
    c.innerHTML = '<svg viewBox="0 0 80 40"><use href="#logo"/></svg>';
    window.__introDelay = 1.9;
    setTimeout(() => c.remove(), 2600);
  }
  const wipe = mk('div', 'wipe', document.body);
  if (!curtain && !reduce) { wipe.classList.add('in'); wipe.addEventListener('animationend', () => wipe.classList.remove('in'), { once: true }); }
  document.addEventListener('click', e => {
    const a = e.target.closest('a'); if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || a.target === '_blank' || reduce) return;
    const u = new URL(a.href, location.href);
    if (u.origin !== location.origin || !/\.html$/.test(u.pathname)) return;
    if (u.pathname === location.pathname) return;
    e.preventDefault(); wipe.style.setProperty('--x', e.clientX + 'px'); wipe.style.setProperty('--y', e.clientY + 'px'); wipe.classList.add('out');
    setTimeout(() => { location.href = a.href; }, 650);
  });
  addEventListener('pageshow', e => { if (e.persisted) wipe.classList.remove('out'); });

  // ===== HOME =====
  if (hero) {
    const bg = $('.bg', hero);
    mk('div', 'glow', bg).setAttribute('aria-hidden', 'true');
    addVideo(bg, 'assets/bg-hero.mp4');
    particles(hero, { type: 'dust', count: 80, color: '201,163,90' });
    bubbles(hero, 10);
    // ingredients only on the two edges: far = small + soft, focus = sharp, near = big + very soft
    floaters(hero, [
      { x: 1, y: 14, s: 90, d: .45, b: 3, k: 1 }, { x: 8, y: 36, s: 120, d: .8, b: 0, k: 0 }, { x: -3, y: 60, s: 200, d: 1.3, b: 8, k: 3 },
      { x: 86, y: 18, s: 120, d: .8, b: 0, k: 2 }, { x: 80, y: 72, s: 84, d: .45, b: 3, k: 0 }, { x: 89, y: 46, s: 210, d: 1.3, b: 8, k: 1 }
    ]);
    parallax(hero, bg, 36);

    // magnetic button: pulled toward the cursor when it comes close
    if (fine && !reduce && window.gsap) $$('[data-magnetic]').forEach(btn => {
      const qx = gsap.quickTo(btn, 'x', { duration: .5, ease: 'power3' }), qy = gsap.quickTo(btn, 'y', { duration: .5, ease: 'power3' });
      const area = btn.closest('section') || document.body;
      area.addEventListener('pointermove', e => {
        const r = btn.getBoundingClientRect(), dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
        const near = Math.hypot(dx, dy) < Math.max(r.width, 140);
        qx(near ? dx * .35 : 0); qy(near ? dy * .35 : 0);
      });
      area.addEventListener('pointerleave', () => { qx(0); qy(0); });
    });

    const panels = $$('.sw-copy');
    const tbl = $('.table');
    if (tbl) {
      bubbles(tbl, 14);
      floaters(tbl, [{ x: 3, y: 8, s: 130, d: .8 }, { x: 90, y: 6, s: 110, d: 1 }, { x: 46, y: 2, s: 80, d: .5, blur: 1 }, { x: 1, y: 60, s: 150, d: 1.2, blur: 1 }, { x: 92, y: 58, s: 140, d: 1.1 }, { x: 30, y: 88, s: 90, d: .7 }, { x: 70, y: 90, s: 110, d: .9, blur: 1 }, { x: 56, y: 40, s: 60, d: .4 }]);
      parallax(tbl, $('.table-bg', tbl), 30);
      if (window.gsap && window.ScrollTrigger && !reduce) {
        gsap.from('.table-head > *', { y: 40, opacity: 0, stagger: .12, scrollTrigger: { trigger: '.table-head', start: 'top 85%', toggleActions: 'play none none reverse' } });
        const glasses = $$('.glass', tbl), cap = $('.table-caption', tbl), capName = $('.tc-name', cap), capText = $('.tc-text', cap);
        const mm = gsap.matchMedia();
        // desktop: pin the table and bring one glass into focus at a time
        mm.add('(min-width: 901px)', () => {
          tbl.classList.add('is-pinned');
          let active = -1;
          const focus = i => {
            if (i === active) return; active = i;
            glasses.forEach((g, k) => g.classList.toggle('active', k === i));
            const p = panels[i];
            capName.textContent = p ? $('.sw-name', p).textContent : $('strong', glasses[i]).textContent;
            capText.textContent = p ? $('.sw-desc', p).textContent : '';
            cap.style.setProperty('--c', glasses[i].style.getPropertyValue('--c'));
            gsap.fromTo(cap, { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: .5, ease: 'power2.out', overwrite: true });
          };
          focus(0);
          ScrollTrigger.create({
            trigger: tbl, start: 'top top', end: () => '+=' + innerHeight * 2.4, pin: true, anticipatePin: 1, invalidateOnRefresh: true,
            onUpdate: st => focus(Math.min(glasses.length - 1, Math.floor(st.progress * glasses.length)))
          });
          return () => { tbl.classList.remove('is-pinned'); glasses.forEach(g => g.classList.remove('active')); };
        });
        // phones and tablets: no pin, 2×2 grid that rises in
        mm.add('(max-width: 900px)', () => {
          gsap.from(glasses, { y: 120, opacity: 0, stagger: .12, ease: 'power3.out', scrollTrigger: { trigger: '.glasses', start: 'top 92%', end: 'top 50%', scrub: 1 } });
        });
      }
    }

    // cocktail switcher: tabs cross-fade background, tint and text; the photo changes through a liquid distortion
    const sw = $('.switch');
    if (sw) {
      const tabs = $$('[role="tab"]', sw), layers = $$('.sw-layer', sw), photo = $('.sw-photo', sw), pimg = $('img', photo);
      const disp = $('#liquid feDisplacementMap'), turb = $('#liquid feTurbulence');
      tabs.forEach(t => { new Image().src = `assets/cocktail-${t.dataset.slug}.jpg`; });
      let cur = 0, tl;
      const show = i => {
        if (i === cur) return; cur = i;
        const t = tabs[i];
        tabs.forEach((b, k) => { b.setAttribute('aria-selected', k === i); b.tabIndex = k === i ? 0 : -1; });
        layers.forEach((l, k) => l.classList.toggle('on', k === i));
        panels.forEach((p, k) => p.classList.toggle('on', k === i));
        photo.href = `cocktail-${t.dataset.slug}.html`; photo.setAttribute('aria-label', `${t.textContent}: view cocktail`);
        const swap = () => { pimg.src = `assets/cocktail-${t.dataset.slug}.jpg`; pimg.alt = t.dataset.alt; };
        if (reduce || !window.gsap || !disp) return swap();
        if (tl) tl.progress(1);
        photo.classList.add('warp');
        tl = gsap.timeline({ onComplete: () => photo.classList.remove('warp') })
          .fromTo(turb, { attr: { baseFrequency: '0.012 0.04' } }, { attr: { baseFrequency: '0.02 0.09' }, duration: 1.1, ease: 'none' }, 0)
          .to(disp, { attr: { scale: 110 }, duration: .45, ease: 'power2.in' }, 0)
          .to(pimg, { opacity: 0, duration: .2 }, .25)
          .add(swap)
          .to(disp, { attr: { scale: 0 }, duration: .65, ease: 'power2.out' })
          .to(pimg, { opacity: 1, duration: .35 }, '<');
      };
      tabs.forEach((t, k) => t.addEventListener('click', () => show(k)));
      $('[role="tablist"]', sw).addEventListener('keydown', e => {
        const n = tabs.length, map = { ArrowRight: cur + 1, ArrowLeft: cur - 1, Home: 0, End: n - 1 };
        if (!(e.key in map)) return;
        e.preventDefault(); const i = (map[e.key] + n) % n; show(i); tabs[i].focus();
      });
    }

    // gold liquid lines between sections
    ['.switch', '.collabs', '.contact'].forEach(sel => {
      const s = $(sel); if (!s) return;
      const d = document.createElement('div');
      d.innerHTML = '<svg class="wave-line" viewBox="0 0 1440 90" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1" d="M0 45C160 0 320 90 480 45S800 0 960 45s320 45 480 0"/></svg>';
      s.parentNode.insertBefore(d.firstChild, s);
    });
    if (window.gsap && window.ScrollTrigger && !reduce) $$('.wave-line path').forEach(p => gsap.to(p, { strokeDashoffset: 0, ease: 'none', scrollTrigger: { trigger: p, start: 'top 95%', end: 'top 45%', scrub: true } }));
    else root.classList.add('no-wave');

    // collab marquee
    const col = $('.collabs'), strip = $('.collabs .strip');
    if (col && strip && !reduce && innerWidth > 900) {
      col.classList.add('is-marquee');
      const track = mk('div', 'strip-track');
      const figs = [...strip.children];
      [...figs, ...figs, ...figs, ...figs].forEach((f, i) => { const c = f.cloneNode(true); if (i >= figs.length) { c.setAttribute('aria-hidden', 'true'); $$('img', c).forEach(im => im.alt = ''); } track.appendChild(c); });
      figs.forEach(f => f.remove()); strip.appendChild(track);
    }
    // 3D tilt of the strip toward the cursor
    if (col && strip && fine && !reduce && window.gsap) {
      gsap.set(strip, { transformPerspective: 1200 });
      const rx = gsap.quickTo(strip, 'rotationX', { duration: .9 }), ry = gsap.quickTo(strip, 'rotationY', { duration: .9 });
      col.addEventListener('pointermove', e => { const r = col.getBoundingClientRect(); ry(((e.clientX - r.left) / r.width - .5) * 10); rx(((e.clientY - r.top) / r.height - .5) * -8); });
      col.addEventListener('pointerleave', () => { rx(0); ry(0); });
    }

    // e-mail: one span per letter so hover can ripple through it (the link keeps its aria-label)
    const mail = $('.contact .mail');
    if (mail && !reduce) mail.innerHTML = [...mail.textContent].map((c, i) => `<span class="ch" aria-hidden="true" style="--i:${i}">${c}</span>`).join('');
  }

  // ===== COCKTAIL PAGES =====
  if (drink) {
    const m = location.pathname.match(/cocktail-([\w-]+)\.html/); const slug = m && m[1];
    const bg = $('.bg', drink), img = $('img', bg);
    const THEME = { 'blue-moonwalk': { type: 'dust', color: '90,150,255', n: 70 }, 'pink-lady': { type: 'sparkle', color: '255,170,205', n: 60 }, 'brooklyn': { type: 'rain', color: '200,215,255', n: 90 }, 'budapest-sunset': { type: 'ember', color: '255,150,70', n: 60 } }[slug];
    if (slug && img) {
      const i2 = mk('img', 'bg2', bg); i2.alt = ''; i2.decoding = 'async';
      i2.addEventListener('error', () => { if (i2.src.endsWith('.webp')) i2.src = `assets/bg2-${slug}.png`; else i2.remove(); });
      i2.src = `assets/bg2-${slug}.webp`;
      if (slug === 'blue-moonwalk') addVideo(bg, 'assets/bg-blue-moonwalk.mp4');
    }
    mk('div', 'mood', drink).setAttribute('aria-hidden', 'true');
    if (THEME) particles(drink, { type: THEME.type, color: THEME.color, count: THEME.n });
    bubbles(drink, 6);
    parallax(drink, bg, 40);
    // scroll parallax: the background drifts slower than the content (yPercent, so it stacks with the mouse x/y)
    if (!reduce && window.gsap && window.ScrollTrigger) {
      gsap.registerPlugin(ScrollTrigger);
      gsap.to(bg, { yPercent: 18, ease: 'none', scrollTrigger: { trigger: drink, start: 'top top', end: 'bottom top', scrub: true } });
      const nb = $('.next-bg');
      if (nb) gsap.fromTo(nb, { yPercent: -12 }, { yPercent: 12, ease: 'none', scrollTrigger: { trigger: nb.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } });
    }
    const ph = $('.drink-photo', drink);
    if (ph && fine && !reduce && window.gsap) {
      gsap.set(ph, { transformPerspective: 900 });
      const qx = gsap.quickTo(ph, 'x', { duration: 1 }), qy = gsap.quickTo(ph, 'y', { duration: 1 }), qr = gsap.quickTo(ph, 'rotationY', { duration: 1 });
      drink.addEventListener('pointermove', e => { const nx = e.clientX / innerWidth - .5, ny = e.clientY / innerHeight - .5; qx(nx * 26); qy(ny * 18); qr(nx * 10); });
    }
  }
})();
