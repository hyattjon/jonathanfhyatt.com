import { useEffect, useRef, useState } from 'react';

const BASE = import.meta.env.BASE_URL;

// Sections of the one-pager, plus the Projects dropdown, in nav order.
const SECTION_LINKS = [
  { id: 'home', label: 'Home' },
  { id: 'cv', label: 'CV' },
  { id: 'projects', label: 'Projects', dropdown: true },
  { id: 'github', label: 'GitHub' },
];

// Separate pages (their own HTML entry), listed under the Projects dropdown.
const PROJECT_LINKS = [
  { href: `${BASE}circular-flow/`, label: 'Circular Flow' },
  { href: `${BASE}writing-sample/`, label: 'Writing Sample' },
];

function ProjectsDropdown({ label, onNavigate }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  // Close on a click outside or on Escape.
  useEffect(() => {
    if (!open) return undefined;
    const onPointer = (event) => { if (!ref.current?.contains(event.target)) setOpen(false); };
    const onKey = (event) => { if (event.key === 'Escape') setOpen(false); };
    document.addEventListener('pointerdown', onPointer);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onPointer);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <li className={`nav__dropdown${open ? ' nav__dropdown--open' : ''}`} ref={ref}>
      <button
        type="button"
        className="nav__dropdown-btn"
        aria-expanded={open}
        aria-haspopup="true"
        onClick={() => setOpen(o => !o)}
      >
        {label}
        <span className="nav__dropdown-caret" aria-hidden="true">▾</span>
      </button>
      <ul className="nav__dropdown-menu">
        {PROJECT_LINKS.map(({ href, label: linkLabel }) => (
          <li key={href}>
            <a href={href} onClick={() => { setOpen(false); onNavigate(); }}>{linkLabel}</a>
          </li>
        ))}
      </ul>
    </li>
  );
}

// On the one-pager the section links are in-page anchors; from any other page they lead back to it.
export default function Nav({ onHomePage = true }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const close = () => setMenuOpen(false);

  return (
    <nav className={`nav${menuOpen ? ' nav--open' : ''}`}>
      <div className="nav__inner">
        <span className="nav__name">Jonathan Hyatt</span>
        <button
          className="nav__menu-btn"
          onClick={() => setMenuOpen(o => !o)}
          aria-label={menuOpen ? 'Close menu' : 'Open menu'}
        >
          {menuOpen ? '✕' : '☰'}
        </button>
        <ul className="nav__links">
          {SECTION_LINKS.map(({ id, label, dropdown }) => (
            dropdown ? (
              <ProjectsDropdown key={id} label={label} onNavigate={close} />
            ) : (
              <li key={id}>
                <a href={onHomePage ? `#${id}` : `${BASE}#${id}`} onClick={close}>{label}</a>
              </li>
            )
          ))}
        </ul>
      </div>
    </nav>
  );
}
