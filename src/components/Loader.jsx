import { useEffect, useRef } from 'react';
import { gsap } from '../lib/gsap.js';
import { intro, pose, stageReady } from '../lib/stage.js';

/** Opening sequence, once per visit: brand mark, a caramel progress line, then the curtain lifts. */
export default function Loader({ subtitle, onDone }) {
  const root = useRef(null);
  const bar = useRef(null);

  useEffect(() => {
    document.documentElement.classList.add('is-loading');
    window.scrollTo(0, 0);
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const minTime = reduced ? 300 : 1700;

    const progress = { v: 0 };
    const grow = gsap.to(progress, {
      v: 0.85,
      duration: minTime / 1000,
      ease: 'power2.out',
      onUpdate: () => bar.current && (bar.current.style.transform = `scaleX(${progress.v})`),
    });

    let dead = false;
    const stage = Promise.race([stageReady(), new Promise((r) => setTimeout(r, 6000))]);
    Promise.all([stage, document.fonts?.ready ?? Promise.resolve(), new Promise((r) => setTimeout(r, minTime))]).then(() => {
      if (dead) return;
      grow.kill();
      gsap
        .timeline()
        .to(bar.current, { scaleX: 1, duration: 0.4, ease: 'power2.out' })
        .to(root.current.querySelectorAll('.loader__brand > *'), { yPercent: -110, opacity: 0, duration: 0.7, stagger: 0.06, ease: 'power3.in' }, '+=0.15')
        .to(root.current, { yPercent: -100, duration: reduced ? 0.01 : 1.1, ease: 'power4.inOut' }, '-=0.25')
        .add(() => {
          document.documentElement.classList.remove('is-loading');
          intro.done = true;
          gsap.to(pose, { intro: 1, duration: reduced ? 0.01 : 2, ease: 'power3.out' });
          onDone();
        }, '-=0.6')
        .set(root.current, { display: 'none' });
    });

    return () => {
      dead = true;
      grow.kill();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="loader" ref={root} role="status" aria-label="Loading Hartley & Co.">
      <div className="loader__brand">
        <span className="loader__mark">
          Hartley <i>&amp;</i> Co.
        </span>
        <span className="loader__sub">{subtitle}</span>
      </div>
      <div className="loader__line">
        <div className="loader__bar" ref={bar} />
      </div>
    </div>
  );
}
