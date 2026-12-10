'use client';
import Link from 'next/link';
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { Chevron } from './icons';
import { usePointerGlow } from './usePointerGlow';

const HERO = '/assets/img/hero.webp';

export default function Hero() {
  const hero = useRef<HTMLElement>(null);
  const obj = useRef<HTMLDivElement>(null);
  const img = useRef<HTMLImageElement>(null);
  const [src, setSrc] = useState<string>();
  usePointerGlow(hero, obj);
  useEffect(() => {
    const el = img.current;
    if (el) setSrc(el.currentSrc || el.src);
  }, []);
  return (
    <section className="hero" id="hero" ref={hero}>
      <div className="ambient" aria-hidden="true">
        <i className="cold"></i>
        <i className="deep"></i>
        <i className="warm"></i>
      </div>
      <div className="spot" aria-hidden="true"></div>
      <div className="grain" aria-hidden="true"></div>
      <div className="led" aria-hidden="true"></div>
      <div className="container hero-inner">
        <div className="copy">
          <p className="eyebrow reveal d1">
            <span className="dot"></span>Kompleksowe wykończenia wnętrz · Łódź i okolice
          </p>
          <h1 className="reveal d2">
            <span className="line">Zrobimy to</span>
            <span className="line lit">dobrze.</span>
          </h1>
          <p className="lede reveal d3">
            Od gładzi po <strong>łazienkę pod klucz</strong>. Wykończenie, które wygląda równie dobrze w&nbsp;świetle dnia, co pod&nbsp;światłem LED.
          </p>
          <div className="ctas reveal d4">
            <Link className="btn glow" href="/wycena">
              Wyceń remont online
            </Link>
            <Link className="link" href="/realizacje">
              Zobacz realizacje <Chevron />
            </Link>
          </div>
          <dl className="facts reveal d5">
            <div className="fact">
              <dt>Zakres</dt>
              <dd>Łazienki od A&nbsp;do&nbsp;Z</dd>
            </div>
            <div className="fact">
              <dt>Instalacje</dt>
              <dd>Elektryka i&nbsp;hydraulika</dd>
            </div>
            <div className="fact">
              <dt>Obszar</dt>
              <dd>Łódź i okolice</dd>
            </div>
          </dl>
        </div>
        <div className="stage" aria-hidden="true">
          <div className="rim"></div>
          <div className="halo"></div>
          <div className="floor"></div>
          <div className="obj" ref={obj} style={src ? ({ '--hero': `url("${src}")` } as CSSProperties) : undefined}>
            <img ref={img} id="heroImg" src={HERO} alt="" width="1300" height="913" fetchPriority="high" />
            <div className="reflect">
              <img alt="" id="refImg" src={src} />
            </div>
          </div>
        </div>
      </div>
      <div className="rail reveal d6">
        <div className="container">
          <span className="rail-label">Specjalizacje</span>
          <ul>
            <li>Gładzie i malowanie</li>
            <li>Układanie płytek</li>
            <li>Panele i LVT</li>
            <li>Zabudowy GK</li>
            <li>Montaż drzwi</li>
            <li>Łazienki od A do Z</li>
            <li>Instalacje elektryczne i hydrauliczne</li>
          </ul>
        </div>
      </div>
    </section>
  );
}
