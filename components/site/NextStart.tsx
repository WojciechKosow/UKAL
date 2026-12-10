'use client';
import { useEffect, useState } from 'react';
import { ukalLoad } from '@/lib/db';

type Kind = 'date' | 'month' | 'day';

/** Najbliższy wolny termin realizacji (ustawiany w panelu firmy → Harmonogram). */
export default function NextStart({ kind = 'date' }: { kind?: Kind }) {
  const [txt, setTxt] = useState('—');
  useEffect(() => {
    const ns = new Date(ukalLoad().settings.nextStart);
    setTxt(
      kind === 'date'
        ? ns.toLocaleDateString('pl-PL', { day: 'numeric', month: 'long' })
        : kind === 'month'
          ? ns.toLocaleDateString('pl-PL', { month: 'short' }).replace('.', '')
          : String(ns.getDate()),
    );
  }, [kind]);
  return <>{txt}</>;
}
