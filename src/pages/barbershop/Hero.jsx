import { useEffect, useRef } from 'react';
import { gsap } from '../../lib/gsap.js';
import { goTo } from '../../lib/navigation.js';
import { stageControl } from '../../lib/stage.js';
import SplitText from '../../components/SplitText.jsx';
import { Icon } from '../../components/Art.jsx';

/** Dark wood, a warm pool of lamplight, and the 3D chair (drawn by Stage3D) on the right. */
export default function Hero({ ready, onBook }) {
  const root = useRef(null);

  useEffect(() => {
    if (!ready) return undefined;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const ctx = gsap.context(() => {
      if (reduced) return;
      gsap
        .timeline({ defaults: { ease: 'power3.out' } })
        .fromTo('.hero__bg img', { scale: 1.12 }, { scale: 1, duration: 2.6 }, 0)
        .fromTo('.hero__lamp', { opacity: 0 }, { opacity: 1, duration: 1.8 }, 0.2)
        .fromTo('.hero .hsplit .split__i', { yPercent: 115 }, { yPercent: 0, duration: 1.3, stagger: 0.07, ease: 'power4.out' }, 0.1)
        .fromTo('.hero [data-hero-in]', { y: 26, opacity: 0 }, { y: 0, opacity: 1, duration: 1.1, stagger: 0.1 }, 0.5)
        .fromTo('.hero__tool', { y: 60, opacity: 0, rotate: -14 }, { y: 0, opacity: 1, rotate: -6, duration: 1.6 }, 0.6);
    }, root);
    return () => ctx.revert();
  }, [ready]);

  return (
    <section id="hero" className="hero hero--barber theme-black" ref={root}>
      <div className="hero__bg" aria-hidden="true">
        <img src="/images/barber-interior.jpg" alt="" decoding="async" />
        <span className="hero__lamp" />
        <span className="hero__wood" />
      </div>

      <figure className="hero__tool" aria-hidden="true">
        <img src="/images/barber-scissors.jpg" alt="" decoding="async" />
      </figure>

      <div className="hero__ui wrap">
        <div className="hero__copy">
          <p className="eyebrow" data-hero-in>
            Hartley Barbers · Cape Town
          </p>
          <SplitText as="h1" text="Your Style. *Your Signature.*" className="display display--xl hero__title" reveal={false} />
          <p className="lede" data-hero-in>
            Exceptional grooming for the modern gentleman.
          </p>
          <div className="hero__actions" data-hero-in>
            <button type="button" className="btn btn--solid btn--lg" onClick={onBook} data-magnetic>
              <span>Book Your Appointment</span>
              <Icon name="arrow" size={16} />
            </button>
            <a
              href="#services"
              className="link"
              onClick={(e) => {
                e.preventDefault();
                goTo('services');
              }}
            >
              View services
            </a>
          </div>
        </div>

        <div className="hero__stagehint" data-hero-in>
          <button type="button" className="icon-btn" onClick={() => stageControl.rotate(-Math.PI / 2)} aria-label="Turn the chair left">
            <Icon name="rotateL" />
          </button>
          <p>
            <span className="hint-fine">Move to tilt · drag to turn · click to spin</span>
            <span className="hint-coarse">Tap the chair to spin it</span>
          </p>
          <button type="button" className="icon-btn" onClick={() => stageControl.rotate(Math.PI / 2)} aria-label="Turn the chair right">
            <Icon name="rotateR" />
          </button>
        </div>
      </div>
    </section>
  );
}
