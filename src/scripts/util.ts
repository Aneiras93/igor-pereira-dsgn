// @ts-nocheck
export const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const $ = (s) => document.querySelector(s);
export const $$ = (s) => [...document.querySelectorAll(s)];
export const store = {
  get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} },
};

// Scroll hooks: motion.ts registers Lenis here so every part of the site scrolls the same way.
let scroller = null;
export const setScroller = (fn) => { scroller = fn; };
export function scrollToY(y, immediate = false) {
  if (scroller) scroller(y, immediate);
  else scrollTo({ top: y, behavior: immediate || reduce ? 'auto' : 'smooth' });
}
export function hdrH() { return $('.bar').getBoundingClientRect().height; }
export function revealSection(id) {
  const top = $('#' + id).getBoundingClientRect().top + scrollY;
  scrollToY(top - hdrH());
}
