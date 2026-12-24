// @ts-nocheck
/*
 * Motion layer: GSAP + ScrollTrigger for animation, Lenis for smooth scroll.
 * Everything here is skipped when the visitor asks for reduced motion.
 * Text is never split into spans, so the PT/EN translation keeps working.
 */
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { $, $$, reduce, setScroller, hdrH, revealSection } from './util';
import { t } from './i18n';

export function initMotion() {
  document.documentElement.classList.add('motion-ready');
  if (reduce) { $$('.rv').forEach((el) => el.classList.add('in')); return; }

  gsap.registerPlugin(ScrollTrigger);
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* ---------- smooth scroll ---------- */
  const lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
  setScroller((y, immediate) => lenis.scrollTo(y, { immediate, force: true, duration: 1.3 }));
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((time) => lenis.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);
  // overlays (project page, lightbox, pop-up) scroll on their own
  new MutationObserver(() => {
    document.body.classList.contains('locked') ? lenis.stop() : lenis.start();
  }).observe(document.body, { attributes: true, attributeFilter: ['class'] });

  // anchor links go through the same smooth scroll
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a || e.defaultPrevented) return;
    const id = a.getAttribute('href').slice(1);
    if (!id) { e.preventDefault(); lenis.scrollTo(0, { duration: 1.3 }); return; }
    const el = document.getElementById(id);
    if (!el || el.tagName !== 'SECTION') return;      // project links keep their own routing
    e.preventDefault();
    revealSection(id);
    history.replaceState(null, '', '#' + id);
  });

  /* ---------- scroll progress ---------- */
  const bar = document.createElement('div');
  bar.className = 'progress';
  bar.setAttribute('aria-hidden', 'true');
  document.body.appendChild(bar);
  gsap.to(bar, { scaleX: 1, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: 0.2 } });

  /* ---------- header hides on the way down, returns on the way up ---------- */
  const header = $('.bar');
  let hidden = false;
  const setHeader = (hide) => {
    if (hide === hidden) return;
    hidden = hide;
    gsap.to(header, { yPercent: hide ? -100 : 0, duration: 0.4, ease: 'power3.out', overwrite: true });
  };
  ScrollTrigger.create({
    start: 0, end: 'max',
    onUpdate: (self) => {
      const open = !$('#mnav').hidden || document.body.classList.contains('locked');
      setHeader(!open && self.scroll() > 240 && self.direction === 1);
    },
  });

  /* ---------- scenery: sky and stars drift with the scroll, the sky follows the mouse ---------- */
  gsap.to('#skyImg', { y: -140, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: true } });
  [['#st1', 0.04], ['#st2', 0.1], ['#st3', 0.2]].forEach(([sel, speed]) => {
    gsap.fromTo(sel, { backgroundPositionY: '0px' }, {
      backgroundPositionY: () => -document.documentElement.scrollHeight * speed + 'px',
      ease: 'none',
      scrollTrigger: { start: 0, end: 'max', scrub: true, invalidateOnRefresh: true },
    });
  });
  const skyX = gsap.quickTo('#skyImg', 'x', { duration: 1.6, ease: 'power3' });
  const planetImg = $('.p-hero img');
  const pX = gsap.quickTo(planetImg, 'x', { duration: 1.4, ease: 'power3' });
  const pY = gsap.quickTo(planetImg, 'y', { duration: 1.4, ease: 'power3' });
  if (fine) {
    addEventListener('mousemove', (e) => {
      const nx = e.clientX / innerWidth - 0.5, ny = e.clientY / innerHeight - 0.5;
      skyX(nx * -24); pX(nx * -34); pY(ny * -34);
    }, { passive: true });
  }

  /* ---------- opening ---------- */
  const planet = $('.p-hero');
  planet.classList.remove('rv');
  const planetOpacity = parseFloat(getComputedStyle(planet).opacity);
  gsap.timeline({ defaults: { ease: 'power3.out' } })
    .fromTo(planet, { opacity: 0, scale: 0.8, rotate: -10 }, { opacity: planetOpacity, scale: 1, rotate: 0, duration: 2.2, clearProps: 'opacity' }, 0.1)
    .fromTo('.hero-top', { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.8 }, 0.2)
    .fromTo('.hero-grid', { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 1 }, 0.8);
  $$('#embarque .rv').forEach((el) => el.classList.remove('rv'));
  gsap.to(planetImg, {
    yPercent: 22, rotate: 14, ease: 'none',
    scrollTrigger: { trigger: '#embarque', start: 'top top', end: 'bottom top', scrub: true },
  });

  /* ---------- section titles: the curtain lifts ---------- */
  $$('.sec-title').forEach((el) => {
    el.classList.remove('rv');
    gsap.fromTo(el,
      { clipPath: 'inset(0% 0% 100% 0%)', y: 64 },
      { clipPath: 'inset(-12% -2% -12% -2%)', y: 0, duration: 1.15, ease: 'power4.out', clearProps: 'clipPath,transform',
        scrollTrigger: { trigger: el, start: 'top 88%', once: true } });
  });

  /* ---------- everything else that enters from the side or from below ---------- */
  $$('.rv').forEach((el) => {
    const from = el.dataset.from;
    const x = from === 'left' || el.classList.contains('slide-in') ? -64 : from === 'right' ? 64 : 0;
    const delay = parseFloat(el.style.getPropertyValue('--d')) || 0;
    el.classList.remove('rv');
    gsap.fromTo(el, { opacity: 0, x, y: x ? 0 : 44 }, {
      opacity: 1, x: 0, y: 0, duration: 1, delay, ease: 'power3.out', clearProps: 'transform',
      scrollTrigger: { trigger: el, start: 'top 90%', once: true },
    });
  });

  /* ---------- numbers count up ---------- */
  $$('.big, .stats strong').forEach((el) => {
    const txt = el.textContent.trim(), n = parseInt(txt, 10);
    if (Number.isNaN(n)) return;
    const o = { v: 0 };
    gsap.to(o, {
      v: n, duration: 1.8, ease: 'power2.out',
      onUpdate: () => { el.textContent = String(Math.round(o.v)).padStart(txt.length, '0'); },
      scrollTrigger: { trigger: el, start: 'top 94%', once: true },
    });
  });

  /* ---------- missions ---------- */
  const tiles = $$('.mosaic .tile');
  gsap.set(tiles, { opacity: 0, y: 90 });
  ScrollTrigger.batch(tiles, {
    // tiles are measured 90px lower (the y above): +=70 starts them as soon as their real top shows
    start: 'top bottom+=70', once: true,
    onEnter: (batch) => gsap.to(batch, { opacity: 1, y: 0, duration: 1.05, ease: 'power3.out', stagger: 0.1, overwrite: true }),
  });
  tiles.forEach((tile) => {
    const art = tile.querySelector('.art');
    if (!art) return;
    gsap.fromTo(art, { '--ay': '-16px' }, {
      '--ay': '16px', ease: 'none',
      scrollTrigger: { trigger: tile, start: 'top bottom', end: 'bottom top', scrub: true },
    });
  });

  if (fine) {
    const cur = document.createElement('div');
    cur.className = 'cursor';
    cur.setAttribute('aria-hidden', 'true');
    document.body.appendChild(cur);
    const cx = gsap.quickTo(cur, 'x', { duration: 0.45, ease: 'power3' });
    const cy = gsap.quickTo(cur, 'y', { duration: 0.45, ease: 'power3' });
    addEventListener('mousemove', (e) => { cx(e.clientX); cy(e.clientY); }, { passive: true });
    tiles.forEach((tile) => {
      tile.addEventListener('mouseenter', () => {
        cur.textContent = t(tile.classList.contains('next-mission') ? 'Iniciar projeto →' : 'Ver missão →');
        gsap.to(cur, { scale: 1, duration: 0.35, ease: 'back.out(2)', overwrite: 'auto' });
      });
      tile.addEventListener('mouseleave', () => gsap.to(cur, { scale: 0, duration: 0.25, ease: 'power2.in', overwrite: 'auto' }));
    });
  }

  // opening a mission: the page grows out of the tile that was clicked
  let tileRect = null;
  document.addEventListener('click', (e) => {
    const tile = e.target.closest('.tile');
    tileRect = tile ? tile.getBoundingClientRect() : null;
  }, true);
  document.addEventListener('detail-open', () => {
    const d = $('#detail'), r = tileRect;
    const from = r
      ? `inset(${r.top}px ${innerWidth - r.right}px ${innerHeight - r.bottom}px ${r.left}px)`
      : 'inset(50% 50% 50% 50%)';
    gsap.fromTo(d, { clipPath: from }, { clipPath: 'inset(0px 0px 0px 0px)', duration: 0.85, ease: 'power4.inOut', clearProps: 'clipPath' });
    gsap.from('#dInner > *', { y: 48, opacity: 0, duration: 0.9, ease: 'power3.out', stagger: 0.07, delay: 0.35, clearProps: 'all' });
    tileRect = null;
  });

  /* ---------- about: the text sharpens as you read ---------- */
  $$('.about-text .lead, .about-text .bio').forEach((p) => {
    p.classList.add('mask-read');
    gsap.fromTo(p, { '--p': '-20%' }, {
      '--p': '125%', ease: 'none',
      scrollTrigger: { trigger: p, start: 'top 88%', end: 'bottom 48%', scrub: true,
        onLeave: () => p.classList.remove('mask-read') },
    });
  });

  // images and fonts change heights: measure again once they have arrived
  addEventListener('load', () => ScrollTrigger.refresh());
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => ScrollTrigger.refresh());
}
