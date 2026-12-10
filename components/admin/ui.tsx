'use client';
import { useEffect, useRef, type InputHTMLAttributes, type ReactNode } from 'react';
import { ST } from '@/lib/admin';
import type { LeadStatus } from '@/lib/types';

const I: Record<string, ReactNode> = {
  home: (
    <>
      <path d="M3 10.5 12 3l9 7.5V21H3z" />
      <path d="M9 21v-6h6v6" />
    </>
  ),
  inbox: (
    <>
      <path d="M3 13h5l2 3h4l2-3h5" />
      <path d="M5 5h14l2 8v6H3v-6z" />
    </>
  ),
  doc: (
    <>
      <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" />
      <path d="M14 3v5h5M9 13h6M9 17h4" />
    </>
  ),
  cal: (
    <>
      <rect x="3" y="5" width="18" height="16" rx="2" />
      <path d="M3 10h18M8 3v4M16 3v4" />
    </>
  ),
  hammer: (
    <>
      <path d="M14 6l4 4M3 21l9-9" />
      <path d="M12 4l6-1 3 3-1 6-3-3-4 4-4-4 4-4z" />
    </>
  ),
  tag: (
    <>
      <path d="M20 12l-8 8-9-9V3h8z" />
      <circle cx="7.5" cy="7.5" r="1.5" />
    </>
  ),
  img: (
    <>
      <rect x="3" y="4" width="18" height="16" rx="2" />
      <circle cx="9" cy="10" r="2" />
      <path d="m21 17-5-5-9 8" />
    </>
  ),
};

export const Icon = ({ k }: { k: string }) => (
  <svg viewBox="0 0 24 24" fill="none" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
    {I[k]}
  </svg>
);

export const Tag = ({ s }: { s: LeadStatus }) => <span className={`tag ${ST[s][1]}`}>{ST[s][0]}</span>;

/** Wywołuje cb na natywnym zdarzeniu "change" (blur / Enter), a nie przy każdym znaku. */
export function useNativeChange<T extends HTMLInputElement | HTMLSelectElement>(cb: (el: T) => void) {
  const ref = useRef<T>(null);
  const cbRef = useRef(cb);
  cbRef.current = cb;
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const h = () => cbRef.current(el);
    el.addEventListener('change', h);
    return () => el.removeEventListener('change', h);
  }, []);
  return ref;
}

/**
 * Pole tekstowe zatwierdzane jak w wersji vanilla (onchange): wartość z zewnątrz
 * synchronizuje się, gdy pole nie ma fokusu.
 */
export function CInput({
  value,
  onCommit,
  ...rest
}: { value: string | number; onCommit: (v: string) => void } & Omit<InputHTMLAttributes<HTMLInputElement>, 'value' | 'defaultValue'>) {
  const ref = useNativeChange<HTMLInputElement>((el) => onCommit(el.value));
  useEffect(() => {
    const el = ref.current;
    if (el && el.value !== String(value) && document.activeElement !== el) el.value = String(value);
  });
  return <input ref={ref} defaultValue={value} onBlur={(e) => (e.currentTarget.value = String(value))} {...rest} />;
}
