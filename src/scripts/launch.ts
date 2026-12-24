// @ts-nocheck
/*
 * "Da ideia ao projeto": pick an ingredient, board the ship, launch, and a brand-new piece of art
 * is built on arrival. The art is drawn in SVG from a random seed, so every launch is different.
 */
import gsap from 'gsap';
import { $, $$, reduce } from './util';
import { t } from './i18n';

const C = { void: '#0b0b0c', paper: '#f3f1ec', red: '#e5232f', dust: '#8d8b86', clay: '#d9d4c9' };
const FONT = "font-family:'Geist','Helvetica Neue',Arial,sans-serif";
const MONO = "font-family:'Geist Mono',ui-monospace,Menlo,monospace";

const INFO = {
  conceito: { name: 'Conceito', text: 'Toda arte começa com um traço. Esta nasceu de pontos soltos ligados em uma só direção.' },
  cor: { name: 'Cor', text: 'A cor decide o clima antes de qualquer palavra. Aqui, quatro planetas se sobrepõem.' },
  tipo: { name: 'Tipo', text: 'Uma letra, grande o bastante para virar imagem.' },
  grade: { name: 'Grade', text: 'Estrutura primeiro, ousadia depois. A grade segura a composição.' },
  foco: { name: 'Foco', text: 'Olhar de perto muda tudo. Um recorte, um planeta, um ponto de atenção.' },
};

/* ---------- the art ---------- */
function mulberry32(a) {
  return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let x = Math.imul(a ^ (a >>> 15), 1 | a); x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x; return ((x ^ (x >>> 14)) >>> 0) / 4294967296; };
}
const f = (n) => Math.round(n * 10) / 10;
const frame = (stroke, op) => `<rect x="10" y="10" width="380" height="480" fill="none" stroke="${stroke}" stroke-opacity="${op}"/>`;
const caption = (color, label, n) =>
  `<g fill="${color}" style="${MONO};font-size:10px;letter-spacing:.08em;text-transform:uppercase">` +
  `<text x="24" y="34">${t('Arte nova')}</text><text x="376" y="34" text-anchor="end">N° ${String(n).padStart(2, '0')}</text>` +
  `<text x="24" y="476">${t(label)}</text></g>`;

