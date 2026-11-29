import { gsap } from './gsap.js';

// The Curtain component registers its element here.
export const curtain = { el: null, label: null, busy: false };

const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function wipe(label, midway) {
  if (reduced() || !curtain.el || curtain.busy) {
    midway();
    return;
  }
  curtain.busy = true;
  if (curtain.label) curtain.label.textContent = label;
  const el = curtain.el;
  gsap
    .timeline({ onComplete: () => (curtain.busy = false) })
    .set(el, { yPercent: 100, visibility: 'visible' })
    .to(el, { yPercent: 0, duration: 0.6, ease: 'power3.inOut' })
    .add(midway)
    .to(el, { yPercent: -100, duration: 0.75, ease: 'power3.inOut' }, '+=0.2')
    .set(el, { visibility: 'hidden' });
}

const scrollToId = (id, smooth) => {
  const target = document.getElementById(id);
  if (!target) return;
  window.scrollTo({ top: target.getBoundingClientRect().top + window.scrollY, behavior: smooth ? 'smooth' : 'auto' });
};

/** Moves to a section: a smooth scroll for short hops, a curtain wipe for long ones. */
export function goTo(id) {
  const target = document.getElementById(id);
  if (!target) return;
  const far = Math.abs(target.getBoundingClientRect().top) > window.innerHeight * 2.5;
  if (!far || reduced()) scrollToId(id, !reduced());
  else wipe(document.title.split(' · ')[0], () => scrollToId(id, false));
}
