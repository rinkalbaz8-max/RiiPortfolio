import React, { useState, useEffect } from 'react';

const NAV_ITEMS = [
  { num: '01', label: 'Web Lab', href: '#web-lab' },
  { num: '02', label: 'Screening', href: '#screening-room' },
  { num: '03', label: 'Exhibition', href: '#exhibition' },
  { num: '04', label: 'Contact', href: '#contact' },
];

export default function Navbar({ studio, name, email }) {
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  return (
    <header className="studio-nav">
      <a className="studio-brand" href="#hero" onClick={() => setMenuOpen(false)}>
        <span className="brand-name">
          {name}
          <span className="brand-dot" aria-hidden="true" />
        </span>
        <span className="brand-sub">{studio} · INTERACTIVE STUDIO</span>
      </a>

      <button
        type="button"
        className="nav-toggle"
        aria-expanded={menuOpen}
        aria-controls="primary-navigation"
        onClick={() => setMenuOpen((prev) => !prev)}
      >
        {menuOpen ? 'CLOSE ×' : 'INDEX +'}
      </button>

      <nav
        id="primary-navigation"
        className={`nav-links ${menuOpen ? 'is-open' : ''}`}
        aria-label="Primary studio navigation"
      >
        {NAV_ITEMS.map((item) => (
          <a
            key={item.href}
            href={item.href}
            className="nav-link"
            onClick={() => setMenuOpen(false)}
          >
            <span className="nav-num">{item.num}</span>
            <span>{item.label}</span>
          </a>
        ))}
        <a
          className="nav-cta"
          href="#contact"
          onClick={() => setMenuOpen(false)}
          aria-label={`Start a project with ${name} (${email})`}
        >
          <span>Start a project</span>
          <span aria-hidden="true">↗</span>
        </a>
      </nav>
    </header>
  );
}