const ART = {
  conceito(r, n) {
    const pts = Array.from({ length: 11 }, () => [40 + r() * 320, 70 + r() * 340]).sort((a, b) => a[0] - b[0]);
    const last = pts[pts.length - 1];
    return `<rect width="400" height="500" fill="${C.void}"/>${frame(C.paper, 0.22)}
      <ellipse cx="200" cy="260" rx="${f(150 + r() * 40)}" ry="${f(60 + r() * 40)}" fill="none" stroke="${C.paper}" stroke-opacity=".14" transform="rotate(${f(-30 + r() * 60)} 200 260)"/>
      <polyline points="${pts.map((p) => f(p[0]) + ',' + f(p[1])).join(' ')}" fill="none" stroke="${C.paper}" stroke-opacity=".75"/>
      ${pts.slice(0, -1).map((p) => `<circle cx="${f(p[0])}" cy="${f(p[1])}" r="${f(2 + r() * 2)}" fill="${C.paper}"/>`).join('')}
      <circle cx="${f(last[0])}" cy="${f(last[1])}" r="7" fill="${C.red}"/><circle cx="${f(last[0])}" cy="${f(last[1])}" r="17" fill="none" stroke="${C.red}"/>
      ${caption(C.paper, 'Conceito', n)}`;
  },
  cor(r, n) {
    const cols = [C.red, C.void, C.dust, C.clay, C.red];
    const circles = Array.from({ length: 4 }, (_, i) => {
      const rad = 70 + r() * 80;
      return `<circle cx="${f(110 + r() * 180)}" cy="${f(130 + r() * 240)}" r="${f(rad)}" fill="${cols[Math.floor(r() * cols.length)]}" style="mix-blend-mode:multiply"/>`;
    }).join('');
    return `<rect width="400" height="500" fill="${C.paper}"/>${circles}
      <ellipse cx="200" cy="250" rx="185" ry="70" fill="none" stroke="${C.void}" stroke-opacity=".5" transform="rotate(${f(-25 + r() * 50)} 200 250)"/>
      <circle cx="${f(60 + r() * 280)}" cy="${f(90 + r() * 320)}" r="5" fill="${C.void}"/>
      ${frame(C.void, 0.25)}${caption(C.void, 'Cor', n)}`;
  },
  tipo(r, n) {
    const letter = 'AGPRSDM'[Math.floor(r() * 7)];
    const rot = f(-6 + r() * 12);
    return `<rect width="400" height="500" fill="${C.red}"/>
      <g transform="rotate(${rot} 200 280)" style="${FONT};font-weight:900;letter-spacing:-.06em" text-anchor="middle">
        <text x="212" y="440" font-size="500" fill="none" stroke="${C.void}" stroke-width="1.5">${letter}</text>
        <text x="200" y="430" font-size="500" fill="${C.paper}">${letter}</text>
      </g>
      ${frame(C.paper, 0.4)}${caption(C.paper, 'Tipo', n)}`;
  },
  grade(r, n) {
    // 4 x 4 cells in the middle; the paper strips above and below keep the captions readable
    let cells = '', redLeft = 2;
    for (let row = 0; row < 4; row++) for (let col = 0; col < 4; col++) {
      const x = col * 100, y = 50 + row * 100, k = r();
      if (k < 0.34) continue;
      let fill = C.void;
      if (redLeft > 0 && r() < 0.24) { fill = C.red; redLeft--; }
      if (k < 0.55) cells += `<rect x="${x}" y="${y}" width="100" height="100" fill="${fill}"/>`;
      else if (k < 0.72) cells += `<circle cx="${x + 50}" cy="${y + 50}" r="42" fill="${fill}"/>`;
      else if (k < 0.88) { const q = Math.floor(r() * 4); const o = [[x, y, 1, 1], [x + 100, y, -1, 1], [x, y + 100, 1, -1], [x + 100, y + 100, -1, -1]][q];
        cells += `<path d="M${o[0]} ${o[1]}h${100 * o[2]}a100 100 0 0 ${o[2] * o[3] > 0 ? 1 : 0} ${-100 * o[2]} ${100 * o[3]}z" fill="${fill}"/>`; }
      else cells += `<path d="M${x} ${y + 100}L${x + 100} ${y}V${y + 100}z" fill="${fill}"/>`;
    }
    if (redLeft === 2) cells += `<rect x="${Math.floor(r() * 4) * 100}" y="${50 + Math.floor(r() * 4) * 100}" width="100" height="100" fill="${C.red}"/>`;
    const lines = [0, 1, 2, 3, 4].map((i) => `<path d="M${i * 100} 50V450"/>`).join('') + [0, 1, 2, 3, 4].map((i) => `<path d="M0 ${50 + i * 100}H400"/>`).join('');
    return `<rect width="400" height="500" fill="${C.paper}"/>${cells}
      <g stroke="${C.void}" stroke-opacity=".22" fill="none">${lines}</g>
      ${caption(C.void, 'Grade', n)}`;
  },
  foco(r, n) {
    const rings = [40, 68, 96, 124, 152, 180].map((rad, i) => `<circle cx="200" cy="250" r="${rad}" fill="none" stroke="${C.paper}" stroke-opacity="${f(0.6 - i * 0.08)}"/>`).join('');
    const spokes = Array.from({ length: 14 }, (_, i) => { const a = (i / 14) * Math.PI * 2 + r() * 0.1;
      return `<path d="M${f(200 + Math.cos(a) * 40)} ${f(250 + Math.sin(a) * 40)}L${f(200 + Math.cos(a) * 180)} ${f(250 + Math.sin(a) * 180)}" stroke="${C.paper}" stroke-opacity=".16"/>`; }).join('');
    const ang = r() * Math.PI * 2, px = f(200 + Math.cos(ang) * 98), py = f(250 + Math.sin(ang) * 98);
    return `<rect width="400" height="500" fill="${C.void}"/>${spokes}${rings}
      <circle cx="${px}" cy="${py}" r="30" fill="${C.paper}"/><circle cx="${f(Number(px) + 11)}" cy="${f(Number(py) - 6)}" r="27" fill="${C.void}"/>
      <circle cx="200" cy="250" r="6" fill="${C.red}"/>
      <path d="M200 40v26M200 434v26M24 250h26M350 250h26" stroke="${C.paper}" stroke-opacity=".5"/>
      ${frame(C.paper, 0.22)}${caption(C.paper, 'Foco', n)}
      <text x="376" y="476" text-anchor="end" fill="${C.paper}" style="${MONO};font-size:10px;letter-spacing:.08em">f/${f(1 + r() * 3)}</text>`;
  },
};

