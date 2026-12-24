// @ts-nocheck
/*
 * "Da ideia ao projeto": pick an ingredient, board the ship, launch, and the final art lands.
 * Every ingredient leads to the same launch and the same art.
 *
 * Two files are meant to be dropped in by hand (until they exist, drawn stand-ins appear):
 *   public/img/launch/nave.png        the ship (transparent PNG, nose up, no flame)
 *   public/img/launch/arte-final.webp the final art (4:5, e.g. 1600 x 2000)
 */
import gsap from 'gsap';
import { $, $$, reduce } from './util';
import { t } from './i18n';

/* ---------- stand-in art, used only while arte-final.webp is missing ---------- */
const C = { void: '#0b0b0c', paper: '#f3f1ec', red: '#e5232f' };
const MONO = "font-family:'Geist Mono',ui-monospace,Menlo,monospace";
const f = (n) => Math.round(n * 10) / 10;
function mulberry32(a) {
  return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let x = Math.imul(a ^ (a >>> 15), 1 | a); x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x; return ((x ^ (x >>> 14)) >>> 0) / 4294967296; };
}
function placeholderArt() {
  const r = mulberry32(7);
  const pts = Array.from({ length: 11 }, () => [40 + r() * 320, 70 + r() * 340]).sort((a, b) => a[0] - b[0]);
  const last = pts[pts.length - 1];
  return `<rect width="400" height="500" fill="${C.void}"/>
    <rect x="10" y="10" width="380" height="480" fill="none" stroke="${C.paper}" stroke-opacity=".22"/>
    <polyline points="${pts.map((p) => f(p[0]) + ',' + f(p[1])).join(' ')}" fill="none" stroke="${C.paper}" stroke-opacity=".75"/>
    ${pts.slice(0, -1).map((p) => `<circle cx="${f(p[0])}" cy="${f(p[1])}" r="${f(2 + r() * 2)}" fill="${C.paper}"/>`).join('')}
    <circle cx="${f(last[0])}" cy="${f(last[1])}" r="7" fill="${C.red}"/><circle cx="${f(last[0])}" cy="${f(last[1])}" r="17" fill="none" stroke="${C.red}"/>
    <g fill="${C.paper}" style="${MONO};font-size:10px;letter-spacing:.08em;text-transform:uppercase"><text x="24" y="34">${t('Arte final')}</text></g>`;
}

