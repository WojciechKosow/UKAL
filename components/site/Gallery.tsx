'use client';
import Link from 'next/link';
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { createPortal } from 'react-dom';
import { GALLERY_CATS, SERVICES, ukalLoad } from '@/lib/db';
import type { GalleryCat, GalleryItem } from '@/lib/types';

/** Układ kafelków bento — powtarza się co 12. */
const L = ['w7 h3 big-m', 'w5 h3', 'w4', 'w4', 'w4', 'w5', 'w7', 'w4', 'w4', 'w4', 'w6', 'w6'];
const FILTERS: [string, string][] = [['all', 'Wszystkie'], ...(Object.entries(GALLERY_CATS) as [GalleryCat, string][])];

/**
 * Galeria realizacji z "bazy" — każda realizacja to osobna mini-galeria
 * otwierana w podglądzie (rv-*). mode="featured" → max 5 na stronie głównej.
 */
export default function Gallery({ mode }: { mode: 'featured' | 'all' }) {
  const [G, setG] = useState<GalleryItem[]>([]);
  const [filter, setFilter] = useState('all');
  const [btn, setBtn] = useState('all');
  const [filtered, setFiltered] = useState(false);
  const [fade, setFade] = useState<CSSProperties | undefined>();
  const [open, setOpen] = useState(false);
  const [ri, setRi] = useState(0);
  const [pi, setPi] = useState(0);
  const [opens, setOpens] = useState(0);
  const [mounted, setMounted] = useState(false);
  const fadeT = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => {
    let g = ukalLoad()
      .gallery.filter((x) => x.visible)
      .map((x) => ({ ...x, photos: x.photos && x.photos.length ? x.photos : [x.src] }));
    if (mode === 'featured') g = g.filter((x) => x.featured).slice(0, 5);
    setG(g);
    setMounted(true);
    return () => clearTimeout(fadeT.current);
  }, [mode]);

  const pickFilter = (fl: string) => {
    setBtn(fl);
    setFade({ transition: 'opacity .25s cubic-bezier(.4,0,1,1)', opacity: 0 });
    clearTimeout(fadeT.current);
    fadeT.current = setTimeout(() => {
      setFilter(fl);
      setFiltered(true);
      setFade({ transition: 'opacity .5s cubic-bezier(.2,.7,.2,1)', opacity: 1 });
    }, 250);
  };

  const visible = () => G.map((x, i) => (filter === 'all' || x.cat === filter ? i : -1)).filter((i) => i >= 0);
  const x = G[ri];
  const n = x ? x.photos.length : 0;
  const showPhoto = (k: number) => n && setPi((k + n) % n);
  const openAt = (i: number) => {
    setRi(i);
    setPi(0);
    setOpens((c) => c + 1);
  };
  const close = () => setOpen(false);
  const step = (d: number) => {
    const v = visible(),
      k = v.indexOf(ri) + d;
    if (k >= 0 && k < v.length) openAt(v[k]);
  };

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
  }, [open]);
  useEffect(() => {
    if (!open) return;
    const on = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowLeft') showPhoto(pi - 1);
      if (e.key === 'ArrowRight') showPhoto(pi + 1);
    };
    addEventListener('keydown', on);
    return () => removeEventListener('keydown', on);
  });

  const tx = useRef(0);
  const v = visible(),
    k = v.indexOf(ri);
  const SV = SERVICES;
  const meta: [string, string][] = x
    ? ([
        x.area && ['Metraż', x.area + ' m²'],
        x.weeks && ['Czas prac', x.weeks + ' tyg.'],
        x.services &&
          x.services.length && [
            'Zakres',
            x.services
              .map((s, j) => {
                const nm = (SV.find((q) => q.id === s) || { short: s }).short;
                return j && nm !== nm.toUpperCase() ? nm.toLowerCase() : nm;
              })
              .join(', '),
          ],
      ].filter(Boolean) as [string, string][])
    : [];

  const viewer = (
    <div
      className={'lb' + (open ? ' open' : '')}
      id="lb"
      role="dialog"
      aria-modal="true"
      aria-label="Podgląd realizacji"
      onClick={(e) => {
        if (e.target === e.currentTarget) close();
      }}
      onTouchStart={(e) => (tx.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        const d = e.changedTouches[0].clientX - tx.current;
        if (Math.abs(d) > 50) showPhoto(pi + (d < 0 ? 1 : -1));
      }}
    >
      {x && (
        <>
          <div className="rv-stage">
            <img key={`${opens}:${pi}`} className="rv-img in" alt={x.title} src={x.photos[pi]} />
            <button className="rv-nav pv" aria-label="Poprzednie zdjęcie" style={{ display: n > 1 ? '' : 'none' }} onClick={() => showPhoto(pi - 1)}>
              ‹
            </button>
            <button className="rv-nav nx" aria-label="Następne zdjęcie" style={{ display: n > 1 ? '' : 'none' }} onClick={() => showPhoto(pi + 1)}>
              ›
            </button>
            <span className="rv-n">{n > 1 ? `${pi + 1} / ${n}` : ''}</span>
          </div>
          <aside className="rv-info in" key={opens}>
            <button className="rv-x" aria-label="Zamknij" onClick={close}>
              ×
            </button>
            <small className="rv-cat">{[GALLERY_CATS[x.cat], x.place].filter(Boolean).join(' · ')}</small>
            <h3 className="rv-t">{x.title}</h3>
            <dl className="rv-meta">
              {meta.map((m) => (
                <div key={m[0]}>
                  <dt>{m[0]}</dt>
                  <dd>{m[1]}</dd>
                </div>
              ))}
            </dl>
            <p className="rv-d" style={{ display: x.desc ? '' : 'none' }}>
              {x.desc || ''}
            </p>
            <div className="rv-th">
              {n > 1 &&
                x.photos.map((p, j) => (
                  <button key={j} className={j === pi ? 'on' : ''} aria-label={`Zdjęcie ${j + 1}`} onClick={() => showPhoto(j)}>
                    <img src={p} alt="" />
                  </button>
                ))}
            </div>
            <div className="rv-foot">
              <Link className="btn" href="/wycena" onClick={close}>
                Chcę podobny remont
              </Link>
              <div className="rv-rel">
                <button className="rv-prev" disabled={k <= 0} onClick={() => step(-1)}>
                  ‹ Poprzednia
                </button>
                <button className="rv-next" disabled={k >= v.length - 1} onClick={() => step(1)}>
                  Następna ›
                </button>
              </div>
            </div>
          </aside>
        </>
      )}
    </div>
  );

  return (
    <>
      {mode === 'all' && (
        <div className="sec-head" style={{ marginBottom: '28px' }}>
          <div className="filters sr d-1" id="filters">
            {FILTERS.map(([f, label]) => (
              <button key={f} className={btn === f ? 'on' : ''} data-f={f} onClick={() => pickFilter(f)}>
                {label}
              </button>
            ))}
          </div>
        </div>
      )}
      <div className="bento" id="bento" data-dyn={mode} style={fade}>
        {G.map((g, i) => (
          <figure
            key={g.id}
            className={`tile ${L[i % L.length]} sr ${i % 3 ? 'd-' + (i % 3) : ''}${filtered ? ' in' : ''}${filter !== 'all' && g.cat !== filter ? ' hide' : ''}`}
            data-c={g.cat}
            data-i={i}
            tabIndex={0}
            role="button"
            aria-label={`Zobacz realizację: ${g.title}`}
            onClick={() => {
              openAt(i);
              setOpen(true);
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                openAt(i);
                setOpen(true);
              }
            }}
          >
            <img src={g.photos[0]} alt={g.title} loading={i > 1 ? 'lazy' : undefined} decoding="async" />
            {g.photos.length > 1 && (
              <em className="tcount">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="3" y="5" width="14" height="14" rx="2" />
                  <path d="M7 3h12a2 2 0 0 1 2 2v12" />
                </svg>
                {g.photos.length}
              </em>
            )}
            <figcaption className="cap">
              <small>
                {GALLERY_CATS[g.cat] || ''}
                {g.place ? ' · ' + g.place : ''}
              </small>
              <span>{g.title}</span>
            </figcaption>
          </figure>
        ))}
      </div>
      {mounted && createPortal(viewer, document.body)}
    </>
  );
}