/* ---------- the stage ---------- */
export function initLaunch() {
  const stage = $('#launch');
  if (!stage) return;
  const ship = $('#ship'), flame = $('#flame'), glow = $('#shipGlow'), win = $('#shipWin');
  const streaks = $('#streaks'), flash = $('#launchFlash'), countEl = $('#launchCount');
  const hint = $('#launchHint'), status = $('#launchStatus'), result = $('#launchResult'), art = $('#launchArt');
  const ings = $$('#ingredients .ing');
  let flights = 0, busy = false;

  const say = (pt) => { status.textContent = t(pt); };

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

  function showResult(kind) {
    flights++;
    const seed = (Date.now() ^ (flights * 2654435761)) >>> 0;
    const info = INFO[kind];
    art.innerHTML = `<svg viewBox="0 0 400 500" xmlns="http://www.w3.org/2000/svg">${ART[kind](mulberry32(seed), flights)}</svg>`;
    art.setAttribute('aria-label', t('Arte nova') + ': ' + t(info.name));
    $('#resultTag').textContent = t('Arte nova') + ' · N° ' + String(flights).padStart(2, '0');
    $('#resultName').textContent = t(info.name);
    $('#resultText').textContent = t(info.text);
    result.hidden = false;
    stage.dataset.state = 'result';
    say('Arte pronta');
    if (reduce) { gsap.fromTo(result, { opacity: 0 }, { opacity: 1, duration: 0.4 }); }
    else {
      gsap.fromTo(art, { scale: 0.25, rotate: -10, opacity: 0 }, { scale: 1, rotate: 0, opacity: 1, duration: 1.1, ease: 'expo.out' });
      gsap.fromTo('#launchResult .info > *', { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: 0.8, ease: 'power3.out', stagger: 0.08, delay: 0.35 });
    }
    $('#launchAgain').focus({ preventScroll: true });
    busy = false;
  }

  function board(btn) {
    if (busy) return;
    busy = true;
    const kind = btn.dataset.kind, wrap = btn.closest('.ing');
    stage.dataset.state = 'boarding';
    say('Preparando a decolagem');

    if (reduce) {
      gsap.set([hint, '#ingredients', '.shipw', '.pad-ground'], { autoAlpha: 0 });
      showResult(kind);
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
      .fromTo(glow, { opacity: 0 }, { opacity: 0.95, duration: 0.35, ease: 'power2.out' }, '<')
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
      .to(ship, { y: () => -(stage.clientHeight + 380), x: 0, duration: 1.7, ease: 'power3.in' }, '<0.6')
      .to(flash, { opacity: 1, duration: 0.3, ease: 'power2.in' }, '>-0.4')
      .call(() => {
        gsap.set([ '#ingredients', '.shipw', '.pad-ground', countEl ], { autoAlpha: 0 });
        gsap.set(streaks, { opacity: 0 });
        showResult(kind);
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
      gsap.set(flame, { opacity: 0 }); gsap.set(glow, { opacity: 0 });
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
