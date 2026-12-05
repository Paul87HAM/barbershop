// Mock data for Hartley Barbers. Prices in South African rand.
export const SERVICES = [
  {
    id: 'classic',
    name: 'Classic Haircut',
    desc: 'Consultation, scissor-and-clipper cut, hot-towel neck shave and a styled finish.',
    price: 250,
    minutes: 45,
    tag: 'Signature',
  },
  {
    id: 'skin-fade',
    name: 'Skin Fade',
    desc: 'Taken down to the skin with a foil shaver and blended seamlessly into the length on top.',
    price: 300,
    minutes: 50,
  },
  {
    id: 'low-fade',
    name: 'Low Fade',
    desc: 'A subtle fade that starts just above the ear. Clean and office-ready.',
    price: 280,
    minutes: 45,
  },
  {
    id: 'mid-fade',
    name: 'Mid Fade',
    desc: 'The balanced choice: the fade begins at the temple for a sharper silhouette.',
    price: 280,
    minutes: 45,
  },
  {
    id: 'high-fade',
    name: 'High Fade',
    desc: 'High contrast and bold, starting near the crown and finished with a crisp line-up.',
    price: 290,
    minutes: 45,
  },
  {
    id: 'beard',
    name: 'Beard Trim',
    desc: 'Shape, line and condition, finished with a hot towel and our cedar beard oil.',
    price: 160,
    minutes: 25,
  },
  {
    id: 'cut-beard',
    name: 'Haircut & Beard',
    desc: 'Any cut of your choice paired with a full beard sculpt and hot-towel finish.',
    price: 390,
    minutes: 70,
    tag: 'Most booked',
  },
  {
    id: 'premium',
    name: 'Premium Grooming Package',
    desc: 'Haircut, straight-razor shave or beard sculpt, charcoal facial, scalp massage and a drink from the bar.',
    price: 650,
    minutes: 100,
    tag: 'The full ritual',
  },
];

export const BARBERS = [
  { id: 'thabo', name: 'Thabo Mokoena', role: 'Master Barber', speciality: 'Skin fades & line-ups', years: 14, initials: 'TM' },
  { id: 'daniel', name: 'Daniel Kruger', role: 'Senior Barber', speciality: 'Classic scissor work', years: 11, initials: 'DK' },
  { id: 'sipho', name: 'Sipho Ndlovu', role: 'Shave Specialist', speciality: 'Hot-towel & straight razor', years: 9, initials: 'SN' },
  { id: 'liam', name: 'Liam van Wyk', role: 'Barber', speciality: 'Textured crops & beards', years: 6, initials: 'LV' },
];
export const ANY_BARBER = { id: 'any', name: 'First available', role: 'Any barber', speciality: 'The earliest open chair', initials: '—' };

export const TESTIMONIALS = [
  { quote: 'Best fade I have had in Cape Town. Thabo took his time, and the hot towel at the end is worth the visit on its own.', name: 'Kagiso M.', detail: 'Skin Fade' },
  { quote: 'The premium package is the most relaxed hour and a half of my month. Feels like a members’ club, minus the pretension.', name: 'Richard P.', detail: 'Premium Grooming Package' },
  { quote: 'Booked online in two minutes, walked in on time, walked out looking like I had somewhere important to be.', name: 'Ayanda Z.', detail: 'Haircut & Beard' },
  { quote: 'Sipho’s straight-razor shave is a craft. My beard has never been this even.', name: 'Johan V.', detail: 'Beard Trim' },
];

export const HOURS = [
  ['Mon – Fri', '08:00 – 19:00'],
  ['Saturday', '08:00 – 16:00'],
  ['Sunday', 'Closed'],
];

/** Opening hours per weekday (0 = Sunday). */
const OPEN = { 0: null, 6: [8, 16] };
export const hoursFor = (date) => (date.getDay() in OPEN ? OPEN[date.getDay()] : [8, 19]);

/** Booking option for anything not on the menu. The customer describes it; the price is quoted in the shop. */
export const OTHER_SERVICE = {
  id: 'other',
  name: 'Something else',
  desc: 'Colour, a design, a kids’ cut or anything not listed. Tell us what you’d like and we’ll quote it in the chair.',
  price: null,
  minutes: 45,
};

export const getService = (id) => (id === OTHER_SERVICE.id ? OTHER_SERVICE : SERVICES.find((s) => s.id === id));
export const getBarber = (id) => (id === 'any' ? ANY_BARBER : BARBERS.find((b) => b.id === id));

// Deterministic "already booked" slots so the mock calendar looks lived-in but stays stable.
function hash(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) h = Math.imul(h ^ str.charCodeAt(i), 16777619);
  return h >>> 0;
}

/** 30-minute start times on a date that leave room for the service before closing. */
export function slotsFor(date, barberId, minutes) {
  const hours = hoursFor(date);
  if (!hours) return [];
  const [open, close] = hours;
  const now = new Date();
  const out = [];
  for (let m = open * 60; m + minutes <= close * 60; m += 30) {
    const t = new Date(date);
    t.setHours(0, m, 0, 0);
    const label = `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
    const key = `${date.toDateString()}|${barberId}|${label}`;
    // "first available" sees fewer booked slots because any chair will do
    const busy = hash(key) % 100 < (barberId === 'any' ? 12 : 34);
    out.push({ label, available: !busy && t > now });
  }
  return out;
}
