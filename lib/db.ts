/* ── UKAL shared demo data layer (localStorage) ───────────────────────────
   Wspólna "baza" dla strony, panelu admina i panelu klienta.
   W wersji produkcyjnej podmieniamy na API (np. Route Handlers w app/api/*):
   ukalLoad/ukalSave to jedyne miejsca, które dotykają magazynu danych. */
import type { DB, EstimateInput, Estimate, GalleryCat, GalleryItem, Pricing, Project, Service, ServiceId } from './types';

export const UKAL_KEY = 'ukal_db_v1';

export const SERVICES: Service[] = [
  { id: 'lazienka', name: 'Łazienka od A do Z', short: 'Łazienka', unit: 'szt.' },
  { id: 'gladzie', name: 'Gładzie i malowanie', short: 'Gładzie', unit: 'm²' },
  { id: 'plytki', name: 'Układanie płytek', short: 'Płytki', unit: 'm²' },
  { id: 'panele', name: 'Panele i LVT', short: 'Podłogi', unit: 'm²' },
  { id: 'gk', name: 'Zabudowy GK i sufity LED', short: 'GK', unit: 'm²' },
  { id: 'drzwi', name: 'Montaż drzwi', short: 'Drzwi', unit: 'szt.' },
  { id: 'elektryka', name: 'Instalacja elektryczna', short: 'Elektryka', unit: 'm²' },
  { id: 'hydraulika', name: 'Instalacja hydrauliczna', short: 'Hydraulika', unit: 'm²' },
];

export const GALLERY_CATS: Record<GalleryCat, string> = {
  laz: 'Łazienki',
  salon: 'Salony',
  kuch: 'Kuchnie i przedpokoje',
  syp: 'Sypialnie',
  gk: 'Zabudowy',
};

const DAY = 864e5;

