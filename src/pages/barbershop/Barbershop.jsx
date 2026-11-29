import { useCallback, useState } from 'react';
import { useScrollStory } from '../../hooks/useScrollStory.js';
import { useMagnetic } from '../../hooks/useMagnetic.js';
import { goTo } from '../../lib/navigation.js';
import { HOURS } from '../../data/barbershop.js';
import Nav from '../../components/Nav.jsx';
import Footer from '../../components/Footer.jsx';
import Stage3D from '../../components/Stage3D.jsx';
import { ChairArt } from '../../components/Art.jsx';
import Hero from './Hero.jsx';
import Services from './Services.jsx';
import { Barbers, Craft, Experience, Shop, Testimonials } from './Story.jsx';
import Booking from './Booking.jsx';

const loadChair = () => import('../../three/ChairScene.js').then((m) => m.ChairScene);

// Where the chair sits in each chapter (x/y are fractions of half the viewport).
// Services and booking are hidden entirely (see `hidden`) so nothing covers the buttons.
const STORY = {
  desktop: {
    hero: { x: 0.44, y: -0.1, scale: 1.08, yaw: -0.65, opacity: 1 },
    services: { x: 0.44, y: -0.1, scale: 1, yaw: -0.65, opacity: 0 },
    shop: { x: 0.44, y: -0.1, scale: 1, yaw: -0.65, opacity: 0 },
    craft: { x: -0.46, y: -0.08, scale: 1, yaw: 0.75, opacity: 1 },
    barbers: { x: -0.46, y: -0.08, scale: 1, yaw: 0.75 + Math.PI, opacity: 0 },
    experience: { x: 0.46, y: -0.08, scale: 1, yaw: -0.7 + Math.PI * 2, opacity: 1 },
    testimonials: { x: 0.46, y: -0.08, scale: 1, yaw: -0.7 + Math.PI * 2, opacity: 0 },
    booking: { x: 0.46, y: -0.08, scale: 1, yaw: -0.7 + Math.PI * 2, opacity: 0 },
  },
  mobile: {
    hero: { x: 0, y: 0.3, scale: 0.62, yaw: -0.6, opacity: 1 },
    services: { x: 0, y: 0.3, scale: 0.62, yaw: -0.6, opacity: 0 },
    shop: { x: 0, y: 0.3, scale: 0.62, yaw: -0.6, opacity: 0 },
    craft: { x: 0, y: 0, scale: 0.72, yaw: 0.7, opacity: 0.16 },
    barbers: { x: 0, y: 0, scale: 0.72, yaw: 0.7 + Math.PI, opacity: 0 },
    experience: { x: 0, y: 0, scale: 0.72, yaw: -0.7 + Math.PI * 2, opacity: 0.16 },
    testimonials: { x: 0, y: 0, scale: 0.72, yaw: -0.7 + Math.PI * 2, opacity: 0 },
    booking: { x: 0, y: 0, scale: 0.72, yaw: -0.7 + Math.PI * 2, opacity: 0 },
  },
  order: ['services', 'shop', 'craft', 'barbers', 'experience', 'testimonials', 'booking'],
  hidden: ['services', 'booking'],
};

const LINKS = [
  { id: 'services', label: 'Services' },
  { id: 'shop', label: 'The Shop' },
  { id: 'barbers', label: 'Barbers' },
  { id: 'experience', label: 'Experience' },
  { id: 'booking', label: 'Book' },
];

export default function Barbershop({ ready }) {
  useScrollStory(STORY);
  useMagnetic();
  // a choice made outside the booking section ("Book" on a service or a barber) pre-fills the form
  const [preset, setPreset] = useState(null);
  const book = useCallback((choice = {}) => {
    setPreset({ ...choice, n: Date.now() });
    goTo('booking');
  }, []);

  return (
    <div className="site site--barber">
      <Nav
        brand={{ name: 'Hartley', sub: 'Barbers · Est. 2014' }}
        links={LINKS}
        action={
          <button type="button" className="btn btn--solid btn--small nav__cta" onClick={() => book()}>
            Book now
          </button>
        }
      />
      <Stage3D load={loadChair} fallback={<ChairArt />} label="barber chair" />
      <main id="main">
        <Hero ready={ready} onBook={() => book()} />
        <Services onBook={(service) => book({ service })} />
        <Shop />
        <Craft />
        <Barbers onBook={(barber) => book({ barber })} />
        <Experience />
        <Testimonials />
        <Booking preset={preset} />
      </main>
      <Footer
        name="Hartley Barbers"
        tagline="Exceptional grooming for the modern gentleman."
        hours={HOURS}
        address="14 Bree Street, Cape Town"
        phone="021 555 0142"
        neighbour={{ name: 'Hartley Coffee House', address: '16 Bree Street' }}
      />
    </div>
  );
}
