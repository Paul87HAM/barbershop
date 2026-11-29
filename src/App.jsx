import { useState } from 'react';
import Loader from './components/Loader.jsx';
import Curtain from './components/Curtain.jsx';
import Barbershop from './pages/barbershop/Barbershop.jsx';

export default function App() {
  const [ready, setReady] = useState(false);
  return (
    <>
      <a className="skip" href="#main">
        Skip to content
      </a>
      <Loader subtitle="Barbers · Est. 2014" onDone={() => setReady(true)} />
      <Curtain />
      <Barbershop ready={ready} />
      <div className="grain" aria-hidden="true" />
    </>
  );
}