function ukalSeed(): DB {
  const dstr = (off: number, h: number, m?: number) => {
    const x = new Date(Date.now() + off * DAY);
    x.setHours(h, m || 0, 0, 0);
    return x.toISOString();
  };
  return {
    v: 1,
    pricing: {
      // orientacyjna robocizna netto — edytowalne w panelu (Cennik)
      lazienka: 16000,
      gladzie: 110,
      plytki: 75,
      panele: 55,
      gk: 50,
      drzwi: 380,
      elektryka: 85,
      hydraulika: 60,
      std: { odswiezenie: 0.8, standard: 1, premium: 1.3 },
      cond: { deweloperski: 0.9, wtorny: 1.15 },
      spread: 0.12,
      weekly: 9500,
    },
    settings: {
      nextStart: dstr(58, 8),
      crews: ['Ekipa A', 'Ekipa B', 'Elektryk', 'Hydraulik'],
      slotTimes: ['07:30', '16:30', '18:00'],
      satTimes: ['09:00', '11:00'],
      phone: '577 067 956',
    },
    leads: [
      {
        id: 'UK-0142',
        created: dstr(-0.2, 9, 12),
        name: 'Marta Kowalczyk',
        phone: '601 224 918',
        email: 'marta.k@gmail.com',
        type: 'lazienka',
        area: 6,
        baths: 1,
        services: ['lazienka', 'elektryka'],
        standard: 'premium',
        cond: 'wtorny',
        materials: 'firma',
        when: '1-3',
        location: 'Łódź, Widzew',
        budget: '30-50',
        desc: 'Łazienka w bloku z lat 80. Chcemy czarne płytki wielkoformatowe i wannę zamienić na prysznic walk-in.',
        photos: ['/assets/img/bath_wide_s.webp'],
        slot: dstr(2, 16, 30),
        status: 'ogledziny',
        estimate: { min: 19400, max: 24700, weeks: 3 },
        source: 'formularz',
      },
      {
        id: 'UK-0141',
        created: dstr(-1, 18, 40),
        name: 'Paweł Nowicki',
        phone: '512 880 301',
        email: '',
        type: 'mieszkanie',
        area: 54,
        baths: 1,
        services: ['lazienka', 'gladzie', 'panele', 'drzwi', 'elektryka', 'gk'],
        standard: 'standard',
        cond: 'deweloperski',
        materials: 'wspolnie',
        when: '3-6',
        location: 'Łódź, Bałuty',
        budget: '',
        desc: 'Mieszkanie od dewelopera, odbiór kluczy w lutym.',
        photos: [],
        slot: null,
        status: 'nowe',
        estimate: { min: 41800, max: 53200, weeks: 6 },
        source: 'formularz',
      },
      {
        id: 'UK-0139',
        created: dstr(-3, 11, 5),
        name: 'Agnieszka i Tomasz Wrona',
        phone: '698 101 557',
        email: 'wrona.at@wp.pl',
        type: 'mieszkanie',
        area: 72,
        baths: 1,
        services: ['lazienka', 'gladzie', 'plytki', 'panele', 'gk', 'drzwi', 'elektryka', 'hydraulika'],
        standard: 'premium',
        cond: 'wtorny',
        materials: 'firma',
        when: '1-3',
        location: 'Łódź, Polesie',
        budget: '100+',
        desc: 'Kompleksowy remont 3 pokoi. Salon z sufitem podwieszanym i linią LED.',
        photos: ['/assets/img/living_marble_s.webp'],
        slot: dstr(-1, 17, 0),
        status: 'kosztorys',
        estimate: { min: 92500, max: 117700, weeks: 12 },
        source: 'formularz',
        quote: { total: 0, sent: dstr(-1, 20, 0) },
      },
      {
        id: 'UK-0137',
        created: dstr(-6, 8, 0),
        name: 'Krzysztof Zieliński',
        phone: '790 455 120',
        email: '',
        type: 'wybrane',
        area: 40,
        baths: 0,
        services: ['gladzie', 'panele'],
        standard: 'standard',
        cond: 'wtorny',
        materials: 'klient',
        when: 'asap',
        location: 'Zgierz',
        budget: '10-30',
        desc: 'Odświeżenie 2 pokoi przed wynajmem.',
        photos: [],
        slot: dstr(-4, 16, 30),
        status: 'zaakceptowane',
        estimate: { min: 5900, max: 7500, weeks: 1 },
        source: 'telefon',
        quote: { total: 0, sent: dstr(-3, 9, 0) },
      },
      {
        id: 'UK-0134',
        created: dstr(-10, 13, 0),
        name: 'Ewa Michalak',
        phone: '503 776 004',
        email: '',
        type: 'lazienka',
        area: 4,
        baths: 1,
        services: ['lazienka'],
        standard: 'odswiezenie',
        cond: 'wtorny',
        materials: 'klient',
        when: 'elastycznie',
        location: 'Pabianice',
        budget: '10-30',
        desc: 'Mała łazienka, tylko wymiana płytek.',
        photos: [],
        slot: null,
        status: 'odrzucone',
        estimate: { min: 12600, max: 16000, weeks: 2 },
        source: 'facebook',
      },
    ],
    projects: [
      {
        id: 'P-031',
        client: 'Anna i Michał Sobczak',
        address: 'ul. Piotrkowska (Śródmieście), Łódź',
        crew: 'Ekipa A',
        lead: 'Łukasz',
        start: dstr(-24, 8),
        end: dstr(18, 16),
        title: 'Mieszkanie 68 m² pod klucz',
        code: 'SOB-4821',
        value: 96400,
        stages: [
          { n: 'Demontaż i skucia', p: 100 },
          { n: 'Instalacje elektryczne i wodne', p: 100 },
          { n: 'Zabudowy GK i sufity', p: 100 },
          { n: 'Gładzie i gruntowanie', p: 80 },
          { n: 'Płytki i łazienka', p: 45 },
          { n: 'Podłogi i drzwi', p: 0 },
          { n: 'Biały montaż, malowanie, odbiór', p: 0 },
        ],
        diary: [
          {
            t: dstr(-0.3, 15, 10),
            who: 'Łukasz',
            text: 'Płytki wielkoformatowe 120×60 na ścianie za WC położone. Jutro wnęka prysznicowa i podświetlenie LED.',
            img: '/assets/img/bath_black_s.webp',
          },
          {
            t: dstr(-2, 14, 0),
            who: 'Łukasz',
            text: 'Sufit podwieszany w salonie gotowy, profil LED zamontowany. Proszę o decyzję co do barwy światła (3000K / 4000K).',
            img: '/assets/img/gk_s.webp',
          },
          { t: dstr(-5, 12, 30), who: 'Ekipa A', text: 'Zakończone instalacje elektryczne — 34 punkty, protokół pomiarów w dokumentach.', img: null },
          { t: dstr(-9, 9, 0), who: 'Łukasz', text: 'Skucia zakończone, gruz wywieziony. Zaczynamy hydraulikę.', img: null },
        ],
        extras: [
          {
            id: 'A-07',
            title: 'Przeniesienie punktu wodnego pod umywalkę wolnostojącą',
            price: 650,
            status: 'pending',
            created: dstr(-0.4, 16, 0),
            note: 'Wymaga skucia 40 cm posadzki. Bez tej zmiany umywalka nie stanie na środku ściany.',
          },
          { id: 'A-06', title: 'Dodatkowa wnęka z oświetleniem LED w kabinie', price: 900, status: 'accepted', created: dstr(-6, 10, 0), note: '' },
        ],
        payments: [
          { n: 'Zaliczka na start', pct: 30, amt: 28920, due: dstr(-26, 0), status: 'paid' },
          { n: 'Transza II — po instalacjach', pct: 30, amt: 28920, due: dstr(-4, 0), status: 'paid' },
          { n: 'Transza III — po płytkach', pct: 30, amt: 28920, due: dstr(9, 0), status: 'due' },
          { n: 'Rozliczenie końcowe po odbiorze', pct: 10, amt: 9640, due: dstr(19, 0), status: 'future' },
        ],
        docs: ['Kosztorys v3 (zaakceptowany)', 'Umowa o roboty wykończeniowe', 'Protokół pomiarów elektrycznych', 'Karta materiałów — płytki i armatura'],
        decisions: [
          {
            id: 'D-03',
            q: 'Barwa światła LED w suficie salonu',
            note: 'Potrzebujemy decyzji przed zamówieniem taśm.',
            opts: ['3000K — ciepła, przytulna', '4000K — neutralna, jak w dzień'],
            choice: null,
            due: dstr(2, 0),
          },
          { id: 'D-02', q: 'Kolor fugi w łazience', note: '', opts: ['Antracyt', 'Złota (epoksydowa)'], choice: 1, due: dstr(-6, 0) },
        ],
      },
      {
        id: 'P-032',
        client: 'Krzysztof Zieliński',
        address: 'Zgierz',
        crew: 'Ekipa B',
        lead: 'Kamil',
        start: dstr(3, 8),
        end: dstr(9, 16),
        title: 'Odświeżenie 2 pokoi',
        code: 'ZIE-1177',
        value: 6900,
        stages: [
          { n: 'Przygotowanie', p: 0 },
          { n: 'Gładzie i malowanie', p: 0 },
          { n: 'Podłogi', p: 0 },
          { n: 'Odbiór', p: 0 },
        ],
        diary: [],
        extras: [],
        payments: [
          { n: 'Zaliczka', pct: 30, amt: 2070, due: dstr(2, 0), status: 'due' },
          { n: 'Rozliczenie końcowe', pct: 70, amt: 4830, due: dstr(10, 0), status: 'future' },
        ],
        docs: ['Kosztorys v1'],
      },
      {
        id: 'P-029',
        client: 'Hanna Lis',
        address: 'Łódź, Retkinia',
        crew: 'Ekipa B',
        lead: 'Kamil',
        start: dstr(-20, 8),
        end: dstr(1, 16),
        title: 'Łazienka + przedpokój',
        code: 'LIS-3302',
        value: 31500,
        stages: [
          { n: 'Demontaż', p: 100 },
          { n: 'Instalacje', p: 100 },
          { n: 'Płytki', p: 100 },
          { n: 'Biały montaż', p: 90 },
          { n: 'Odbiór', p: 0 },
        ],
        diary: [],
        extras: [],
        payments: [
          { n: 'Zaliczka', pct: 30, amt: 9450, due: dstr(-22, 0), status: 'paid' },
          { n: 'Transza II', pct: 40, amt: 12600, due: dstr(-8, 0), status: 'overdue' },
          { n: 'Rozliczenie', pct: 30, amt: 9450, due: dstr(3, 0), status: 'future' },
        ],
        docs: ['Kosztorys v2'],
      },
    ],
    _fix: 1,
    calendar: [
      // dodatkowe blokady w harmonogramie
      { crew: 'Elektryk', title: 'Wrona — przegląd instalacji', start: dstr(5, 8), end: dstr(6, 16) },
      { crew: 'Hydraulik', title: 'P-031 — biały montaż', start: dstr(12, 8), end: dstr(13, 16) },
    ],
    gallery: [],
  };
}