/* ---------- the stage ---------- */
export function initLaunch() {
  const stage = $('#launch');
  if (!stage) return;
  const ship = $('#ship'), shipImg = $('#shipImg'), flame = $('#flame'), glow = $('#shipGlow'), win = $('#shipWin');
  const streaks = $('#streaks'), flash = $('#launchFlash'), countEl = $('#launchCount');
  const hint = $('#launchHint'), status = $('#launchStatus'), result = $('#launchResult');
  const art = $('#launchArt'), artImg = $('#launchArtImg');
  const ings = $$('#ingredients .ing');
  let busy = false, artRequested = false;

  const say = (pt) => { status.textContent = t(pt); };

  // the ship: the PNG when it exists, the drawn one until then
  const shipOk = () => stage.classList.add('has-ship');
  if (shipImg.complete && shipImg.naturalWidth > 0) shipOk();
  else shipImg.addEventListener('load', shipOk, { once: true });

  // the final art is only fetched when the section comes near the screen
  const loadArt = () => {
    if (artRequested) return;
    artRequested = true;
    artImg.addEventListener('error', () => {
      artImg.hidden = true;
      art.insertAdjacentHTML('beforeend', `<svg viewBox="0 0 400 500" xmlns="http://www.w3.org/2000/svg">${placeholderArt()}</svg>`);
    }, { once: true });
    artImg.src = artImg.dataset.src;
  };
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { loadArt(); io.disconnect(); } }, { rootMargin: '600px 0px' });
    io.observe(stage);
  } else loadArt();

  // streaks of light used while climbing
  for (let i = 0; i < 38; i++) {
    const s = document.createElement('i');
    s.style.cssText = `left:${Math.random() * 100}%;height:${80 + Math.random() * 180}px;opacity:${0.25 + Math.random() * 0.6}`;
    streaks.appendChild(s);
  }

  // idle: the ingredients drift, and follow the pointer a little
  const drift = () => ings.forEach((el, i) => {
    gsap.to(el, { y: `+=${10 + i * 2}`, x: `+=${6 + (i % 3) * 3}`, rotate: (i % 2 ? 1 : -1) * 5, duration: 3 + i * 0.45, yoyo: true, repeat: -1, ease: 'sine.inOut' });
  });
  if (!reduce) {
    drift();
    const box = $('#ingredients');
    const qx = gsap.quickTo(box, 'x', { duration: 1.2, ease: 'power3' }), qy = gsap.quickTo(box, 'y', { duration: 1.2, ease: 'power3' });
    stage.addEventListener('mousemove', (e) => {
      const r = stage.getBoundingClientRect();
      qx(((e.clientX - r.left) / r.width - 0.5) * -22); qy(((e.clientY - r.top) / r.height - 0.5) * -22);
    }, { passive: true });
  }

  function showResult() {
    loadArt();
    result.hidden = false;
    stage.dataset.state = 'result';
    say('Arte pronta');
    if (reduce) {
      gsap.fromTo(result, { opacity: 0 }, { opacity: 1, duration: 0.4 });
    } else {
      gsap.fromTo(art, { scale: 0.25, rotate: -10, opacity: 0 }, { scale: 1, rotate: 0, opacity: 1, duration: 1.1, ease: 'expo.out' });
      gsap.fromTo('#launchResult .info > *', { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: 0.8, ease: 'power3.out', stagger: 0.08, delay: 0.35 });
    }
    $('#launchAgain').focus({ preventScroll: true });
    busy = false;
  }

  function board(btn) {
    if (busy) return;
    busy = true;
    const wrap = btn.closest('.ing');
    stage.dataset.state = 'boarding';
    say('Preparando a decolagem');

    if (reduce) {
      gsap.set([hint, '#ingredients', '.shipw', '.pad-ground'], { autoAlpha: 0 });
      showResult();
      return;
    }

    gsap.killTweensOf(wrap);
    gsap.to(hint, { autoAlpha: 0, duration: 0.3 });
    gsap.to(ings.filter((e) => e !== wrap), { opacity: 0, scale: 0.6, duration: 0.5, ease: 'power2.in', stagger: 0.04 });

    const b = btn.getBoundingClientRect(), w = win.getBoundingClientRect();
    const dx = w.left + w.width / 2 - (b.left + b.width / 2), dy = w.top + w.height / 2 - (b.top + b.height / 2);
    const tl = gsap.timeline();
    tl.to(wrap, { x: `+=${dx}`, y: `+=${dy}`, scale: 0.22, rotate: 200, duration: 1.1, ease: 'power3.inOut' })
      .to(wrap, { opacity: 0, duration: 0.18 }, '>-0.2')
      .fromTo(glow, { opacity: 0, scale: 0.4 }, { opacity: 0.95, scale: 1, duration: 0.35, ease: 'power2.out' }, '<')
      .fromTo(ship, { x: 0 }, { x: 2, duration: 0.05, repeat: 5, yoyo: true, ease: 'none' }, '<0.05');
    ['3', '2', '1'].forEach((n) => {
      tl.call(() => { countEl.textContent = n; })
        .fromTo(countEl, { opacity: 0, scale: 1.7 }, { opacity: 1, scale: 1, duration: 0.45, ease: 'power3.out' })
        .to(countEl, { opacity: 0, duration: 0.25 }, '+=0.12');
    });
    tl.call(() => { stage.dataset.state = 'launching'; say('Decolando'); })
      .to(flame, { opacity: 1, duration: 0.2 })
      .fromTo(flame, { scaleY: 0.5, transformOrigin: '50% 0%' }, { scaleY: 1.15, duration: 0.09, repeat: 15, yoyo: true, ease: 'none' }, '<')
      .fromTo(ship, { x: -2 }, { x: 2, duration: 0.04, repeat: 26, yoyo: true, ease: 'none' }, '<')
      .to(streaks, { opacity: 1, duration: 0.5 }, '<0.3')
      .fromTo('#streaks i', { y: () => -300 }, { y: () => stage.clientHeight + 200, duration: () => 0.5 + Math.random() * 0.5, repeat: 3, ease: 'none', stagger: { each: 0.02, from: 'random' } }, '<')
      .to(ship, { y: () => -(stage.clientHeight + 480), x: 0, duration: 1.7, ease: 'power3.in' }, '<0.6')
      .to(flash, { opacity: 1, duration: 0.3, ease: 'power2.in' }, '>-0.4')
      .call(() => {
        gsap.set(['#ingredients', '.shipw', '.pad-ground', countEl], { autoAlpha: 0 });
        gsap.set(streaks, { opacity: 0 });
        showResult();
      })
      .to(flash, { opacity: 0, duration: 1, ease: 'power2.out' });
  }

  function again() {
    if (busy) return;
    busy = true;
    stage.dataset.state = 'idle';
    say('Escolha um ingrediente para embarcar');
    const finish = () => {
      result.hidden = true;
      gsap.set(ings, { x: 0, y: 0, scale: 1, rotate: 0, opacity: 0 });
      gsap.set(['#ingredients', '.shipw', '.pad-ground'], { autoAlpha: 1 });
      gsap.set(flame, { opacity: 0 });
      gsap.set(glow, { opacity: 0 });
      if (reduce) { gsap.set([ings, hint], { opacity: 1, autoAlpha: 1 }); gsap.set(ship, { y: 0 }); busy = false; return; }
      gsap.fromTo(ship, { y: 320, opacity: 0 }, { y: 0, opacity: 1, duration: 1.2, ease: 'power3.out' });
      gsap.to(ings, { opacity: 1, duration: 0.8, stagger: 0.1, delay: 0.4, onComplete: () => { drift(); busy = false; } });
      gsap.to(hint, { autoAlpha: 1, duration: 0.5, delay: 0.8 });
    };
    if (reduce) { finish(); return; }
    gsap.to(result, { opacity: 0, duration: 0.45, onComplete: () => { gsap.set(result, { opacity: 1 }); finish(); } });
  }

  $$('#ingredients button').forEach((b) => b.addEventListener('click', () => board(b)));
  $('#launchAgain').addEventListener('click', again);
}
