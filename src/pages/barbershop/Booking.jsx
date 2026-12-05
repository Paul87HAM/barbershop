import { useEffect, useMemo, useRef, useState } from 'react';
import { ANY_BARBER, BARBERS, OTHER_SERVICE, SERVICES, getBarber, getService, hoursFor, slotsFor } from '../../data/barbershop.js';
import { formatDay, formatDuration, formatPrice } from '../../lib/format.js';
import { SectionHead } from '../../components/Bits.jsx';
import { Icon } from '../../components/Art.jsx';

const STEPS = ['Service', 'Barber', 'Date', 'Time', 'Your details'];
const EMPTY = { name: '', phone: '', email: '', notes: '', reminder: true };
const OTHER_MIN = 3; // characters needed to describe a "Something else" request

/** Price line for a service: "Something else" is quoted in the shop. */
const priceOf = (s) => (s.price == null ? 'Quoted in store' : formatPrice(s.price));

function nextDays(n) {
  const out = [];
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  for (let i = 0; i < n; i++) {
    out.push(new Date(d));
    d.setDate(d.getDate() + 1);
  }
  return out;
}

function validate(f) {
  const e = {};
  if (f.name.trim().length < 2) e.name = 'Please enter your name.';
  const digits = f.phone.replace(/[\s()-]/g, '');
  if (!/^(\+27|0)\d{9}$/.test(digits)) e.phone = 'Use a South African number, e.g. 082 555 0123.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(f.email.trim())) e.email = 'Please enter a valid email address.';
  return e;
}

