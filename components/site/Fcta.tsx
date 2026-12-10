'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useShell } from './SiteShell';

/** Pływające CTA "Wycena w 2 minuty" — chowa się, gdy na ekranie jest formularz/stopka. */
export default function Fcta() {
  const pathname = usePathname();
  const { menuOpen } = useShell();
  const [past, setPast] = useState(false);
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    let raf = 0;
    const on = () => {
      if (!raf)
        raf = requestAnimationFrame(() => {
          raf = 0;
          setPast(scrollY > innerHeight * 0.8);
        });
    };
    on();
    addEventListener('scroll', on, { passive: true });
    return () => {
      removeEventListener('scroll', on);
      cancelAnimationFrame(raf);
    };
  }, []);

  useEffect(() => {
    const vis = new Set<Element>();
    const io = new IntersectionObserver(
      (es) => {
        es.forEach((e) => (e.isIntersecting ? vis.add(e.target) : vis.delete(e.target)));
        setHidden(vis.size > 0);
      },
      { threshold: 0.15 },
    );
    document.querySelectorAll('[data-hide-fcta]').forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [pathname]);

  if (pathname === '/wycena') return null;
  return (
    <div className={'fcta' + (past && !menuOpen && !hidden ? ' show' : '')} id="fcta">
      <i className="pulse"></i>
      <span>
        <b>Wycena w 2 minuty</b> · bez telefonu
      </span>
      <Link className="btn" href="/wycena">
        Wyceń remont
      </Link>
    </div>
  );
}
