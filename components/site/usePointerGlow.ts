'use client';
import { useEffect, type RefObject } from 'react';

/** Światło podążające za kursorem (--mx/--my) i lekki paralaksa obiektu (--px/--py). */
export function usePointerGlow(hero: RefObject<HTMLElement | null>, obj?: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const el = hero.current;
    if (!el) return;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches || !matchMedia('(pointer: fine)').matches) return;
    let raf = 0;
    const move = (e: PointerEvent) => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const r = el.getBoundingClientRect(),
          x = (e.clientX - r.left) / r.width,
          y = (e.clientY - r.top) / r.height;
        el.style.setProperty('--mx', x * 100 + '%');
        el.style.setProperty('--my', y * 100 + '%');
        const o = obj?.current;
        if (o) {
          o.style.setProperty('--px', ((x - 0.5) * -10).toFixed(2) + 'px');
          o.style.setProperty('--py', ((y - 0.5) * -8).toFixed(2) + 'px');
        }
      });
    };
    const leave = () => {
      const o = obj?.current;
      if (o) {
        o.style.setProperty('--px', '0px');
        o.style.setProperty('--py', '0px');
      }
    };
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerleave', leave);
    return () => {
      cancelAnimationFrame(raf);
      el.removeEventListener('pointermove', move);
      el.removeEventListener('pointerleave', leave);
    };
  }, [hero, obj]);
}