function ukalFinalize(d: DB): DB {
  d.leads.forEach((l) => {
    l.estimate = ukalEstimate(l, d.pricing);
    if (l.quote && !l.quote.total && l.estimate) l.quote.total = Math.round((((l.estimate.min + l.estimate.max) / 2) * 1.08) / 100) * 100;
  });
  d.projects.forEach((p) => {
    p.decisions = p.decisions || [];
  });
  return d;
}

function ukalGallerySeed(): GalleryItem[] {
  const I = (n: string) => '/assets/img/' + n + '.webp';
  const g: [string[], GalleryCat, string, string, ServiceId[]][] = [
    [
      ['bath_black', 'bath_wide', 'bath_white', 'hall'],
      'laz',
      'Czarny marmur ze złotą żyłą i drewno',
      'Łódź',
      ['lazienka', 'plytki', 'elektryka', 'hydraulika', 'drzwi'],
    ],
    [['living_marble', 'living_back'], 'salon', 'Marmur wielkoformatowy i linia LED w suficie', 'Łódź', ['plytki', 'gk', 'gladzie', 'elektryka']],
    [['bath_swan', 'bath_gold'], 'laz', 'Złota armatura, lustra po sufit', '', ['lazienka', 'plytki', 'hydraulika']],
    [['kitchen'], 'kuch', 'Drewno, czerń i zabudowa AGD', '', ['plytki', 'elektryka']],
    [['living_lvt'], 'salon', 'Panele, ściana TV z podświetleniem', '', ['panele', 'gk', 'gladzie']],
    [['attic'], 'laz', 'Łazienka pod skosem z konturem LED', '', ['lazienka', 'gk', 'elektryka']],
    [['slats'], 'gk', 'Ażurowa ściana z lameli dzieląca strefy', '', ['gk']],
    [['bedroom_blue'], 'syp', 'Ukryta listwa LED nad karniszem', '', ['gladzie', 'panele', 'gk']],
    [['hall_white'], 'kuch', 'Drzwi, zabudowa i marmur na podłodze', '', ['drzwi', 'plytki']],
    [['gk'], 'gk', 'Sufit podwieszany z oświetleniem pośrednim', '', ['gk', 'elektryka']],
    [['bedroom_black'], 'syp', 'Ściana w głębokiej czerni, panele dąb', '', ['gladzie', 'panele']],
  ];
  return g.map((x, i) => ({
    id: 'G-' + String(i + 1).padStart(3, '0'),
    src: I(x[0][0]),
    photos: x[0].map(I),
    cat: x[1],
    title: x[2],
    place: x[3],
    area: '',
    weeks: '',
    services: x[4],
    desc: '',
    visible: true,
    featured: i < 5,
  }));
}

