'use client';
import Link from 'next/link';
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { SERVICES, nextId, ukalEstimate, ukalLoad, ukalSave } from '@/lib/db';
import { cap, fmtDate, fmtTime, replayClass, shrinkImage } from '@/lib/format';
import { toast } from '@/lib/toast';
import type { Condition, DB, Estimate, ProjectType, ServiceId, Standard } from '@/lib/types';
import { Check } from '@/components/site/icons';
import Plan from './Plan';

const DRAFT = 'ukal_draft_v1';
const TOTAL = 5;
const DAY = 864e5;

const ICON: Record<ServiceId, React.ReactNode> = {
  lazienka: (
    <>
      <path d="M3 12h18v3a5 5 0 0 1-5 5H8a5 5 0 0 1-5-5z" />
      <path d="M6 12V5a2 2 0 0 1 4 0" />
    </>
  ),
  gladzie: (
    <>
      <rect x="4" y="3" width="13" height="6" rx="1.5" />
      <path d="M17 6h2.5v5H11v3" />
      <rect x="9.5" y="14" width="3" height="7" rx="1" />
    </>
  ),
  plytki: (
    <>
      <rect x="3" y="3" width="8" height="8" rx="1" />
      <rect x="13" y="3" width="8" height="8" rx="1" />
      <rect x="3" y="13" width="8" height="8" rx="1" />
      <rect x="13" y="13" width="8" height="8" rx="1" />
    </>
  ),
  panele: (
    <>
      <path d="M3 8h18M3 13h18M3 18h18" />
      <path d="M9 8v5M16 13v5M6 18v3M13 3v5" />
    </>
  ),
  gk: (
    <>
      <path d="M3 5h18v4H3z" />
      <path d="M6 9v11M18 9v11" />
      <path d="M8 12h8" strokeDasharray="2 2" />
    </>
  ),
  drzwi: (
    <>
      <rect x="5" y="3" width="14" height="18" rx="1" />
      <path d="M15 12h.01" />
    </>
  ),
  elektryka: <path d="M13 2 4 14h7l-1 8 9-12h-7z" />,
  hydraulika: <path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z" />,
};
const UNIT: Record<ServiceId, string> = {
  lazienka: 'kompleksowo',
  gladzie: 'ściany i sufity',
  plytki: 'kuchnia, przedpokój',
  panele: 'pokoje',
  gk: 'sufity, wnęki',
  drzwi: 'z ościeżnicami',
  elektryka: 'punkty, rozdzielnica',
  hydraulika: 'podejścia, odpływy',
};
const LBL = {
  type: { lazienka: 'Łazienka pod klucz', mieszkanie: 'Całe mieszkanie', wybrane: 'Wybrane prace' },
  standard: { odswiezenie: 'Odświeżenie', standard: 'Standard', premium: 'Premium' },
  cond: { deweloperski: 'Deweloperski', wtorny: 'Rynek wtórny' },
};
const WHEN: Record<string, string> = { asap: 'Jak najszybciej', '1-3': 'Za 1–3 mies.', '3-6': 'Za 3–6 mies.', elastycznie: 'Elastycznie' };
const presets: Record<ProjectType, ServiceId[]> = {
  lazienka: ['lazienka'],
  mieszkanie: ['lazienka', 'gladzie', 'plytki', 'panele', 'drzwi', 'elektryka'],
  wybrane: ['gladzie', 'panele'],
};
const LOCATIONS = [
  'Łódź, Śródmieście',
  'Łódź, Bałuty',
  'Łódź, Górna',
  'Łódź, Polesie',
  'Łódź, Widzew',
  'Zgierz',
  'Pabianice',
  'Konstantynów Łódzki',
  'Aleksandrów Łódzki',
  'Inna miejscowość w okolicy',
];

interface State {
  type: ProjectType | null;
  area: number;
  baths: number;
  services: ServiceId[];
  standard: Standard;
  cond: Condition;
  materials: string;
  when: string | null;
  budget: string | null;
  photos: string[];
  slot: string | null;
  noSlot: boolean;
  step: number;
  max: number;
}
const fresh = (): State => ({
  type: null,
  area: 55,
  baths: 1,
  services: [],
  standard: 'standard',
  cond: 'wtorny',
  materials: 'wspolnie',
  when: null,
  budget: null,
  photos: [],
  slot: null,
  noSlot: false,
  step: 1,
  max: 1,
});
const forType = (t: ProjectType): Partial<State> => ({
  type: t,
  services: [...presets[t]],
  area: t === 'lazienka' ? 6 : t === 'mieszkanie' ? 55 : 35,
  baths: t === 'wybrane' ? 0 : 1,
});
const fmtN = (n: number) => Math.round(n).toLocaleString('pl-PL').replace(/,/g, ' ');
const startOfToday = () => {
  const t = new Date();
  t.setHours(0, 0, 0, 0);
  return t;
};

interface Done {
  id: string;
  slot: string | null;
  est: Estimate | null;
  phone: string;
}

