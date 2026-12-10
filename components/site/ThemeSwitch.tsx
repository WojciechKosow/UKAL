'use client';

import { useEffect, useState } from 'react';
import { flushSync } from 'react-dom';
import { THEMES, THEME_KEY, type ThemeId } from '@/lib/theme';

type DocWithVT = Document & { startViewTransition?: (cb: () => void) => unknown };

/** Pływający przełącznik wariantów kolorystycznych (demo). */
export default function ThemeSwitch() {
  const [cur, setCur] = useState<string>('noc');

  useEffect(() => {
    setCur(document.documentElement.getAttribute('data-theme') || 'noc');
  }, []);

  const pick = (t: ThemeId) => {
    try {
      localStorage.setItem(THEME_KEY, t);
    } catch {}
    const go = () => {
      const html = document.documentElement;
      if (t === 'noc') html.removeAttribute('data-theme');
      else html.setAttribute('data-theme', t);
      flushSync(() => setCur(t));
      const meta = document.querySelector<HTMLMetaElement>('meta[name=theme-color]');
      if (meta) meta.content = t === 'jasny' ? '#f5f5f7' : '#05080f';
    };
    const d = document as DocWithVT;
    if (d.startViewTransition) d.startViewTransition(go);
    else go();
  };

  return (
    <div className="tsw" id="tsw" role="group" aria-label="Wariant kolorystyczny (demo)">
      <span>Wariant</span>
      {THEMES.map((t) => (
        <button key={t.id} className={cur === t.id ? 'on' : ''} onClick={() => pick(t.id)}>
          <i style={{ background: t.swatch }} />
          {t.label}
        </button>
      ))}
    </div>
  );
}
