(() => {
  const root = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hasGsap = !!window.gsap;
  const hasST = hasGsap && !!window.ScrollTrigger;

  // Header turns dark after 80px
  const header = document.querySelector('.site-header');
  const onScroll = () => header.classList.toggle('scrolled', scrollY > 80);
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Lenis only on the main page, never with reduced motion
  let lenis = null;
  if (window.Lenis && !reduce && document.querySelector('.hero')) {
    lenis = new Lenis({ duration: 1.2 });
    if (hasST) {
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add(t => lenis.raf(t * 1000));
      gsap.ticker.lagSmoothing(0);
    } else {
      const raf = t => { lenis.raf(t); requestAnimationFrame(raf); };
      requestAnimationFrame(raf);
    }
  }

  // In-page anchors: Lenis when available, then move focus for keyboard users
  document.querySelectorAll('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
    const id = a.getAttribute('href');
    const target = id === '#top' ? document.body : document.querySelector(id);
    if (!target) return;
    e.preventDefault();
    if (lenis) lenis.scrollTo(id === '#top' ? 0 : target, { duration: 1.2, offset: id === '#top' ? 0 : -72 });
    else if (id === '#top') scrollTo(0, 0);
    else target.scrollIntoView();
    if (id !== '#top') { target.setAttribute('tabindex', '-1'); target.focus({ preventScroll: true }); }
  }));

  if (!hasGsap) { root.classList.remove('js'); return; }
  window.__intro = true;
  if (hasST) gsap.registerPlugin(ScrollTrigger);

  // Hero: eyebrow first, then headline lines up from their mask
  if (document.querySelector('.hero')) {
    const tl = gsap.timeline({ delay: window.__introDelay || 0, defaults: { ease: 'power3.out' } });
    tl.to('.hero .eyebrow', { opacity: 1, duration: .6 });
    if (reduce) tl.set('.hero .line > span', { y: 0 }).fromTo('.hero h1', { opacity: 0 }, { opacity: 1, duration: .6 });
    else tl.to('.hero .line > span', { y: 0, duration: .9, stagger: .08 }, '-=.2');
    tl.to('.hero [data-intro]:not(.eyebrow)', { opacity: 1, duration: .6, stagger: .1 }, '-=.4');
  }

  // Cocktail pages: name and text fade in
  const reveal = document.querySelectorAll('[data-reveal]');
  if (reveal.length) gsap.to(reveal, { opacity: 1, y: 0, duration: .8, stagger: .15, ease: 'power2.out' });

  // Collab parallax
  if (hasST && !reduce) gsap.utils.toArray('.frame img').forEach(img => gsap.fromTo(img, { y: -20 }, {
    y: 20, ease: 'none',
    scrollTrigger: { trigger: img.parentElement, start: 'top bottom', end: 'bottom top', scrub: true }
  }));
})();