export default function Wycena() {
  const [db, setDb] = useState<DB | null>(null);
  const [S, setS] = useState<State>(fresh);
  const [step, setStep] = useState(1);
  const [form, setForm] = useState({ name: '', phone: '', email: '', desc: '', street: '', loc: LOCATIONS[0], rodo: false });
  const [err, setErr] = useState('');
  const [phoneErr, setPhoneErr] = useState(false);
  const [resume, setResume] = useState<Partial<State> | null>(null);
  const [calM, setCalM] = useState(() => {
    const t = startOfToday();
    return new Date(t.getFullYear(), t.getMonth(), 1);
  });
  const [calDir, setCalDir] = useState(0);
  const [selD, setSelD] = useState<Date | null>(null);
  const [picked, setPicked] = useState(false);
  const [over, setOver] = useState(false);
  const [done, setDone] = useState<Done | null>(null);
  const [notifOn, setNotifOn] = useState(true);

  const mainRef = useRef<HTMLFormElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const priceRef = useRef<HTMLDivElement>(null);
  const morphFrom = useRef<number | null>(null);
  const morphT = useRef<ReturnType<typeof setTimeout>>(undefined);
  const scrollPending = useRef(false);

  const set = (p: Partial<State>) => setS((s) => ({ ...s, ...p }));
  const setF = (p: Partial<typeof form>) => setForm((f) => ({ ...f, ...p }));

  /* ── calendar ── */
  const today = useMemo(startOfToday, []);
  const horizon = useMemo(() => new Date(+today + 45 * DAY), [today]);
  const booked = useMemo(() => new Set((db?.leads || []).filter((l) => l.slot).map((l) => new Date(l.slot!).getTime())), [db]);
  const timesFor = useCallback(
    (d: Date) => {
      if (!db || d <= today || d > horizon || d.getDay() === 0) return [];
      return (d.getDay() === 6 ? db.settings.satTimes : db.settings.slotTimes)
        .map((t) => {
          const x = new Date(d);
          const [h, m] = t.split(':');
          x.setHours(+h, +m, 0, 0);
          return x;
        })
        .filter((x) => !booked.has(x.getTime()));
    },
    [db, today, horizon, booked],
  );

  /* ── estimate ── */
  const est = useMemo(() => (db && S.type && S.services.length ? ukalEstimate(S, db.pricing) : null), [db, S]);

  /* ── validation ── */
  const phoneOk = form.phone.replace(/\D/g, '').length >= 9;
  const valid = (s: number) =>
    (
      ({
        1: !!S.type,
        2: S.services.length > 0,
        3: true,
        4: !!S.when,
        5: !!(S.slot || S.noSlot) && form.name.trim().length > 2 && phoneOk && form.rodo,
      }) as Record<number, boolean>
    )[s] ?? true;
  const why = (s: number) =>
    (
      ({
        1: 'Wybierz rodzaj projektu.',
        2: 'Zaznacz przynajmniej jedną pracę.',
        4: 'Wybierz, kiedy chcesz zacząć.',
        5: !(S.slot || S.noSlot)
          ? 'Wybierz termin oględzin.'
          : form.name.trim().length <= 2
            ? 'Podaj imię i nazwisko.'
            : !phoneOk
              ? 'Podaj numer telefonu (9 cyfr).'
              : 'Zaznacz zgodę na kontakt.',
      }) as Record<number, string>
    )[s] || '';

  /* ── smooth height between steps ── */
  const morph = () => {
    if (matchMedia('(max-width: 880px)').matches || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const main = mainRef.current;
    if (main) morphFrom.current = main.offsetHeight;
  };
  useLayoutEffect(() => {
    const main = mainRef.current,
      h0 = morphFrom.current;
    morphFrom.current = null;
    if (!main || h0 === null) return;
    main.style.height = 'auto';
    const h1 = main.offsetHeight;
    main.style.height = h0 + 'px';
    void main.offsetHeight;
    main.style.height = h1 + 'px';
    clearTimeout(morphT.current);
    morphT.current = setTimeout(() => (main.style.height = 'auto'), 650);
  }, [step]);
  useEffect(() => () => clearTimeout(morphT.current), []);

  const scrollToGrid = (extra = 200) => {
    const g = document.querySelector('.wz-grid');
    if (!g) return;
    const top = g.getBoundingClientRect().top + scrollY - 80;
    if (Math.abs(scrollY - top) > extra && scrollY > top) scrollTo({ top, behavior: 'smooth' });
  };
  useEffect(() => {
    if (scrollPending.current) {
      scrollPending.current = false;
      scrollToGrid();
    }
  }, [step]);

  /* ── navigation ── */
  const go = (n: number, force?: boolean, st: State = S) => {
    if (n > step && !force)
      for (let s = step; s < n; s++)
        if (!valid(s)) {
          setErr(why(s));
          replayClass(mainRef.current, 'shake');
          return;
        }
    if (n === 5 && st.slot && !selD) {
      const d = new Date(st.slot);
      d.setHours(0, 0, 0, 0);
      setSelD(d);
      setCalM(new Date(d.getFullYear(), d.getMonth(), 1));
    }
    morph();
    scrollPending.current = true;
    setStep(n);
    setS({ ...st, step: n, max: Math.max(st.max, n) });
  };
  const goRef = useRef(go);
  goRef.current = go;

  /* ── start: params > draft ── */
  useEffect(() => {
    const d = ukalLoad();
    setDb(d);
    // kalendarz startuje od miesiąca z pierwszym wolnym terminem
    const t = startOfToday(),
      hz = new Date(+t + 45 * DAY);
    const bk = new Set(d.leads.filter((l) => l.slot).map((l) => new Date(l.slot!).getTime()));
    for (let i = 1; i < 45; i++) {
      const day = new Date(+t + i * DAY);
      if (day > hz || day.getDay() === 0) continue;
      const free = (day.getDay() === 6 ? d.settings.satTimes : d.settings.slotTimes).some((tm) => {
        const x = new Date(day);
        const [h, m] = tm.split(':');
        x.setHours(+h, +m, 0, 0);
        return !bk.has(x.getTime());
      });
      if (free) {
        setCalM(new Date(day.getFullYear(), day.getMonth(), 1));
        break;
      }
    }
    const q = new URLSearchParams(location.search);
    const tp = q.get('t') as ProjectType | null,
      sv = q.get('s') as ServiceId | null;
    if (tp && presets[tp]) {
      setStep(2);
      setS({ ...fresh(), ...forType(tp), step: 2, max: 2 });
    } else if (sv && SERVICES.find((s) => s.id === sv)) {
      setStep(2);
      setS({
        ...fresh(),
        type: sv === 'lazienka' ? 'lazienka' : 'wybrane',
        services: [sv],
        area: sv === 'lazienka' ? 6 : 40,
        baths: sv === 'lazienka' ? 1 : 0,
        step: 2,
        max: 2,
      });
    } else {
      let draft: Partial<State> | null = null;
      try {
        draft = JSON.parse(localStorage.getItem(DRAFT) || 'null');
      } catch {}
      if (draft && draft.type && (draft.max || 0) > 1) setResume(draft);
    }
  }, []);

  /* ── draft (bez zdjęć) ── */
  useEffect(() => {
    if (!db || done) return;
    try {
      const { photos, ...rest } = S;
      void photos;
      localStorage.setItem(DRAFT, JSON.stringify(rest));
    } catch {}
  }, [S, db, done]);

  /* błąd znika przy każdej zmianie danych */
  useEffect(() => setErr(''), [S, form]);

  /* ── price roll ── */
  const shown = useRef({ min: 0, max: 0 });
  useEffect(() => {
    const p = priceRef.current;
    if (!p) return;
    if (!est) {
      p.className = 'price-roll empty';
      p.textContent = 'Wybierz projekt, aby zobaczyć widełki';
      shown.current = { min: 0, max: 0 };
      return;
    }
    p.className = 'price-roll';
    const from = { ...shown.current },
      t0 = performance.now(),
      d = 700;
    let raf = 0;
    const tick = (t: number) => {
      const k = Math.min(1, (t - t0) / d),
        e = 1 - Math.pow(1 - k, 3);
      shown.current = { min: from.min + (est.min - from.min) * e, max: from.max + (est.max - from.max) * e };
      p.innerHTML = `${fmtN(shown.current.min)}<span class="sep">–</span>${fmtN(shown.current.max)}<span class="cur">zł</span>`;
      if (k < 1) raf = requestAnimationFrame(tick);
      else shown.current = { min: est.min, max: est.max };
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [est?.min, est?.max]);

  /* ── keyboard ── */
  useEffect(() => {
    const on = (e: KeyboardEvent) => {
      const tg = (e.target as HTMLElement).tagName;
      if (done || tg === 'TEXTAREA') return;
      if (step === 1 && ['1', '2', '3'].includes(e.key) && tg !== 'INPUT') document.querySelectorAll<HTMLButtonElement>('.bigopt')[+e.key - 1]?.click();
      if (e.key === 'Enter' && step < TOTAL) {
        e.preventDefault();
        goRef.current(step + 1);
      }
    };
    addEventListener('keydown', on);
    return () => removeEventListener('keydown', on);
  }, [step, done]);

  /* ── handlers ── */
  const choose = (k: 'type' | 'standard' | 'cond' | 'materials' | 'when' | 'budget', v: string) => {
    if (k === 'type') {
      const ns = { ...S, ...forType(v as ProjectType) };
      setS(ns);
      setTimeout(() => goRef.current(2, false, ns), 380);
      return;
    }
    set({ [k]: k === 'budget' && S.budget === v ? null : v } as Partial<State>);
  };
  const toggleSvc = (v: ServiceId) => {
    const services = S.services.includes(v) ? S.services.filter((x) => x !== v) : [...S.services, v];
    const p: Partial<State> = { services };
    if (v === 'lazienka') p.baths = services.includes('lazienka') ? Math.max(1, S.baths) : 0;
    set(p);
  };
  const bathStep = (d: number) => {
    const baths = Math.max(0, Math.min(4, S.baths + d));
    let services = S.services;
    if (!baths) services = services.filter((x) => x !== 'lazienka');
    else if (!services.includes('lazienka')) services = [...services, 'lazienka'];
    set({ baths, services });
  };
  const addFiles = async (files: FileList | File[]) => {
    const fs = [...files].slice(0, 6 - S.photos.length).filter((f) => f.type.startsWith('image/'));
    for (const f of fs) {
      const d = await shrinkImage(f, 480, 0.72);
      if (d) setS((s) => (s.photos.length < 6 ? { ...s, photos: [...s.photos, d] } : s));
    }
  };
  const moveCal = (dir: number) => {
    setCalM((m) => new Date(m.getFullYear(), m.getMonth() + dir, 1));
    setCalDir(dir);
  };
  const pickDay = (d: Date) => {
    setSelD(d);
    setPicked(false);
    set({ slot: null, noSlot: false });
  };
  const pickSlot = (iso: string) => {
    set({ slot: iso, noSlot: false });
    setPicked(true);
  };
  const toggleNoSlot = () => {
    const noSlot = !S.noSlot;
    if (noSlot) {
      setSelD(null);
      set({ noSlot, slot: null });
    } else set({ noSlot });
  };
  const next = () => {
    if (step < TOTAL) return go(step + 1);
    if (!valid(5)) {
      setErr(why(5));
      setPhoneErr(!phoneOk);
      replayClass(mainRef.current, 'shake');
      return;
    }
    submit();
  };
  const submit = () => {
    const d = ukalLoad();
    const id = nextId(
      d.leads.map((l) => l.id),
      'UK',
    );
    const email = form.email.trim();
    d.leads.unshift({
      id,
      created: new Date().toISOString(),
      name: form.name.trim(),
      phone: form.phone.trim(),
      email,
      type: S.type!,
      area: S.area,
      baths: S.baths,
      services: S.services,
      standard: S.standard,
      cond: S.cond,
      materials: S.materials,
      when: S.when,
      budget: S.budget || '',
      location: form.loc + (form.street ? ', ' + form.street : ''),
      desc: form.desc.trim(),
      photos: S.photos,
      slot: S.slot,
      status: S.slot ? 'ogledziny' : 'nowe',
      estimate: est,
      source: 'formularz',
      notify: { sms: true, email: !!email },
    });
    ukalSave(d);
    try {
      localStorage.removeItem(DRAFT);
    } catch {}
    morph();
    setStep(6);
    setDone({ id, slot: S.slot, est, phone: form.phone.replace(/</g, '') });
    const g = document.querySelector('.wz-grid');
    if (g) {
      const top = g.getBoundingClientRect().top + scrollY - 80;
      if (scrollY > top + 40) scrollTo({ top, behavior: 'smooth' });
    }
    toast('Zgłoszenie ' + id + ' wysłane');
  };
  const toggleNotif = (on: boolean) => {
    setNotifOn(on);
    if (!done) return;
    const x = ukalLoad(),
      l = x.leads.find((q) => q.id === done.id);
    if (l) {
      l.notify = on ? { sms: true, email: !!l.email } : { sms: false, email: false };
      ukalSave(x);
    }
    toast(on ? 'Powiadomienia włączone' : 'Powiadomienia wyłączone');
  };
  const downloadIcs = () => {
    if (!done?.slot) return;
    const s = new Date(done.slot),
      e = new Date(+s + 36e5),
      z = (x: Date) => x.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
    const ics = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//UKAL Remonty//PL',
      'BEGIN:VEVENT',
      'UID:' + done.id + '@ukal',
      'DTSTAMP:' + z(new Date()),
      'DTSTART:' + z(s),
      'DTEND:' + z(e),
      'SUMMARY:Oględziny — UKAL Remonty',
      'DESCRIPTION:Zgłoszenie ' + done.id + '. Kontakt: 577 067 956',
      'LOCATION:' + form.loc,
      'END:VEVENT',
      'END:VCALENDAR',
    ].join('\r\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' }));
    a.download = 'ogledziny-ukal.ics';
    a.click();
  };

  /* ── derived view data ── */
  const lz = S.type === 'lazienka';
  const amin = lz ? 2 : 10,
    amax = lz ? 20 : 200;
  const quick = lz ? [4, 6, 8, 10] : [35, 50, 70, 90];
  const acc = [!!S.type, S.services.length > 0, S.max >= 3, S.photos.length > 0 || form.desc.trim().length > 10, !!S.slot];
  const accN = acc.filter(Boolean).length;
  const rows: [string, string | number][] = [];
  if (S.type) rows.push(['Projekt', LBL.type[S.type]], ['Metraż', S.area + ' m²' + (S.baths && S.type !== 'lazienka' ? ` · ${S.baths} łaz.` : '')]);
  if (S.max >= 3) rows.push(['Standard', LBL.standard[S.standard] + ' · ' + LBL.cond[S.cond]]);
  if (S.when) rows.push(['Start', WHEN[S.when]]);
  if (S.photos.length) rows.push(['Zdjęcia', S.photos.length]);
  if (S.slot) rows.push(['Oględziny', fmtDate(S.slot, { weekday: 'short', day: 'numeric', month: 'short' }) + ', ' + fmtTime(S.slot)]);
  const n = S.services.length;
  const ledW = (done ? 100 : (Math.min(step - (step <= TOTAL ? 0.5 : 0), TOTAL) / TOTAL) * 100) + '%';

  const cy = calM.getFullYear(),
    cm = calM.getMonth();
  const calOff = (new Date(cy, cm, 1).getDay() + 6) % 7,
    calN = new Date(cy, cm + 1, 0).getDate();
  const slotPick = S.slot ? (
    <>
      Wybrano:{' '}
      <b>
        {fmtDate(S.slot, { weekday: 'short', day: 'numeric', month: 'long' })}, {fmtTime(S.slot)}
      </b>
    </>
  ) : S.noSlot ? (
    'Zadzwonimy, żeby ustalić termin.'
  ) : (
    ''
  );

  const opt = (k: 'standard' | 'cond' | 'materials' | 'when' | 'budget', v: string) => (S[k] === v ? ' on' : '');

  return (
    <main>
      <section className="wz">
        <div className="ambient" aria-hidden="true">
          <i className="cold"></i>
          <i className="deep"></i>
          <i className="warm"></i>
        </div>
        <div className="grain" aria-hidden="true"></div>
        <div className="container">
          <div className="wz-top">
            <h1 className="reveal d1">
              Wycena remontu.
              <br />
              <span className="mute">Oględziny w 2 minuty.</span>
            </h1>
            <div className="trust reveal d2">
              <span>
                <Check />
                Widełki od razu
              </span>
              <span>
                <Check />
                Bez rejestracji
              </span>
              <span>
                <Check />
                Termin oględzin online
              </span>
            </div>
          </div>
          <div className="ledbar reveal d2">
            <i id="led" style={{ width: ledW }}></i>
          </div>
          <div className="stepnames reveal d3" id="stepnames">
            {['Projekt', 'Zakres', 'Standard', 'Szczegóły', 'Oględziny'].map((label, i) => {
              const k = i + 1;
              const cls = done ? 'done' : [k === step && 'cur', k < step && 'done'].filter(Boolean).join(' ');
              return (
                <button key={k} data-go={k} disabled={!!done || k > S.max || step > TOTAL} className={cls || undefined} onClick={() => go(k, true)}>
                  0{k} · {label}
                </button>
              );
            })}
          </div>

          <div className="wz-grid reveal d4">
            <form className="wz-main glass" id="cfg" noValidate ref={mainRef} onSubmit={(e) => e.preventDefault()}>
              <div className={'resume' + (resume ? ' on' : '')} id="resume">
                <span>Masz niedokończoną wycenę z poprzedniej wizyty.</span>
                <span style={{ display: 'flex', gap: '16px' }}>
                  <button
                    type="button"
                    id="rNew"
                    style={{ color: 'var(--text-3)' }}
                    onClick={() => {
                      try {
                        localStorage.removeItem(DRAFT);
                      } catch {}
                      setResume(null);
                    }}
                  >
                    Od nowa
                  </button>
                  <button
                    type="button"
                    id="rGo"
                    onClick={() => {
                      const ns = { ...fresh(), ...resume, photos: [], slot: null } as State;
                      setResume(null);
                      go(Math.min(resume?.step || 2, 4), true, ns);
                    }}
                  >
                    Kontynuuj ›
                  </button>
                </span>
              </div>

              <div className={'pane' + (step === 1 ? ' on' : '')} data-step="1">
                <p className="qnum">Krok 1 z 5</p>
                <h2>Co remontujemy?</h2>
                <p className="h">Wybierz, co najlepiej opisuje Twój projekt.</p>
                <div className="bigopts" data-name="type">
                  {(
                    [
                      ['lazienka', 'bath_black_s', 'Łazienka pod klucz', 'Od skucia po biały montaż i oświetlenie.'],
                      ['mieszkanie', 'living_marble_s', 'Mieszkanie lub dom', 'Wykończenie pod klucz, także stan deweloperski.'],
                      ['wybrane', 'gk_s', 'Wybrane prace', 'Gładzie, podłogi, sufit z LED, drzwi.'],
                    ] as const
                  ).map(([v, img, b, s], i) => (
                    <button type="button" key={v} className={'bigopt' + (S.type === v ? ' on' : '')} data-v={v} onClick={() => choose('type', v)}>
                      <img src={`/assets/img/${img}.webp`} alt="" />
                      <i className="kbd">{i + 1}</i>
                      <i className="chk"></i>
                      <b>{b}</b>
                      <span>{s}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className={'pane' + (step === 2 ? ' on' : '')} data-step="2">
                <p className="qnum">Krok 2 z 5</p>
                <h2>Zakres i metraż</h2>
                <p className="h">Zaznacz prace — wszystko zweryfikujemy na oględzinach.</p>
                <p className="qlabel" id="areaLabel">
                  {lz ? 'Powierzchnia łazienki' : 'Powierzchnia mieszkania'}
                </p>
                <div className="area-big">
                  <div className="val" id="areaVal">
                    {S.area}
                    <small>m²</small>
                  </div>
                  <div className="quick chips" id="areaQuick">
                    {quick.map((v) => (
                      <button type="button" key={v} className={'chip ' + (S.area === v ? 'on' : '')} data-a={v} onClick={() => set({ area: v })}>
                        {v} m²
                      </button>
                    ))}
                  </div>
                </div>
                <input
                  type="range"
                  id="area"
                  min={amin}
                  max={amax}
                  value={S.area}
                  aria-label="Metraż"
                  style={{ '--v': ((S.area - amin) / (amax - amin)) * 100 + '%' } as CSSProperties}
                  onChange={(e) => set({ area: +e.target.value })}
                />
                <div className="ticks" id="ticks">
                  <span>{amin} m²</span>
                  <span>{amax} m²</span>
                </div>
                <div id="bathsRow" style={{ display: lz ? 'none' : '' }}>
                  <p className="qlabel">Liczba łazienek</p>
                  <div className="stepper">
                    <button type="button" data-d="-1" aria-label="Mniej" onClick={() => bathStep(-1)}>
                      −
                    </button>
                    <b id="baths">{S.baths}</b>
                    <button type="button" data-d="1" aria-label="Więcej" onClick={() => bathStep(1)}>
                      +
                    </button>
                  </div>
                </div>
                <p className="qlabel">
                  Prace{' '}
                  <span id="svcCount" style={{ color: 'var(--text-2)' }}>
                    {n ? `· ${n} zaznaczone` : ''}
                  </span>
                </p>
                <div className="svc-picks" id="svcPicks">
                  {SERVICES.map((s) => (
                    <button
                      type="button"
                      key={s.id}
                      className={'pick' + (S.services.includes(s.id) ? ' on' : '')}
                      data-v={s.id}
                      onClick={() => toggleSvc(s.id)}
                    >
                      <i className="chk"></i>
                      <svg viewBox="0 0 24 24" fill="none" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                        {ICON[s.id]}
                      </svg>
                      <b>{s.name}</b>
                      <small>{UNIT[s.id]}</small>
                    </button>
                  ))}
                </div>
              </div>

              <div className={'pane' + (step === 3 ? ' on' : '')} data-step="3">
                <p className="qnum">Krok 3 z 5</p>
                <h2>Standard i stan lokalu</h2>
                <p className="h">To najmocniej wpływa na koszt i czas prac.</p>
                <div className="opts" data-name="standard">
                  {(
                    [
                      ['odswiezenie', 'Odświeżenie', 'Malowanie, drobne naprawy, nowe podłogi.'],
                      ['standard', 'Standard', 'Pełne wykończenie, płytki do 60×60.'],
                      ['premium', 'Premium', 'Wielki format, spieki, sufity LED, zabudowy.'],
                    ] as const
                  ).map(([v, b, s]) => (
                    <button type="button" key={v} className={'opt' + opt('standard', v)} data-v={v} onClick={() => choose('standard', v)}>
                      <i className="chk"></i>
                      <b>{b}</b>
                      <span>{s}</span>
                    </button>
                  ))}
                </div>
                <p className="qlabel">Stan lokalu</p>
                <div className="opts two" data-name="cond">
                  {(
                    [
                      ['deweloperski', 'Stan deweloperski', 'Nowe mieszkanie, bez skuwania.'],
                      ['wtorny', 'Rynek wtórny', 'Skucia i wymiana instalacji.'],
                    ] as const
                  ).map(([v, b, s]) => (
                    <button type="button" key={v} className={'opt' + opt('cond', v)} data-v={v} onClick={() => choose('cond', v)}>
                      <i className="chk"></i>
                      <b>{b}</b>
                      <span>{s}</span>
                    </button>
                  ))}
                </div>
                <p className="qlabel">Materiały</p>
                <div className="chips" data-name="materials">
                  {(
                    [
                      ['firma', 'Kupujecie Wy'],
                      ['wspolnie', 'Wybierzmy razem'],
                      ['klient', 'Kupuję sam/sama'],
                    ] as const
                  ).map(([v, l]) => (
                    <button type="button" key={v} className={'chip' + opt('materials', v)} data-v={v} onClick={() => choose('materials', v)}>
                      {l}
                    </button>
                  ))}
                </div>
              </div>

              <div className={'pane' + (step === 4 ? ' on' : '')} data-step="4">
                <p className="qnum">Krok 4 z 5</p>
                <h2>Termin i szczegóły</h2>
                <p className="h">Zdjęcia pozwalają nam przyjechać przygotowanym — i podnoszą dokładność wyceny.</p>
                <p className="qlabel">Kiedy chcesz zacząć?</p>
                <div className="chips" data-name="when">
                  {(
                    [
                      ['asap', 'Jak najszybciej'],
                      ['1-3', 'Za 1–3 miesiące'],
                      ['3-6', 'Za 3–6 miesięcy'],
                      ['elastycznie', 'Elastycznie'],
                    ] as const
                  ).map(([v, l]) => (
                    <button type="button" key={v} className={'chip' + opt('when', v)} data-v={v} onClick={() => choose('when', v)}>
                      {l}
                    </button>
                  ))}
                </div>
                <p className="qlabel">Budżet (opcjonalnie)</p>
                <div className="chips" data-name="budget">
                  {(
                    [
                      ['10-30', '10–30 tys.'],
                      ['30-50', '30–50 tys.'],
                      ['50-100', '50–100 tys.'],
                      ['100+', '100 tys.+'],
                    ] as const
                  ).map(([v, l]) => (
                    <button type="button" key={v} className={'chip' + opt('budget', v)} data-v={v} onClick={() => choose('budget', v)}>
                      {l}
                    </button>
                  ))}
                </div>
                <p className="qlabel">Lokalizacja</p>
                <div className="grid2">
                  <div className="field">
                    <select id="loc" value={form.loc} onChange={(e) => setF({ loc: e.target.value })}>
                      {LOCATIONS.map((l) => (
                        <option key={l}>{l}</option>
                      ))}
                    </select>
                    <label htmlFor="loc">Dzielnica / miejscowość</label>
                  </div>
                  <div className="field">
                    <input id="street" placeholder=" " autoComplete="street-address" value={form.street} onChange={(e) => setF({ street: e.target.value })} />
                    <label htmlFor="street">Ulica (opcjonalnie)</label>
                  </div>
                </div>
                <p className="qlabel">Zdjęcia i opis</p>
                <div
                  className={'upl' + (over ? ' over' : '')}
                  id="drop"
                  onDragOver={(e) => {
                    e.preventDefault();
                    setOver(true);
                  }}
                  onDragEnter={(e) => {
                    e.preventDefault();
                    setOver(true);
                  }}
                  onDragLeave={(e) => {
                    e.preventDefault();
                    setOver(false);
                  }}
                  onDrop={(e) => {
                    e.preventDefault();
                    setOver(false);
                    addFiles(e.dataTransfer.files);
                  }}
                >
                  <label className="upl-add" htmlFor="files" style={{ display: S.photos.length >= 6 ? 'none' : '' }}>
                    <span className="ci">
                      <svg viewBox="0 0 24 24" fill="none" strokeWidth="2.2" strokeLinecap="round">
                        <path d="M12 5v14M5 12h14" />
                      </svg>
                    </span>
                    <b>Dodaj zdjęcia</b>
                    <small>lub przeciągnij tutaj</small>
                  </label>
                  <input
                    type="file"
                    id="files"
                    accept="image/*"
                    multiple
                    hidden
                    onChange={(e) => {
                      if (e.target.files) addFiles(e.target.files);
                      e.target.value = '';
                    }}
                  />
                  {S.photos.map((p, i) => (
                    <div className="upl-ph" key={i}>
                      <img src={p} alt={`Zdjęcie ${i + 1}`} />
                      <button type="button" data-i={i} aria-label="Usuń zdjęcie" onClick={() => set({ photos: S.photos.filter((_, j) => j !== i) })}>
                        ×
                      </button>
                    </div>
                  ))}
                </div>
                <div className="upl-meta">
                  <span>Zdjęcia pomieszczeń, instalacji, inspiracji</span>
                  <span id="phCount">{S.photos.length} / 6</span>
                </div>
                <div className="field" style={{ marginTop: '12px' }}>
                  <textarea id="desc" placeholder=" " value={form.desc} onChange={(e) => setF({ desc: e.target.value })}></textarea>
                  <label htmlFor="desc">Co chcesz zmienić? (opcjonalnie)</label>
                </div>
              </div>

              <div className={'pane' + (step === 5 ? ' on' : '')} data-step="5">
                <p className="qnum">Krok 5 z 5</p>
                <h2>Umów oględziny</h2>
                <p className="h">Wybierz dogodny termin — potwierdzimy go SMS-em.</p>
                <div className="book">
                  <div className="calx">
                    <div className="calx-h">
                      <b id="calTitle">{db ? cap(calM.toLocaleDateString('pl-PL', { month: 'long', year: 'numeric' })) : '—'}</b>
                      <div className="nb">
                        <button
                          type="button"
                          id="calPrev"
                          aria-label="Poprzedni miesiąc"
                          disabled={cy === today.getFullYear() && cm === today.getMonth()}
                          onClick={() => moveCal(-1)}
                        >
                          <svg viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M7.5 2 3.5 6l4 4" />
                          </svg>
                        </button>
                        <button
                          type="button"
                          id="calNext"
                          aria-label="Następny miesiąc"
                          disabled={new Date(cy, cm + 1, 1) > horizon}
                          onClick={() => moveCal(1)}
                        >
                          <svg viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M4.5 2l4 4-4 4" />
                          </svg>
                        </button>
                      </div>
                    </div>
                    <div className="calx-dow">
                      {['Pn', 'Wt', 'Śr', 'Cz', 'Pt', 'So', 'Nd'].map((d) => (
                        <span key={d}>{d}</span>
                      ))}
                    </div>
                    <div className={'calx-grid' + (calDir ? (calDir > 0 ? ' slide-l' : ' slide-r') : '')} id="calGrid" ref={gridRef} key={`${cy}-${cm}`}>
                      {db && Array.from({ length: calOff }, (_, i) => <span key={'e' + i} className="cd empty"></span>)}
                      {db &&
                        Array.from({ length: calN }, (_, i) => {
                          const dt = new Date(cy, cm, i + 1),
                            av = timesFor(dt).length > 0;
                          return (
                            <button
                              type="button"
                              key={i}
                              className={`cd ${av ? 'av' : ''} ${+dt === +today ? 'today' : ''} ${selD && +dt === +selD ? 'sel' : ''}`}
                              data-d={+dt}
                              disabled={!av}
                              tabIndex={av ? undefined : -1}
                              aria-label={dt.toLocaleDateString('pl-PL', { weekday: 'long', day: 'numeric', month: 'long' })}
                              onClick={() => av && pickDay(dt)}
                            >
                              {i + 1}
                            </button>
                          );
                        })}
                    </div>
                  </div>
                  <div className="slots">
                    <span className="st">Godzina oględzin</span>
                    <b className="sd" id="slotDay">
                      {selD ? cap(selD.toLocaleDateString('pl-PL', { weekday: 'long', day: 'numeric', month: 'long' })) : 'Wybierz dzień'}
                    </b>
                    <div className="slot-list" id="times">
                      {selD &&
                        timesFor(selD).map((t, i) => {
                          const iso = t.toISOString();
                          return (
                            <button
                              type="button"
                              key={iso}
                              className={'slot' + (S.slot === iso ? ' on' : '') + (picked ? ' picked' : '')}
                              data-t={iso}
                              style={{ animationDelay: `${i * 60}ms` }}
                              onClick={() => pickSlot(iso)}
                            >
                              {fmtTime(t)}
                              <small>{t.getHours() < 12 ? 'rano' : t.getHours() < 17 ? 'po południu' : 'wieczorem'}</small>
                            </button>
                          );
                        })}
                    </div>
                    <p className="empty-s" id="slotEmpty" style={{ display: selD ? 'none' : '' }}>
                      Kropka oznacza dni z wolnymi terminami. Oględziny trwają ok. 45 minut.
                    </p>
                    <div className="slot-pick" id="slotPick">
                      {slotPick}
                    </div>
                  </div>
                </div>
                <button type="button" className={'alt-call' + (S.noSlot ? ' on' : '')} id="noSlot" onClick={toggleNoSlot}>
                  <i></i>Wolę, żebyście zadzwonili i ustalili termin
                </button>
                <p className="qlabel">Dane kontaktowe</p>
                <div className="grid2">
                  <div className="field" id="fName">
                    <input id="name" placeholder=" " autoComplete="name" value={form.name} onChange={(e) => setF({ name: e.target.value })} />
                    <label htmlFor="name">Imię i nazwisko</label>
                  </div>
                  <div className={'field' + (phoneErr ? ' err' : '')} id="fPhone">
                    <input id="phone" placeholder=" " inputMode="tel" autoComplete="tel" value={form.phone} onChange={(e) => setF({ phone: e.target.value })} />
                    <label htmlFor="phone">Telefon</label>
                  </div>
                </div>
                <div className="field" style={{ marginTop: '10px' }}>
                  <input id="email" placeholder=" " type="email" autoComplete="email" value={form.email} onChange={(e) => setF({ email: e.target.value })} />
                  <label htmlFor="email">E-mail (opcjonalnie — wyślemy kosztorys)</label>
                </div>
                <label className="consent">
                  <input type="checkbox" id="rodo" checked={form.rodo} onChange={(e) => setF({ rodo: e.target.checked })} /> Zgadzam się na kontakt w sprawie
                  wyceny i przetwarzanie danych w tym celu przez UKAL Remonty.
                </label>
              </div>

              <div className={'pane' + (step === 6 ? ' on' : '')} data-step="6">
                <div className="done2" id="done">
                  <div className="bloom"></div>
                  <svg className="mark" viewBox="0 0 84 84">
                    <defs>
                      <linearGradient id="okg" x1="0" y1="0" x2="1" y2="1">
                        <stop stopColor="#8db8ff" />
                        <stop offset="1" stopColor="#cfe0ff" />
                      </linearGradient>
                    </defs>
                    <circle className="ring" cx="42" cy="42" r="40" />
                    <path className="tick" d="M28 43l9.5 9.5L57 33" />
                  </svg>
                  <h3 className="st s1">Dziękujemy. Mamy to.</h3>
                  <p className="st s2" id="doneText">
                    {!done ? (
                      'Potwierdzenie wyślemy SMS-em.'
                    ) : done.slot ? (
                      <>
                        Potwierdzenie oględzin wyślemy SMS-em na numer <span style={{ whiteSpace: 'nowrap' }}>{done.phone}</span>.
                      </>
                    ) : (
                      <>
                        Oddzwonimy na numer <span style={{ whiteSpace: 'nowrap' }}>{done.phone}</span>, żeby ustalić termin oględzin.
                      </>
                    )}
                  </p>
                  <div className="ticket st s3">
                    <div>
                      <small>Numer zgłoszenia</small>
                      <b id="tId">{done?.id || '—'}</b>
                    </div>
                    <div>
                      <small>Oględziny</small>
                      <b id="tSlot">
                        {!done
                          ? '—'
                          : done.slot
                            ? fmtDate(done.slot, { weekday: 'short', day: 'numeric', month: 'short' }) + ', ' + fmtTime(done.slot)
                            : 'Zadzwonimy'}
                      </b>
                    </div>
                    <div>
                      <small>Wycena orientacyjna</small>
                      <b id="tEst">{done?.est ? `${Math.round(done.est.min / 1000)}–${Math.round(done.est.max / 1000)} tys. zł` : '—'}</b>
                    </div>
                  </div>
                  <label className="notif-opt st s4">
                    <div>
                      <b>Powiadomienia o postępie</b>
                      <span>Kod do panelu klienta i informacje o każdym etapie — SMS i e-mail.</span>
                    </div>
                    <input type="checkbox" className="tgl" id="notifOn" checked={notifOn} onChange={(e) => toggleNotif(e.target.checked)} />
                  </label>
                  <div className="cal-add st s5">
                    <button type="button" className="btn" id="ics" style={{ display: done && !done.slot ? 'none' : '' }} onClick={downloadIcs}>
                      Dodaj oględziny do kalendarza
                    </button>
                    <Link className="btn ghost-b" href="/">
                      Wróć na stronę
                    </Link>
                  </div>
                </div>
              </div>

              <div className="err-msg" id="err" role="alert" style={{ display: done ? 'none' : undefined }}>
                {err}
              </div>
              <div className="nav-btns" id="navBtns" style={{ display: done ? 'none' : undefined }}>
                <button type="button" className="ghost" id="back" hidden={step === 1} onClick={() => go(step - 1, true)}>
                  ‹ Wstecz
                </button>
                <div className="mprice" id="mprice">
                  Wycena<b>{est ? `${Math.round(est.min / 1000)}–${Math.round(est.max / 1000)} tys. zł` : '—'}</b>
                </div>
                <span className="kb-hint" id="kbh" style={{ visibility: step === TOTAL ? 'hidden' : undefined }}>
                  <kbd>Enter</kbd> dalej
                </span>
                <button type="button" className="btn" id="nextBtn" disabled={step < 5 && !valid(step)} onClick={next}>
                  {step === TOTAL ? 'Wyślij i umów oględziny' : 'Dalej'}
                </button>
              </div>
            </form>

            <aside className="live glass" aria-live="polite">
              <div className="plan-wrap">
                <div className="lbl">
                  <span>Twój zakres na planie</span>
                  <span id="planCnt">{n + (n === 1 ? ' praca' : n < 5 && n ? ' prace' : ' prac')}</span>
                </div>
                <Plan services={S.services} />
              </div>
              <div className="body">
                <small className="l">Wycena orientacyjna · robocizna netto</small>
                <div className="price-roll empty" id="price" ref={priceRef}>
                  Wybierz projekt, aby zobaczyć widełki
                </div>
                <div className="wk" id="weeks" style={{ fontSize: '14px', color: 'var(--text-2)' }}>
                  {est ? `Szacowany czas prac: ${est.weeks} ${est.weeks === 1 ? 'tydzień' : est.weeks < 5 ? 'tygodnie' : 'tygodni'}` : ''}
                </div>
                <div className="meter" id="meter">
                  {[0, 1, 2, 3, 4].map((i) => (
                    <i key={i} className={accN > i ? 'on' : undefined}></i>
                  ))}
                </div>
                <div className="meter-l">
                  <span>Dokładność wyceny</span>
                  <span id="meterL">{['—', 'orientacyjna', 'orientacyjna', 'dobra', 'bardzo dobra', 'po oględzinach: dokładna'][accN]}</span>
                </div>
                <dl id="sumList">
                  {rows.map((r) => (
                    <div key={r[0]}>
                      <dt>{r[0]}</dt>
                      <dd>{r[1]}</dd>
                    </div>
                  ))}
                </dl>
                <p className="note">Bez materiałów. Dokładny kosztorys przygotujemy po oględzinach — pozycja po pozycji, w Twoim panelu klienta.</p>
              </div>
            </aside>
          </div>
        </div>
      </section>
    </main>
  );
}
