import { useEffect, useState } from 'react';
import { goTo } from '../lib/navigation.js';

/**
 * Site navigation.
 * @param {{ brand: {name:string, sub:string}, links: {id:string,label:string}[], action: React.ReactNode }} props
 */
export default function Nav({ brand, links, action }) {
  const [menu, setMenu] = useState(false);
  const [solid, setSolid] = useState(false);
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    let lastY = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      setSolid(y > 40);
      setHidden(y > lastY && y > 260);
      lastY = y;
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle('menu-open', menu);
    const onKey = (e) => e.key === 'Escape' && setMenu(false);
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      document.documentElement.classList.remove('menu-open');
    };
  }, [menu]);

  const go = (id) => (e) => {
    e.preventDefault();
    setMenu(false);
    goTo(id);
  };

  return (
    <>
      <header className={`nav${solid ? ' is-solid' : ''}${hidden && !menu ? ' is-hidden' : ''}`}>
        <a href="#hero" className="nav__logo" onClick={go('hero')} aria-label={`${brand.name}, back to top`}>
          <b>{brand.name}</b>
          <span>{brand.sub}</span>
        </a>

        <nav className="nav__links" aria-label="Sections">
          {links.map((l) => (
            <a key={l.id} href={`#${l.id}`} onClick={go(l.id)} className="link">
              {l.label}
            </a>
          ))}
        </nav>

        <div className="nav__end">
          {action}
          <button
            type="button"
            className="nav__burger"
            aria-label={menu ? 'Close menu' : 'Open menu'}
            aria-expanded={menu}
            aria-controls="mobile-menu"
            onClick={() => setMenu((m) => !m)}
          >
            <span />
            <span />
          </button>
        </div>
      </header>

      <div className={`menu theme-black${menu ? ' is-open' : ''}`} id="mobile-menu" aria-hidden={!menu}>
        <ul>
          {links.map((l, i) => (
            <li key={l.id} style={{ '--i': i }}>
              <a href={`#${l.id}`} onClick={go(l.id)} tabIndex={menu ? 0 : -1}>
                <small>0{i + 1}</small>
                {l.label}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}
