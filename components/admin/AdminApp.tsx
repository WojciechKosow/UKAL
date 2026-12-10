'use client';
import { createContext, useCallback, useContext, useEffect, useReducer, useRef, useState, type ReactNode } from 'react';
import { UKAL_KEY, ukalLoad, ukalSave } from '@/lib/db';
import { replayClass } from '@/lib/format';
import { toast } from '@/lib/toast';
import type { DB, GalleryItem } from '@/lib/types';
import Toast from '@/components/Toast';
import { Icon } from './ui';
import Pulpit from './Pulpit';
import Zapytania from './Zapytania';
import Kosztorys from './Kosztorys';
import Harmonogram from './Harmonogram';
import Budowy from './Budowy';
import Realizacje from './Realizacje';
import Cennik from './Cennik';
import LeadDrawer from './LeadDrawer';
import GalleryForm from './GalleryForm';

const MENU: [string, string, string][] = [
  ['pulpit', 'Pulpit', 'home'],
  ['zapytania', 'Zapytania', 'inbox'],
  ['kosztorys', 'Kosztorys', 'doc'],
  ['harmonogram', 'Harmonogram', 'cal'],
  ['budowy', 'Budowy', 'hammer'],
  ['realizacje', 'Realizacje', 'img'],
  ['cennik', 'Cennik', 'tag'],
];

type Drawer = { kind: 'lead'; id: string; edit?: boolean } | { kind: 'gallery'; item: GalleryItem | null; files?: File[]; n: number };

interface Ctx {
  db: DB;
  /** Zapisuje bieżącą bazę i odświeża widok. */
  commit: () => boolean;
  /** Wczytuje bazę z magazynu (np. po resecie). */
  replace: (d: DB) => void;
  go: (hash: string) => void;
  openLead: (id: string, edit?: boolean) => void;
  openGallery: (item: GalleryItem | null, files?: File[]) => void;
  closeDrawer: () => void;
  shakeDrawer: () => void;
  ui: UiState;
  setUi: (p: Partial<UiState>) => void;
}
interface UiState {
  q: string;
  src: string;
  weeks: number;
  gCat: string;
}
const AdminCtx = createContext<Ctx>(null as unknown as Ctx);
export const useAdmin = () => useContext(AdminCtx);

const parseHash = () => {
  const h = (typeof location !== 'undefined' && location.hash.slice(1)) || 'pulpit';
  let [r, arg] = h.split('/');
  if (!MENU.find((m) => m[0] === r)) r = 'pulpit';
  return { r, arg: arg || null };
};

