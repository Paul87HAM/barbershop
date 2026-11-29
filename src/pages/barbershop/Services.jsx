import { SERVICES } from '../../data/barbershop.js';
import { formatDuration, formatPrice } from '../../lib/format.js';
import { SectionHead, Photo } from '../../components/Bits.jsx';
import { Icon } from '../../components/Art.jsx';

/** The service menu: name, description, price, duration and a booking button for each. */
export default function Services({ onBook }) {
  return (
    <section id="services" className="section theme-cream services">
      <div className="wrap">
        <div className="services__top">
          <SectionHead
            eyebrow="Services"
            title="The *menu* of cuts"
            lede="Every appointment starts with a conversation and ends with a hot towel. Prices include a wash, style and a drink from the bar."
          />
          <Photo src="/images/barber-beard.jpg" alt="A barber trimming a client’s beard" ratio="16 / 9" className="services__photo" parallax={6} />
        </div>

        <ul className="cards cards--services">
          {SERVICES.map((s, i) => (
            <li key={s.id} className="card card--service" data-reveal-card>
              <div className="card__top">
                <span className="card__no">{String(i + 1).padStart(2, '0')}</span>
                {s.tag && <span className="card__tag">{s.tag}</span>}
              </div>
              <h3 className="card__title">{s.name}</h3>
              <p className="card__desc">{s.desc}</p>
              <div className="card__meta">
                <span className="card__time">
                  <Icon name="clock" size={15} /> {formatDuration(s.minutes)}
                </span>
                <span className="card__price">{formatPrice(s.price)}</span>
              </div>
              <button type="button" className="btn btn--small btn--block" onClick={() => onBook(s.id)} aria-label={`Book ${s.name}`}>
                <span>Book this service</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
