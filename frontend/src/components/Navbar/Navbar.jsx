import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import './Navbar.css';

const LINKS = [
  { to: '/', label: 'Home', end: true },
  { to: '/papers', label: 'Past Papers' },
  { to: '/books', label: 'Books' },
  { to: '/notes', label: 'Notes' },
  { to: '/quiz', label: 'Quiz' },
  { to: '/developer', label: 'Developer' },
];

const useBrowserLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  const linksRef = useRef(null);
  const menuRef = useRef(null);

  useEffect(() => { setOpen(false); }, [pathname]);

  useBrowserLayoutEffect(() => {
    const links = linksRef.current;
    const updateIndicator = () => {
      const active = links?.querySelector('.is-active');
      if (!active) {
        if (links) delete links.dataset.measured;
        return;
      }
      if (!links.offsetWidth) return;
      links.style.setProperty('--active-x', `${active.offsetLeft}px`);
      links.style.setProperty('--active-width', `${active.offsetWidth}px`);
      links.dataset.measured = 'true';
    };
    updateIndicator();
    const observer = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(updateIndicator) : null;
    if (links) observer?.observe(links);
    document.fonts?.ready.then(updateIndicator);
    return () => observer?.disconnect();
  }, [pathname]);

  useEffect(() => {
    if (!open) return undefined;
    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        setOpen(false);
        menuRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open]);

  const linkClass = ({ isActive }) => `nav__link${isActive ? ' is-active' : ''}`;

  return (
    <header className="nav-wrap">
      <div className="nav glass">
        <Link to="/" className="nav__brand">
          <span className="nav__brand-dot" />
          PastPaper
        </Link>

        <nav ref={linksRef} className="nav__links" aria-label="Main">
          {LINKS.map((l) => (
            <NavLink key={l.to} to={l.to} end={l.end} className={linkClass}>{l.label}</NavLink>
          ))}
        </nav>

        <button
          ref={menuRef}
          type="button"
          className={`nav__menu${open ? ' is-open' : ''}`}
          aria-label={open ? 'Close menu' : 'Open menu'}
          aria-expanded={open}
          onClick={() => setOpen((o) => !o)}
        >
          <span /><span />
        </button>
      </div>

      {open && (
        <div className="nav__sheet glass">
          {LINKS.map((l) => (
            <NavLink key={l.to} to={l.to} end={l.end} className={linkClass}>{l.label}</NavLink>
          ))}
        </div>
      )}
    </header>
  );
}
