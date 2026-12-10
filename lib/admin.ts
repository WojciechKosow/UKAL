/* Logika biznesowa panelu firmy — bez UI, żeby łatwo przenieść ją później do API. */
import type { DB, Lead, LeadStatus, PayPlan, Project, QuoteLine } from './types';
import { SERVICES } from './db';

export const DAY = 864e5;

export const ST: Record<LeadStatus, [string, string]> = {
  nowe: ['Nowe', 'amber'],
  ogledziny: ['Oględziny', 'blue'],
  kosztorys: ['Kosztorys wysłany', 'blue'],
  zaakceptowane: ['Zaakceptowane', 'green'],
  odrzucone: ['Odrzucone', 'gray'],
};
export const STATUSES = Object.keys(ST) as LeadStatus[];

export const TYPE: Record<string, string> = { lazienka: 'Łazienka pod klucz', mieszkanie: 'Całe mieszkanie', wybrane: 'Wybrane prace' };

export const svcName = (id: string) => (SERVICES.find((s) => s.id === id) || { short: id }).short;
export const projPct = (p: Project) => Math.round(p.stages.reduce((a, s) => a + s.p, 0) / p.stages.length);

export const rel = (s: string | number) => {
  const d = Math.round((new Date(s).setHours(0, 0, 0, 0) - new Date().setHours(0, 0, 0, 0)) / DAY);
  return d === 0 ? 'dziś' : d === 1 ? 'jutro' : d === -1 ? 'wczoraj' : d > 1 ? `za ${d} dni` : `${-d} dni temu`;
};
export const ago = (s: string) => {
  const m = (Date.now() - +new Date(s)) / 6e4;
  return m < 60 ? Math.max(1, Math.round(m)) + ' min temu' : m < 1440 ? Math.round(m / 60) + ' h temu' : Math.round(m / 1440) + ' dni temu';
};

export const DEFAULT_PAY: PayPlan = [
  ['Zaliczka na start', 30],
  ['Transza II — po instalacjach', 30],
  ['Transza III — po płytkach', 30],
  ['Rozliczenie po odbiorze', 10],
];

/** Domyślne pozycje kosztorysu wyliczone z cennika i zakresu zapytania. */
export function defaultLines(db: DB, l: Lead): QuoteLine[] {
  const P = db.pricing,
    a = l.area || 10,
    lines: QuoteLine[] = [];
  const add = (g: string, n: string, u: string, q: number, c: number) => lines.push({ g, n, u, q: Math.round(q * 10) / 10, c: Math.round(c) });
  const k = (P.std[l.standard] || 1) * (P.cond[l.cond] || 1);
  l.services.forEach((s) => {
    if (s === 'lazienka') {
      for (let b = 0; b < Math.max(1, l.baths || 1); b++) {
        const g = 'Łazienka' + (l.baths > 1 ? ' ' + (b + 1) : '');
        if (l.cond === 'wtorny') add(g, 'Demontaż i skucie płytek, wywóz gruzu', 'kpl', 1, 1800 * k);
        add(g, 'Hydroizolacja (natrysk, posadzka)', 'm²', 8, 95);
        add(g, 'Układanie płytek ściennych i podłogowych', 'm²', l.type === 'lazienka' ? a * 3.6 : 22, 165 * k);
        add(g, 'Stelaż WC podwieszanego z zabudową', 'szt.', 1, 950);
        add(g, 'Biały montaż (WC, umywalka, baterie, kabina)', 'kpl', 1, 2200 * k);
        add(g, 'Oświetlenie i wentylacja', 'kpl', 1, 900 * k);
      }
    } else if (s === 'gladzie') {
      add('Ściany i sufity', 'Gruntowanie i gładź gipsowa', 'm²', a * 3.2, (P.gladzie / 3.2) * 0.6 * k);
      add('Ściany i sufity', 'Malowanie dwukrotne', 'm²', a * 3.2, (P.gladzie / 3.2) * 0.4 * k);
    } else if (s === 'plytki') add('Płytki', 'Układanie płytek (kuchnia, przedpokój)', 'm²', a * 0.3, P.plytki * 1.5 * k);
    else if (s === 'panele') {
      add('Podłogi', 'Wyrównanie podłoża', 'm²', a * 0.7, 25 * k);
      add('Podłogi', 'Panele / LVT z listwami', 'm²', a * 0.7, (P.panele - 15) * k);
    } else if (s === 'gk') add('Zabudowy GK', 'Sufit podwieszany z profilem LED', 'm²', a * 0.35, P.gk * 2.8 * k);
    else if (s === 'drzwi') add('Stolarka', 'Montaż drzwi wewnętrznych z ościeżnicą', 'szt.', Math.max(1, Math.round(a / 14)), P.drzwi);
    else if (s === 'elektryka') {
      add('Instalacje', 'Instalacja elektryczna — punkty', 'pkt', Math.round(a * 0.6), 110 * k);
      add('Instalacje', 'Rozdzielnica z zabezpieczeniami', 'kpl', 1, 1400);
    } else if (s === 'hydraulika') add('Instalacje', 'Instalacja wod-kan — punkty', 'pkt', Math.max(4, Math.round(a / 8)), 320 * k);
  });
  return lines;
}

/** Tworzy budowę z zaakceptowanego zapytania (albo zwraca istniejącą). */
export function createProject(db: DB, l: Lead): { project: Project; created: boolean } {
  const ex = db.projects.find((p) => p.leadId === l.id);
  if (ex) return { project: ex, created: false };
  const n = Math.max(...db.projects.map((p) => +p.id.split('-')[1])) + 1;
  const total = l.quote?.total || l.estimate?.max || 0;
  const st = new Date(db.settings.nextStart);
  const sched: PayPlan = l.quote?.pay || [
    ['Zaliczka na start', 30],
    ['Transza II', 30],
    ['Transza III', 30],
    ['Rozliczenie końcowe', 10],
  ];
  const p: Project = {
    id: 'P-0' + n,
    leadId: l.id,
    client: l.name,
    address: l.location,
    crew: 'Ekipa B',
    lead: '—',
    start: st.toISOString(),
    end: new Date(+st + (l.estimate?.weeks || 2) * 7 * DAY).toISOString(),
    title: `${TYPE[l.type]} ${l.area} m²`,
    code: l.name.slice(0, 3).toUpperCase() + '-' + Math.floor(1000 + Math.random() * 9000),
    value: total,
    stages: [
      { n: 'Przygotowanie i demontaż', p: 0 },
      { n: 'Instalacje', p: 0 },
      { n: 'Wykończenie', p: 0 },
      { n: 'Odbiór', p: 0 },
    ],
    diary: [],
    extras: [],
    payments: sched.map((s, i) => ({
      n: s[0],
      pct: s[1],
      amt: Math.round((total * s[1]) / 100),
      due: new Date(+st + i * 10 * DAY).toISOString(),
      status: i === 0 ? 'due' : 'future',
    })),
    docs: ['Kosztorys (zaakceptowany)'],
  };
  db.projects.push(p);
  return { project: p, created: true };
}
