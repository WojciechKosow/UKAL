'use client';
import { useEffect, useRef, useState } from 'react';

/** Przyklejony spis usług — podświetla sekcję widoczną na ekranie. */
export default function Toc({ items }: { items: { id: string; label: string }[] }) {
  const [on, setOn] = useState(-1);
  const refs = useRef<(HTMLAnchorElement | null)[]>([]);
  useEffect(() => {
    const secs = items.map((it) => document.getElementById(it.id));
    const io = new IntersectionObserver(
      (es) =>
        es.forEach((e) => {
          if (!e.isIntersecting) return;
          const i = secs.indexOf(e.target as HTMLElement);
          setOn(i);
          refs.current[i]?.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' });
        }),
      { rootMargin: '-45% 0px -50% 0px' },
    );
    secs.forEach((s) => s && io.observe(s));
    return () => io.disconnect();
  }, [items]);
  return (
    <nav className="toc" id="toc" aria-label="Spis usług">
      <div className="container">
        {items.map((it, i) => (
          <a key={it.id} href={'#' + it.id} className={i === on ? 'on' : undefined} ref={(el) => void (refs.current[i] = el)}>
            {it.label}
          </a>
        ))}
      </div>
    </nav>
  );
}
