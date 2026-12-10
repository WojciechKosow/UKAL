'use client';
import { useEffect, useRef, useState } from 'react';
import { TOAST_EVENT } from '@/lib/toast';
import { onSaveError } from '@/lib/db';

/** Element .toast — wygląd zależy od CSS danej części serwisu (strona / admin / panel). */
export default function Toast({ duration = 2800, role }: { duration?: number; role?: string }) {
  const [msg, setMsg] = useState('');
  const [show, setShow] = useState(false);
  const t = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => {
    const on = (e: Event) => {
      setMsg((e as CustomEvent<string>).detail);
      setShow(true);
      clearTimeout(t.current);
      t.current = setTimeout(() => setShow(false), duration);
    };
    window.addEventListener(TOAST_EVENT, on);
    onSaveError((m) => on(new CustomEvent(TOAST_EVENT, { detail: m })));
    return () => {
      window.removeEventListener(TOAST_EVENT, on);
      onSaveError(null);
      clearTimeout(t.current);
    };
  }, [duration]);
  return (
    <div className={'toast' + (show ? ' show' : '')} id="toast" role={role}>
      {msg}
    </div>
  );
}
