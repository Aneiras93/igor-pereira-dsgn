// @ts-nocheck
/*
 * Floating WhatsApp button: steps aside on the way down, returns on the way up,
 * and stays away from the contact section on, where it would cover the form.
 */
import { $ } from './util';

export function initFab() {
  const fab = $('.fab-wa'), contact = $('#contato');
  if (!fab || !contact) return;
  let last = scrollY, down = false, queued = false;
  const update = () => {
    queued = false;
    const y = scrollY;
    if (Math.abs(y - last) > 6) { down = y > last; last = y; }
    const atContact = contact.getBoundingClientRect().top < innerHeight - 80;
    fab.classList.toggle('away', atContact || (down && y > 240));
  };
  const queue = () => { if (!queued) { queued = true; requestAnimationFrame(update); } };
  addEventListener('scroll', queue, { passive: true });
  addEventListener('resize', queue, { passive: true });
  update();
}
