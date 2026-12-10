'use client';
import { useEffect, useRef, useState } from 'react';
import { replayClass } from '@/lib/format';
import { toast } from '@/lib/toast';
import type { DB, Project } from '@/lib/types';

const dig = (s: string) => s.replace(/\D/g, '').slice(-9);

/** Logowanie klienta: numer/e-mail z umowy → jednorazowy kod (w demo pokazywany w toaście). */
export default function Login({ db, hidden, onLogin }: { db: DB | null; hidden: boolean; onLogin: (p: Project) => void }) {
  const [stage, setStage] = useState<'A' | 'B'>('A');
  const [idv, setIdv] = useState('');
  const [bad, setBad] = useState(false);
  const [sentTo, setSentTo] = useState<{ v: string; mail: boolean } | null>(null);
  const [digits, setDigits] = useState<string[]>(Array(6).fill(''));
  const [secs, setSecs] = useState(0);
  const found = useRef<Project | null>(null);
  const code = useRef('');
  const tm = useRef<ReturnType<typeof setInterval>>(undefined);
  const ins = useRef<(HTMLInputElement | null)[]>([]);
  const otp = useRef<HTMLDivElement>(null);
  useEffect(() => () => clearInterval(tm.current), []);

  const findP = (v: string) =>
    db?.projects.find(
      (p) => (dig(v).length === 9 && dig(p.phone || '') === dig(v)) || (v.includes('@') && (p.email || '').toLowerCase() === v.trim().toLowerCase()),
    ) || null;

  const send = () => {
    const v = idv;
    found.current = findP(v);
    if (!found.current) {
      setBad(true);
      return toast('Nie znaleźliśmy takiego numeru w umowach');
    }
    code.current = String(Math.floor(100000 + Math.random() * 900000));
    setStage('B');
    setSentTo({ v, mail: v.includes('@') });
    setDigits(Array(6).fill(''));
    setTimeout(() => ins.current[0]?.focus(), 0);
    toast('Demo — Twój kod: ' + code.current);
    setSecs(30);
    clearInterval(tm.current);
    tm.current = setInterval(() => {
      setSecs((s) => {
        if (s <= 1) clearInterval(tm.current);
        return s - 1;
      });
    }, 1000);
  };

  const ver = (d: string[] = digits) => {
    const v = d.join('');
    if (v.length < 6) return;
    if (v !== code.current) {
      replayClass(otp.current, 'shake');
      setDigits(Array(6).fill(''));
      ins.current[0]?.focus();
      return toast('Nieprawidłowy kod');
    }
    onLogin(found.current!);
    toast('Zalogowano');
  };

  const setDigit = (k: number, raw: string) => {
    const val = raw.replace(/\D/g, '').slice(-1);
    const d = digits.map((x, j) => (j === k ? val : x));
    setDigits(d);
    if (val && ins.current[k + 1]) ins.current[k + 1]!.focus();
    if (d.every((x) => x)) ver(d);
  };

  return (
    <div id="loginV" className={'login' + (hidden ? ' hidden' : '')}>
      <div className="brand">
        <svg viewBox="0 0 24 24" fill="none">
          <path d="M3 11.2 12 4l9 7.2" stroke="url(#g1)" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M6.5 10.5V19h11v-8.5" stroke="#f5f5f7" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          <defs>
            <linearGradient id="g1" x1="3" y1="4" x2="21" y2="11">
              <stop stopColor="#ffd7a3" />
              <stop offset="1" stopColor="#8fa8ff" />
            </linearGradient>
          </defs>
        </svg>
        <b>UKAL</b>
        <span>Remonty</span>
      </div>
      <h1>
        Twój remont.
        <br />
        <span style={{ color: 'var(--t3)' }}>W jednym miejscu.</span>
      </h1>
      <div id="lA" className={stage === 'A' ? undefined : 'hidden'}>
        <p>Podaj numer telefonu lub e-mail podany w umowie. Wyślemy jednorazowy kod.</p>
        <input
          id="idIn"
          placeholder="Telefon lub e-mail"
          autoComplete="tel"
          inputMode="email"
          value={idv}
          style={bad ? { borderColor: 'var(--red)' } : undefined}
          onChange={(e) => setIdv(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && send()}
        />
        <button className="btn y" id="sendBtn" onClick={send}>
          Wyślij kod
        </button>
        <small>
          Wersja demo: numer{' '}
          <b style={{ color: 'var(--text)', cursor: 'pointer' }} id="demoPh" onClick={() => setIdv('601 555 210')}>
            601 555 210
          </b>
        </small>
      </div>
      <div id="lB" className={stage === 'B' ? undefined : 'hidden'}>
        <p id="sentTo">
          {sentTo ? (
            <>
              Wysłaliśmy 6-cyfrowy kod {sentTo.mail ? 'e-mailem' : 'SMS-em'} na <b style={{ color: 'var(--text)' }}>{sentTo.v}</b>.
            </>
          ) : (
            'Wysłaliśmy kod SMS.'
          )}
        </p>
        <div className="otp" id="otp" ref={otp}>
          {digits.map((d, k) => (
            <input
              key={k}
              ref={(el) => void (ins.current[k] = el)}
              inputMode="numeric"
              maxLength={1}
              autoComplete="one-time-code"
              aria-label="Cyfra kodu"
              value={d}
              onChange={(e) => setDigit(k, e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Backspace' && !d && ins.current[k - 1]) ins.current[k - 1]!.focus();
                if (e.key === 'Enter') ver();
              }}
              onPaste={(e) => {
                const p = (e.clipboardData.getData('text') || '').replace(/\D/g, '').slice(0, 6);
                if (!p.length) return;
                e.preventDefault();
                const nd = [...digits];
                p.split('').forEach((c, j) => (nd[j] = c));
                setDigits(nd);
                ins.current[Math.min(5, p.length - 1)]?.focus();
                if (p.length === 6) ver(nd);
              }}
            />
          ))}
        </div>
        <button className="btn y" id="verBtn" onClick={() => ver()}>
          Zaloguj
        </button>
        <small>
          <button className="lnk" id="resend" disabled={secs > 0} onClick={send}>
            {secs > 0 ? `Wyślij ponownie za ${secs} s` : 'Wyślij ponownie'}
          </button>{' '}
          ·{' '}
          <button className="lnk" id="chg" onClick={() => setStage('A')}>
            Zmień numer
          </button>
        </small>
      </div>
    </div>
  );
}
