'use client';
import Link from 'next/link';
import { useRef, type ReactNode } from 'react';
import { usePointerGlow } from './usePointerGlow';

/** Nagłówek podstron (.phero) z okruszkami, tytułem i leadem. */
export default function PageHero({ crumb, title, lede }: { crumb: string; title: ReactNode; lede: ReactNode }) {
  const ref = useRef<HTMLElement>(null);
  usePointerGlow(ref);
  return (
    <section className="phero" ref={ref}>
      <div className="ambient" aria-hidden="true">
        <i className="cold"></i>
        <i className="warm"></i>
      </div>
      <div className="led" aria-hidden="true"></div>
      <div className="container">
        <p className="crumbs reveal d1">
          <Link href="/">Start</Link> / {crumb}
        </p>
        <h1 className="reveal d2">{title}</h1>
        <p className="lede reveal d3">{lede}</p>
      </div>
    </section>
  );
}