function ukalMigrate(d: DB): DB {
  if (!d.gallery || !d.gallery.some((g) => g.photos)) d.gallery = ukalGallerySeed();
  d.projects.forEach((p: Project) => {
    if (!p.phone) p.phone = p.id === 'P-031' ? '601 555 210' : p.id === 'P-032' ? '790 455 120' : '512 330 870';
    if (!p.email) p.email = p.id === 'P-031' ? 'sobczak.am@gmail.com' : '';
    if (!p.notify) p.notify = { sms: true, email: !!p.email, diary: true, extras: true, payments: true };
  });
  return d;
}

let saveErrorHandler: ((msg: string) => void) | null = null;
/** Pozwala UI (toast) reagować na brak miejsca w localStorage. */
export function onSaveError(fn: ((msg: string) => void) | null) {
  saveErrorHandler = fn;
}

export function ukalLoad(): DB {
  try {
    const d = JSON.parse(localStorage.getItem(UKAL_KEY) || 'null');
    if (d && d.v === 1) return ukalMigrate(d);
  } catch {}
  const d = ukalMigrate(ukalFinalize(ukalSeed()));
  ukalSave(d);
  return d;
}

export function ukalSave(d: DB): boolean {
  try {
    localStorage.setItem(UKAL_KEY, JSON.stringify(d));
    return true;
  } catch {
    saveErrorHandler?.('Brak miejsca w pamięci przeglądarki (demo) — usuń starsze zdjęcia');
    return false;
  }
}

export function ukalNotify(p: Project, kind: 'diary' | 'extras' | 'payments'): string {
  const n = p.notify || {};
  if (n[kind] === false) return '';
  const ch = [n.sms && 'SMS', n.email && p.email && 'e-mail'].filter(Boolean);
  return ch.length ? 'Klient powiadomiony: ' + ch.join(' + ') : '';
}

export function ukalReset(): DB {
  try {
    localStorage.removeItem(UKAL_KEY);
  } catch {}
  return ukalLoad();
}

export function ukalEstimate(f: EstimateInput, P: Pricing): Estimate | null {
  if (!f.services || !f.services.length) return null;
  let base = 0;
  const a = Math.max(+f.area || 0, 1);
  f.services.forEach((s) => {
    if (s === 'lazienka') base += P.lazienka * Math.max(f.baths || 1, 1) * (f.type === 'lazienka' ? Math.max(0.75, Math.min(1.5, (f.area || 5) / 5.5)) : 1);
    else if (s === 'drzwi') base += P.drzwi * Math.max(1, Math.round(a / 14));
    else if (s === 'plytki') base += P.plytki * a * 0.45;
    else if (f.type === 'lazienka') base += (P[s] || 0) * 6;
    else base += (P[s] || 0) * a;
  });
  base *= (P.std[f.standard] || 1) * (P.cond[f.cond] || 1);
  const r = (v: number) => Math.round(v / 100) * 100;
  return { min: r(base * (1 - P.spread)), max: r(base * (1 + P.spread)), weeks: Math.max(1, Math.ceil(base / P.weekly)) };
}

/** Kolejny numer w formacie PREFIX-0000 na podstawie istniejących id. */
export function nextId(ids: string[], prefix: string, pad = 4): string {
  const num = Math.max(...ids.map((id) => +id.split('-')[1])) + 1;
  return prefix + '-' + String(num).padStart(pad, '0');
}
