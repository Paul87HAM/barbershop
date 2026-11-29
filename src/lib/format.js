// South African rand, whole amounts, e.g. "R 4 395".
const number = new Intl.NumberFormat('en-ZA', { maximumFractionDigits: 0 });

export const formatPrice = (n) => `R\u00a0${number.format(n)}`;

/** 45 → "45 min", 70 → "1 h 10 min". */
export const formatDuration = (m) => (m >= 60 ? `${Math.floor(m / 60)} h${m % 60 ? ` ${m % 60} min` : ''}` : `${m} min`);

const dayFmt = new Intl.DateTimeFormat('en-ZA', { weekday: 'long', day: 'numeric', month: 'long' });
/** "Friday, 14 March" style. */
export const formatDay = (d) => dayFmt.format(d);
