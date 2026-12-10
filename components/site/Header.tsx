'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { NAV, PHONE, PHONE_HREF } from '@/lib/site';
import { useShell } from './SiteShell';

export default function Header() {
  const pathname = usePathname();
  const { menuOpen, setMenuOpen } = useShell();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    let raf = 0;
    const on = () => {
      if (!raf)
        raf = requestAnimationFrame(() => {
          raf = 0;
          setScrolled(scrollY > 8);
        });
    };
    on();
    addEventListener('scroll', on, { passive: true });
    return () => {
      removeEventListener('scroll', on);
      cancelAnimationFrame(raf);
    };
  }, []);

  const close = () => setMenuOpen(false);

  return (
    <>
      <header className={'nav' + (scrolled ? ' scrolled' : '')} id="nav">
        <div className="container">
          <Link href="/" className="brand" aria-label="UKAL Remonty — strona główna">
            <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M3 11.2 12 4l9 7.2" stroke="url(#lg)" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M6.5 10.5V19h11v-8.5" stroke="#f5f5f7" strokeOpacity=".9" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              <defs>
                <linearGradient id="lg" x1="3" y1="4" x2="21" y2="11">
                  <stop stopColor="#ffd7a3" />
                  <stop offset="1" stopColor="#8fa8ff" />
                </linearGradient>
              </defs>
            </svg>
            <b>UKAL</b>
            <span>Remonty</span>
          </Link>
          <nav className="nav-links" aria-label="Główna nawigacja">
            {NAV.map((n) => (
              <Link key={n.href} href={n.href} className={pathname === n.href ? 'on' : ''}>
                {n.label}
              </Link>
            ))}
          </nav>
          <div className="nav-cta">
            <a className="tel" href={PHONE_HREF}>
              {PHONE}
            </a>
            <Link className="pill-sm" href="/wycena">
              Wycena online
            </Link>
            <button className="burger" id="burger" aria-label="Menu" aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)}>
              <i></i>
              <i></i>
            </button>
          </div>
        </div>
        <div className="nav-led" aria-hidden="true"></div>
      </header>
      <div className="mmenu" aria-label="Menu mobilne">
        {[{ href: '/', label: 'Start' }, ...NAV].map((n) => (
          <Link key={n.href} className={'big ' + (pathname === n.href ? 'on' : '')} href={n.href} onClick={close}>
            {n.label}
          </Link>
        ))}
        <div className="mfoot">
          <Link className="btn" href="/wycena" onClick={close}>
            Wyceń remont online
          </Link>
          <a className="btn ghost-b" href={PHONE_HREF} onClick={close}>
            Zadzwoń · {PHONE}
          </a>
        </div>
      </div>
    </>
  );
}