export default function AdminApp() {
  const dbRef = useRef<DB | null>(null);
  const [, bump] = useReducer((x: number) => x + 1, 0);
  const [route, setRoute] = useState({ r: 'pulpit', arg: null as string | null, n: 0 });
  const [budId, setBudId] = useState<string | null>(null);
  const [quoteLead, setQuoteLead] = useState<string | null>(null);
  const [drawer, setDrawer] = useState<Drawer | null>(null);
  const [dOn, setDOn] = useState(false);
  const [wide, setWide] = useState(false);
  const [ui, setUiState] = useState<UiState>({ q: '', src: '', weeks: 6, gCat: '' });
  const drawerRef = useRef<HTMLElement>(null);
  const wideT = useRef<ReturnType<typeof setTimeout>>(undefined);

  const closeDrawer = useCallback(() => {
    setDOn(false);
    clearTimeout(wideT.current);
    wideT.current = setTimeout(() => setWide(false), 500);
  }, []);

  const applyRoute = useCallback(() => {
    dbRef.current = ukalLoad();
    closeDrawer();
    const { r, arg } = parseHash();
    if (r === 'budowy') setBudId(arg);
    if (r === 'kosztorys' && arg) setQuoteLead(arg);
    setRoute((x) => ({ r, arg, n: x.n + 1 }));
    scrollTo(0, 0);
  }, [closeDrawer]);

  useEffect(() => {
    applyRoute();
    const onHash = () => applyRoute();
    const onStorage = (e: StorageEvent) => {
      if (e.key === UKAL_KEY) {
        applyRoute();
        toast('Nowe dane — odświeżono widok');
      }
    };
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && closeDrawer();
    addEventListener('hashchange', onHash);
    addEventListener('storage', onStorage);
    addEventListener('keydown', onKey);
    return () => {
      removeEventListener('hashchange', onHash);
      removeEventListener('storage', onStorage);
      removeEventListener('keydown', onKey);
    };
  }, [applyRoute, closeDrawer]);

  const db = dbRef.current;
  const ctx: Ctx | null = db && {
    db,
    commit: () => {
      const ok = ukalSave(db);
      bump();
      return ok;
    },
    replace: (d) => {
      dbRef.current = d;
      bump();
    },
    go: (h) => {
      location.hash = h;
    },
    openLead: (id, edit) => {
      setDrawer({ kind: 'lead', id, edit });
      setDOn(true);
    },
    openGallery: (item, files) => {
      clearTimeout(wideT.current);
      setWide(true);
      setDrawer((d) => ({ kind: 'gallery', item, files, n: (d && d.kind === 'gallery' ? d.n : 0) + 1 }));
      setDOn(true);
      if (drawerRef.current) drawerRef.current.scrollTop = 0;
    },
    closeDrawer,
    shakeDrawer: () => replayClass(drawerRef.current, 'shake'),
    ui,
    setUi: (p) => setUiState((u) => ({ ...u, ...p })),
  };

  const newCount = db ? db.leads.filter((l) => l.status === 'nowe').length : 0;
  const views: Record<string, () => ReactNode> = {
    pulpit: () => <Pulpit />,
    zapytania: () => <Zapytania />,
    kosztorys: () => <Kosztorys leadId={quoteLead} />,
    harmonogram: () => <Harmonogram />,
    budowy: () => <Budowy id={budId} />,
    realizacje: () => <Realizacje />,
    cennik: () => <Cennik />,
  };

  return (
    <>
      <div className="app">
        <aside className="side">
          <a className="brand" href="/">
            <svg viewBox="0 0 24 24" fill="none">
              <path d="M3 11.2 12 4l9 7.2" stroke="url(#g)" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M6.5 10.5V19h11v-8.5" stroke="#f5f5f7" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              <defs>
                <linearGradient id="g" x1="3" y1="4" x2="21" y2="11">
                  <stop stopColor="#ffd7a3" />
                  <stop offset="1" stopColor="#8fa8ff" />
                </linearGradient>
              </defs>
            </svg>
            <b>UKAL</b>
            <span>Panel firmy</span>
          </a>
          <nav id="menu">
            {MENU.map(([k, l, i]) => (
              <a key={k} href={'#' + k} className={`${route.r === k ? 'on' : ''} ${k === 'cennik' || k === 'realizacje' ? 'opt' : ''}`}>
                <Icon k={i} />
                <span>{l}</span>
                {k === 'zapytania' && newCount > 0 && <span className="cnt">{newCount}</span>}
              </a>
            ))}
          </nav>
          <div className="sep"></div>
          <div className="foot">
            <b>Tryb demo</b>Dane zapisują się w przeglądarce. Zgłoszenia z <a href="/wycena">formularza</a> pojawiają się tu od razu.
          </div>
        </aside>

        <main className="main">
          {ctx && (
            <AdminCtx.Provider value={ctx}>
              <section className="view on" id={'v-' + route.r} key={route.n}>
                {views[route.r]()}
              </section>
            </AdminCtx.Provider>
          )}
        </main>
      </div>

      <div className={'scrim' + (dOn ? ' on' : '')} id="scrim" onClick={closeDrawer}></div>
      <aside className={'drawer' + (wide ? ' wide' : '') + (dOn ? ' on' : '')} id="drawer" ref={drawerRef}>
        <button className="x" id="dx" onClick={closeDrawer}>
          ×
        </button>
        <div id="dBody">
          {ctx && drawer && (
            <AdminCtx.Provider value={ctx}>
              {drawer.kind === 'lead' ? (
                <LeadDrawer key={drawer.id + String(drawer.edit)} id={drawer.id} edit={drawer.edit} />
              ) : (
                <GalleryForm key={drawer.n} item={drawer.item} files={drawer.files} />
              )}
            </AdminCtx.Provider>
          )}
        </div>
      </aside>
      <Toast duration={2800} />
    </>
  );
}
