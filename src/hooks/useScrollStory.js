import { useLayoutEffect } from 'react';
import { gsap, ScrollTrigger } from '../lib/gsap.js';
import { pose, resetPose } from '../lib/stage.js';

/**
 * Builds a page's scroll-driven animations. Shared by both sites so they move the same way.
 *
 * @param {object} story
 * @param {Record<string, object>} story.desktop  pose per section id (x, y, scale, yaw, opacity), plus `hero`
 * @param {Record<string, object>} story.mobile   the same for small screens
 * @param {string[]} story.order                  section ids, top to bottom, after the hero
 * @param {string[]} story.hidden                 sections where the 3D object must not appear at all
 * @param {(ctx: {desktop:boolean, reduce:boolean}) => void} [story.before]  page-specific triggers
 *   that change the layout (pins). They run first so later triggers measure the pinned layout.
 * @param {(ctx: {desktop:boolean, reduce:boolean}) => void} [story.after]   other page-specific effects
 */
export function useScrollStory(story) {
  useLayoutEffect(() => {
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
    resetPose();
    const mm = gsap.matchMedia();

    // gsap.matchMedia only runs the setup when at least one condition matches, so `all` keeps it
    // running on phones with normal motion (where neither `desktop` nor `reduce` is true).
    mm.add({ all: '(min-width: 0px)', desktop: '(min-width: 821px)', reduce: '(prefers-reduced-motion: reduce)' }, (ctx) => {
      const { desktop, reduce } = ctx.conditions;
      const P = desktop ? story.desktop : story.mobile;
      document.documentElement.dataset.motion = reduce ? 'reduced' : 'full';

      story.before?.({ desktop, reduce });

      // ---- the 3D object travels between chapters
      Object.assign(pose, P.hero);
      let prev = 'hero';
      story.order.forEach((id) => {
        const el = document.getElementById(id);
        if (!el || !P[id]) return;
        gsap.fromTo(
          pose,
          { ...P[prev] },
          {
            ...P[id],
            ease: 'none',
            immediateRender: false,
            scrollTrigger: { trigger: el, start: 'top 92%', end: 'top 28%', scrub: reduce ? true : 0.9 },
          }
        );
        prev = id;
      });

      // ---- no 3D object (and no interaction with it) while ANY part of a booking/ordering
      // section is on screen. Uses the browser's own visibility check, so it can't drift.
      pose.hide = 0;
      const visible = new Set();
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((e) => (e.isIntersecting ? visible.add(e.target.id) : visible.delete(e.target.id)));
          gsap.killTweensOf(pose, 'hide');
          if (visible.size) gsap.set(pose, { hide: 1 });
          else gsap.to(pose, { hide: 0, duration: reduce ? 0.01 : 0.6, ease: 'power2.out' });
        },
        // shrink the viewport by 1px: a section merely touching the screen edge is not "on screen"
        { rootMargin: '-1px 0px -1px 0px' }
      );
      story.hidden.forEach((id) => {
        const el = document.getElementById(id);
        if (el) observer.observe(el);
      });
      const cleanup = () => observer.disconnect();

      if (!reduce) {
        // ---- reveals
        gsap.utils.toArray('[data-reveal]').forEach((el) => {
          gsap.fromTo(el, { y: 40, opacity: 0 }, { y: 0, opacity: 1, duration: 1.2, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 90%', once: true } });
        });
        gsap.utils.toArray('.split').forEach((el) => {
          gsap.fromTo(
            el.querySelectorAll('.split__i'),
            { yPercent: 115 },
            { yPercent: 0, duration: 1.2, ease: 'power4.out', stagger: 0.06, scrollTrigger: { trigger: el, start: 'top 88%', once: true } }
          );
        });
        // cards rise in a soft cascade
        gsap.set('[data-reveal-card]', { opacity: 0, y: 50 });
        ScrollTrigger.batch('[data-reveal-card]', {
          start: 'top 94%',
          once: true,
          onEnter: (els) => gsap.to(els, { y: 0, opacity: 1, duration: 1, stagger: 0.07, ease: 'power3.out' }),
        });
        // photos slide inside their frames
        gsap.utils.toArray('[data-parallax]').forEach((el) => {
          gsap.fromTo(
            el,
            { yPercent: -Number(el.dataset.parallax) },
            {
              yPercent: Number(el.dataset.parallax),
              ease: 'none',
              scrollTrigger: { trigger: el.parentElement, start: 'top bottom', end: 'bottom top', scrub: true },
            }
          );
        });
      }

      story.after?.({ desktop, reduce });

      ScrollTrigger.sort();
      ScrollTrigger.refresh();
      return cleanup;
    });

    const onFonts = () => ScrollTrigger.refresh();
    document.fonts?.ready.then(onFonts);
    return () => {
      mm.revert();
      resetPose();
    };
    // the story object is a module-level constant per page
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}