/** Booking flow: service → barber → date → time → details → confirmation. All mock data. */
export default function Booking({ preset }) {
  const [step, setStep] = useState(0);
  const [serviceId, setServiceId] = useState(null);
  const [otherText, setOtherText] = useState('');
  const [barberId, setBarberId] = useState(null);
  const [dayKey, setDayKey] = useState(null);
  const [time, setTime] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState(null);
  const heading = useRef(null);
  const panel = useRef(null);
  const moved = useRef(false);

  const days = useMemo(() => nextDays(14), []);
  const service = serviceId && getService(serviceId);
  const barber = barberId && getBarber(barberId);
  const day = dayKey ? days.find((d) => d.toDateString() === dayKey) : null;
  const slots = useMemo(() => (day && service && barberId ? slotsFor(day, barberId, service.minutes) : []), [day, service, barberId]);

  const go = (s) => {
    moved.current = true;
    setStep(s);
  };

  // choices made elsewhere on the page ("Book this service", "Book with Thabo")
  useEffect(() => {
    if (!preset) return;
    setDone(null);
    let s = serviceId;
    let b = barberId;
    if (preset.service) {
      s = preset.service;
      setServiceId(s);
      setTime(null);
    }
    if (preset.barber) {
      b = preset.barber;
      setBarberId(b);
      setTime(null);
    }
    go(!s ? 0 : !b ? 1 : 2);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [preset]);

  // move focus to the new step's heading so keyboard and screen-reader users follow along
  useEffect(() => {
    if (!moved.current) return;
    heading.current?.focus({ preventScroll: true });
    const r = panel.current?.getBoundingClientRect();
    if (r && (r.top < 0 || r.top > window.innerHeight * 0.6)) {
      window.scrollTo({ top: window.scrollY + r.top - 90, behavior: 'smooth' });
    }
  }, [step, done]);

  const isOther = serviceId === OTHER_SERVICE.id;
  const otherOk = !isOther || otherText.trim().length >= OTHER_MIN;
  const serviceLabel = (s) => (s.id === OTHER_SERVICE.id && otherText.trim() ? `Other: ${otherText.trim()}` : s.name);
  const canNext = [!!service && otherOk, !!barber, !!day, !!time][step];

  const submit = (e) => {
    e.preventDefault();
    const errs = validate(form);
    setErrors(errs);
    if (Object.keys(errs).length) {
      document.getElementById(`bk-${Object.keys(errs)[0]}`)?.focus();
      return;
    }
    setSending(true);
    // simulated round-trip to a booking API
    setTimeout(() => {
      const assigned = barberId === 'any' ? BARBERS[(day.getDate() + time.length + service.minutes) % BARBERS.length] : barber;
      setDone({
        ref: `HB-${Math.random().toString(36).slice(2, 7).toUpperCase()}`,
        service,
        serviceName: serviceLabel(service),
        barber: assigned,
        day,
        time,
        name: form.name.trim().split(' ')[0],
        reminder: form.reminder,
        phone: form.phone,
        email: form.email.trim(),
      });
      setSending(false);
      moved.current = true;
    }, 900);
  };

  const reset = () => {
    setServiceId(null);
    setOtherText('');
    setBarberId(null);
    setDayKey(null);
    setTime(null);
    setForm(EMPTY);
    setErrors({});
    setDone(null);
    go(0);
  };

  const field = (k) => ({
    id: `bk-${k}`,
    value: form[k],
    onChange: (e) => {
      setForm((f) => ({ ...f, [k]: e.target.value }));
      if (errors[k]) setErrors((x) => ({ ...x, [k]: undefined }));
    },
    'aria-invalid': !!errors[k],
    'aria-describedby': errors[k] ? `bk-${k}-err` : undefined,
  });

  return (
    <section id="booking" className="section theme-cream booking">
      <div className="wrap">
        <SectionHead eyebrow="Book Your Appointment" title="Reserve *your chair*" lede="Five short steps. No account, no deposit: pay at the shop." />

        <div className="booking__grid" ref={panel}>
          <div className="booking__panel">
            {done ? (
              <div className="confirm">
                <span className="confirm__icon">
                  <Icon name="check" size={28} />
                </span>
                <h3 className="display display--sm" tabIndex={-1} ref={heading}>
                  You’re booked, {done.name}.
                </h3>
                <p className="body">
                  {done.barber.name} will see you on <b>{formatDay(done.day)}</b> at <b>{done.time}</b>. A confirmation has been sent to{' '}
                  {done.email}
                  {done.reminder ? `, and we’ll text ${done.phone} the day before.` : '.'}
                </p>
                <dl className="summary summary--confirm">
                  <div>
                    <dt>Reference</dt>
                    <dd>{done.ref}</dd>
                  </div>
                  <div>
                    <dt>Service</dt>
                    <dd>
                      {done.serviceName} · {formatDuration(done.service.minutes)}
                    </dd>
                  </div>
                  <div>
                    <dt>Pay at the shop</dt>
                    <dd>{priceOf(done.service)}</dd>
                  </div>
                  <div>
                    <dt>Where</dt>
                    <dd>14 Bree Street, Cape Town</dd>
                  </div>
                </dl>
                <div className="confirm__actions">
                  <button type="button" className="btn btn--solid" onClick={reset}>
                    <span>Make another booking</span>
                  </button>
                </div>
              </div>
            ) : (
              <>
                <ol className="progress" aria-label="Booking steps">
                  {STEPS.map((label, i) => (
                    <li key={label} className={i === step ? 'is-current' : i < step ? 'is-done' : ''} aria-current={i === step ? 'step' : undefined}>
                      <button type="button" onClick={() => go(i)} disabled={i > step}>
                        <span>{i < step ? <Icon name="check" size={12} /> : i + 1}</span>
                        <em>{label}</em>
                      </button>
                    </li>
                  ))}
                </ol>

                <h3 className="booking__h" tabIndex={-1} ref={heading}>
                  <small>
                    Step {step + 1} of {STEPS.length}
                  </small>
                  {['Choose a service', 'Choose your barber', 'Pick a day', 'Pick a time', 'Your details'][step]}
                </h3>

                {step === 0 && (
                  <>
                  <div className="choices" role="radiogroup" aria-label="Service">
                    {[...SERVICES, OTHER_SERVICE].map((s) => (
                      <button
                        key={s.id}
                        type="button"
                        role="radio"
                        aria-checked={serviceId === s.id}
                        className="choice"
                        onClick={() => {
                          setServiceId(s.id);
                          setTime(null);
                        }}
                      >
                        <span className="choice__name">{s.name}</span>
                        <span className="choice__meta">
                          {s.price == null ? `Other · ${priceOf(s)}` : `${formatDuration(s.minutes)} · ${priceOf(s)}`}
                        </span>
                      </button>
                    ))}
                  </div>
                  {isOther && (
                    <div className="field field--wide other-field">
                      <label htmlFor="bk-other">What would you like?</label>
                      <textarea
                        id="bk-other"
                        rows={2}
                        maxLength={140}
                        autoFocus
                        placeholder="e.g. a kids’ cut, grey blending, a hair design"
                        value={otherText}
                        onChange={(e) => setOtherText(e.target.value)}
                        aria-describedby="bk-other-hint"
                      />
                      <p className="field__hint" id="bk-other-hint">
                        {otherOk ? 'We’ll confirm the price and time in the chair.' : 'Describe it in a few words to continue.'}
                      </p>
                    </div>
                  )}
                  </>
                )}

                {step === 1 && (
                  <div className="choices choices--barbers" role="radiogroup" aria-label="Barber">
                    {[ANY_BARBER, ...BARBERS].map((b) => (
                      <button
                        key={b.id}
                        type="button"
                        role="radio"
                        aria-checked={barberId === b.id}
                        className="choice choice--barber"
                        onClick={() => {
                          setBarberId(b.id);
                          setTime(null);
                        }}
                      >
                        <span className="monogram monogram--sm" aria-hidden="true">
                          <span>{b.initials}</span>
                        </span>
                        <span>
                          <span className="choice__name">{b.name}</span>
                          <span className="choice__meta">
                            {b.role} · {b.speciality}
                          </span>
                        </span>
                      </button>
                    ))}
                  </div>
                )}

                {step === 2 && (
                  <div className="days" role="radiogroup" aria-label="Day">
                    {days.map((d) => {
                      const closed = !hoursFor(d);
                      const key = d.toDateString();
                      return (
                        <button
                          key={key}
                          type="button"
                          role="radio"
                          aria-checked={dayKey === key}
                          className="day pill"
                          disabled={closed}
                          aria-label={`${formatDay(d)}${closed ? ', closed' : ''}`}
                          onClick={() => {
                            setDayKey(key);
                            setTime(null);
                          }}
                        >
                          <small>{d.toLocaleDateString('en-ZA', { weekday: 'short' })}</small>
                          <b>{d.getDate()}</b>
                          <small>{closed ? 'Closed' : d.toLocaleDateString('en-ZA', { month: 'short' })}</small>
                        </button>
                      );
                    })}
                  </div>
                )}

                {step === 3 && (
                  <>
                    <p className="booking__note">
                      {formatDay(day)} · {barber.name} · {formatDuration(service.minutes)}
                    </p>
                    {slots.some((s) => s.available) ? (
                      <div className="times" role="radiogroup" aria-label="Time">
                        {slots.map((s) => (
                          <button
                            key={s.label}
                            type="button"
                            role="radio"
                            aria-checked={time === s.label}
                            className="pill"
                            disabled={!s.available}
                            aria-label={`${s.label}${s.available ? '' : ', taken'}`}
                            onClick={() => setTime(s.label)}
                          >
                            {s.label}
                          </button>
                        ))}
                      </div>
                    ) : (
                      <p className="booking__empty">
                        No open times left on this day.{' '}
                        <button type="button" className="link" onClick={() => go(2)}>
                          Pick another day
                        </button>
                      </p>
                    )}
                  </>
                )}

                {step === 4 && (
                  <form className="details" onSubmit={submit} noValidate>
                    <div className={`field${errors.name ? ' is-invalid' : ''}`}>
                      <label htmlFor="bk-name">Full name</label>
                      <input type="text" autoComplete="name" {...field('name')} />
                      {errors.name && (
                        <p className="field__error" id="bk-name-err">
                          {errors.name}
                        </p>
                      )}
                    </div>
                    <div className={`field${errors.phone ? ' is-invalid' : ''}`}>
                      <label htmlFor="bk-phone">Mobile number</label>
                      <input type="tel" autoComplete="tel" inputMode="tel" placeholder="082 555 0123" {...field('phone')} />
                      {errors.phone && (
                        <p className="field__error" id="bk-phone-err">
                          {errors.phone}
                        </p>
                      )}
                    </div>
                    <div className={`field field--wide${errors.email ? ' is-invalid' : ''}`}>
                      <label htmlFor="bk-email">Email</label>
                      <input type="email" autoComplete="email" {...field('email')} />
                      {errors.email && (
                        <p className="field__error" id="bk-email-err">
                          {errors.email}
                        </p>
                      )}
                    </div>
                    <div className="field field--wide">
                      <label htmlFor="bk-notes">Anything we should know? (optional)</label>
                      <textarea rows={3} placeholder="e.g. growing it out on top, sensitive skin" {...field('notes')} />
                    </div>
                    <label className="check field--wide">
                      <input type="checkbox" checked={form.reminder} onChange={(e) => setForm((f) => ({ ...f, reminder: e.target.checked }))} />
                      <span>Text me a reminder the day before</span>
                    </label>
                    <div className="booking__nav field--wide">
                      <button type="button" className="btn" onClick={() => go(3)}>
                        <Icon name="back" size={16} />
                        <span>Back</span>
                      </button>
                      <button type="submit" className="btn btn--solid" disabled={sending}>
                        <span>{sending ? 'Confirming…' : 'Confirm booking'}</span>
                      </button>
                    </div>
                  </form>
                )}

                {step < 4 && (
                  <div className="booking__nav">
                    <button type="button" className="btn" onClick={() => go(step - 1)} disabled={step === 0}>
                      <Icon name="back" size={16} />
                      <span>Back</span>
                    </button>
                    <button type="button" className="btn btn--solid" onClick={() => go(step + 1)} disabled={!canNext}>
                      <span>Continue</span>
                      <Icon name="arrow" size={16} />
                    </button>
                  </div>
                )}
              </>
            )}
          </div>

          <aside className="booking__summary" aria-label="Your appointment">
            <h3>Your appointment</h3>
            <dl className="summary">
              <div>
                <dt>Service</dt>
                <dd>{service ? serviceLabel(service) : '—'}</dd>
              </div>
              <div>
                <dt>Duration</dt>
                <dd>{service ? formatDuration(service.minutes) : '—'}</dd>
              </div>
              <div>
                <dt>Barber</dt>
                <dd>{barber ? barber.name : '—'}</dd>
              </div>
              <div>
                <dt>Date</dt>
                <dd>{day ? formatDay(day) : '—'}</dd>
              </div>
              <div>
                <dt>Time</dt>
                <dd>{time || '—'}</dd>
              </div>
            </dl>
            <div className="summary__total">
              <span>Total, paid in store</span>
              <b className={service?.price == null && service ? 'is-quote' : undefined}>{service ? priceOf(service) : formatPrice(0)}</b>
            </div>
            <p className="summary__fine">Free cancellation up to 4 hours before. 14 Bree Street, Cape Town.</p>
          </aside>
        </div>
      </div>
    </section>
  );
}
