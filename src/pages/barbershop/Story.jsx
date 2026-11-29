import { useEffect, useState } from 'react';
import { BARBERS, TESTIMONIALS } from '../../data/barbershop.js';
import { SectionHead, Photo } from '../../components/Bits.jsx';
import { Icon } from '../../components/Art.jsx';

export function Shop() {
  return (
    <section id="shop" className="section theme-black shop">
      <div className="wrap split-layout">
        <Photo src="/images/barber-chair.jpg" alt="A vintage leather barber chair on a wooden floor" ratio="4 / 5" className="shop__photo" parallax={8} />
        <div className="split-layout__text">
          <SectionHead eyebrow="The Barbershop" title="A gentleman’s *room* on Bree Street" />
          <p className="body" data-reveal>
            Four chairs, one long walnut counter and a record player that has not been switched off since 2014. Hartley Barbers was built
            around an idea we borrowed from the old Cape Town shops: an hour that is yours, with someone who knows exactly what they are doing.
          </p>
          <p className="body" data-reveal>
            Walk-ins are welcome when a chair is free. Book ahead and your barber will have your last cut noted before you sit down.
          </p>
          <dl className="stats" data-reveal>
            <div>
              <dt>Est.</dt>
              <dd>2014</dd>
            </div>
            <div>
              <dt>Chairs</dt>
              <dd>4</dd>
            </div>
            <div>
              <dt>Cuts a year</dt>
              <dd>9 000+</dd>
            </div>
          </dl>
        </div>
      </div>
    </section>
  );
}

export function Craft() {
  return (
    <section id="craft" className="section theme-dark craft">
      <div className="wrap craft__grid">
        <div className="craft__stage" aria-hidden="true" />
        <div className="craft__text">
          <SectionHead eyebrow="Craftsmanship" title="Sharpened by hand. *Finished by eye.*" />
          <p className="body" data-reveal>
            Our shears are Japanese Damascus steel, honed every month. Razors are stropped before every shave. Clippers are cleaned and oiled
            between every client. It is slow work, and it shows in the line of a fade.
          </p>
          <div className="craft__tools">
            <figure data-reveal>
              <Photo src="/images/barber-scissors.jpg" alt="Damascus steel hair-cutting shears on a dark background" ratio="1 / 1" parallax={6} />
              <figcaption>Damascus steel shears</figcaption>
            </figure>
            <figure data-reveal>
              <Photo src="/images/barber-razor.jpg" alt="A straight razor with a shaving brush and bowl" ratio="1 / 1" parallax={6} />
              <figcaption>Straight razor &amp; badger brush</figcaption>
            </figure>
          </div>
        </div>
      </div>
    </section>
  );
}

export function Barbers({ onBook }) {
  return (
    <section id="barbers" className="section theme-cream barbers">
      <div className="wrap">
        <SectionHead eyebrow="The Barbers" title="Four chairs. *Four craftsmen.*" center />
        <ul className="cards cards--barbers">
          {BARBERS.map((b) => (
            <li key={b.id} className="card card--barber" data-reveal-card>
              <div className="monogram" aria-hidden="true">
                <span>{b.initials}</span>
              </div>
              <p className="card__tag">{b.role}</p>
              <h3 className="card__title">{b.name}</h3>
              <p className="card__desc">{b.speciality}</p>
              <p className="card__years">{b.years} years behind the chair</p>
              <button type="button" className="btn btn--small" onClick={() => onBook(b.id)}>
                <span>Book with {b.name.split(' ')[0]}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

const STEPS = [
  { title: 'The consultation', text: 'Face shape, hair growth, your week ahead. We decide the cut together before a blade comes out.', img: '/images/barber-cut.jpg', alt: 'A barber cutting a client’s hair' },
  { title: 'The hot towel', text: 'A eucalyptus-steamed towel opens the pores and softens the beard for a closer, kinder shave.', img: '/images/barber-shave.jpg', alt: 'A shaving brush, bowl of lather and razor on dark wood' },
  { title: 'The cut & the line', text: 'Scissors over comb, clippers where they belong, and a straight-razor line-up for a crisp edge.', img: '/images/barber-beard.jpg', alt: 'A barber trimming a client’s beard' },
  { title: 'The finish', text: 'Styled with our matte clay or a classic pomade, then a cold rinse, a mirror check and a drink.', img: '/images/barber-pomade.jpg', alt: 'A tin of pomade' },
];

export function Experience() {
  return (
    <section id="experience" className="section theme-black experience">
      <div className="wrap experience__grid">
        <div>
          <SectionHead eyebrow="The Grooming Experience" title="An hour that is *entirely yours.*" />
          <ol className="steps">
            {STEPS.map((s, i) => (
              <li key={s.title} className="step" data-reveal>
                <Photo src={s.img} alt={s.alt} ratio="1 / 1" className="step__img" parallax={0} />
                <div>
                  <span className="step__no">0{i + 1}</span>
                  <h3>{s.title}</h3>
                  <p>{s.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
        <div className="experience__stage" aria-hidden="true" />
      </div>
    </section>
  );
}

export function Testimonials() {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const n = TESTIMONIALS.length;

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (paused || reduced) return undefined;
    const t = setInterval(() => setI((x) => (x + 1) % n), 7000);
    return () => clearInterval(t);
  }, [paused, n]);

  const t = TESTIMONIALS[i];
  return (
    <section
      id="testimonials"
      className="section theme-dark testimonials"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <div className="wrap testimonials__inner">
        <p className="eyebrow eyebrow--center">Testimonials</p>
        <div className="stars" aria-label="Rated 5 out of 5">
          {Array.from({ length: 5 }, (_, k) => (
            <Icon key={k} name="star" size={16} />
          ))}
        </div>
        <figure className="quote" aria-live="polite">
          <blockquote key={i} className="quote__text">
            “{t.quote}”
          </blockquote>
          <figcaption>
            <b>{t.name}</b> · {t.detail}
          </figcaption>
        </figure>
        <div className="quote__nav">
          <button type="button" className="icon-btn" onClick={() => setI((x) => (x - 1 + n) % n)} aria-label="Previous testimonial">
            <Icon name="back" />
          </button>
          <div className="dots" role="tablist" aria-label="Choose a testimonial">
            {TESTIMONIALS.map((q, k) => (
              <button key={q.name} type="button" role="tab" aria-selected={k === i} aria-label={`Testimonial ${k + 1}`} className="dot" onClick={() => setI(k)} />
            ))}
          </div>
          <button type="button" className="icon-btn" onClick={() => setI((x) => (x + 1) % n)} aria-label="Next testimonial">
            <Icon name="arrow" />
          </button>
        </div>
      </div>
    </section>
  );
}
