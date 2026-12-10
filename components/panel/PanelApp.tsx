'use client';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { UKAL_KEY, ukalLoad, ukalSave } from '@/lib/db';
import { fmtDate, fmtTime, ini, shrinkImage, zl } from '@/lib/format';
import { toast } from '@/lib/toast';
import type { DB, NotifyPrefs, Payment, PaymentStatus, Project } from '@/lib/types';
import Toast from '@/components/Toast';
import Login from './Login';

const pct = (p: Project) => Math.round(p.stages.reduce((a, s) => a + s.p, 0) / p.stages.length);
const ago = (s: string) => {
  const m = (Date.now() - +new Date(s)) / 6e4;
  return m < 60
    ? Math.max(1, Math.round(m)) + ' min temu'
    : m < 1440
      ? Math.round(m / 60) + ' h temu'
      : m < 2880
        ? 'wczoraj'
        : fmtDate(s, { day: 'numeric', month: 'short' });
};
const CHK = (
  <svg viewBox="0 0 24 24" fill="none" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
    <path d="M5 12.5l4.5 4.5L19 7.5" />
  </svg>
);
const PI: Record<PaymentStatus, [string, string, ReactNode, string]> = {
  paid: ['var(--green)', 'rgba(95,211,154,.14)', <path key="p" d="M5 12.5l4.5 4.5L19 7.5" />, 'Opłacona'],
  due: ['var(--amber)', 'rgba(255,184,102,.14)', <path key="p" d="M12 7v5l3 2" />, 'Do zapłaty'],
  overdue: ['var(--red)', 'rgba(255,123,112,.14)', <path key="p" d="M12 7v6M12 17h.01" />, 'Po terminie'],
  future: ['var(--t3)', 'rgba(255,255,255,.06)', <circle key="p" cx="12" cy="12" r="3" />, 'Później'],
};
const PHONE_ICON = (
  <path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z" />
);
const TABS: [string, string][] = [
  ['postep', 'Postęp'],
  ['dziennik', 'Dziennik'],
  ['platnosci', 'Płatności'],
  ['dokumenty', 'Dokumenty'],
];

type Sheet = { kind: 'ask'; id: string } | { kind: 'notif' } | { kind: 'pay'; i: number };

export default function PanelApp() {
  const [db, setDb] = useState<DB | null>(null);
  const [pid, setPid] = useState<string | null>(null);
  const [ready, setReady] = useState(false);
  const [first, setFirst] = useState(0);

  useEffect(() => {
    const d = ukalLoad();
    let id = new URLSearchParams(location.search).get('p');
    try {
      id = id || sessionStorage.getItem('ukal_p');
    } catch {}
    setDb(d);
    setPid(id);
    setReady(true);
    if (id && d.projects.find((x) => x.id === id)) setFirst((f) => f + 1);
    const onStorage = (e: StorageEvent) => {
      if (e.key === UKAL_KEY) setDb(ukalLoad());
    };
    addEventListener('storage', onStorage);
    return () => removeEventListener('storage', onStorage);
  }, []);

  const p = db && pid ? db.projects.find((x) => x.id === pid) : undefined;

  return (
    <>
      <Login
        db={db}
        hidden={!ready || !!p}
        onLogin={(pp) => {
          try {
            sessionStorage.setItem('ukal_p', pp.id);
          } catch {}
          setDb(ukalLoad());
          setPid(pp.id);
          setFirst((f) => f + 1);
        }}
      />
      {ready && p && db ? (
        <Portal
          key={p.id}
          p={p}
          first={first}
          save={() => {
            ukalSave(db);
            setDb({ ...db });
          }}
          reload={() => setDb(ukalLoad())}
        />
      ) : (
        <div id="appV" className="hidden"></div>
      )}
      <Toast duration={2600} />
    </>
  );
}

function Portal({ p, first, save, reload }: { p: Project; first: number; save: () => void; reload: () => void }) {
  const [tab, setTab] = useState('postep');
  const [sheet, setSheet] = useState<Sheet | null>(null);
  const [sheetOn, setSheetOn] = useState(false);
  const [sheetN, setSheetN] = useState(0);
  const [lb, setLb] = useState<string | null>(null);
  const [decSel, setDecSel] = useState<Record<string, number>>({});
  const [cTxt, setCTxt] = useState('');
  const [cImg, setCImg] = useState<string | null>(null);
  const pc = pct(p);

  /* pierścień postępu: animacja przy pierwszym wejściu */
  const [ringOff, setRingOff] = useState(276.5);
  const [ringN, setRingN] = useState(0);
  const firstSeen = useRef(-1);
  useEffect(() => {
    if (firstSeen.current !== first) {
      firstSeen.current = first;
      const t = setTimeout(() => setRingOff(276.5 * (1 - pc / 100)), 250);
      let n = 0,
        raf = 0;
      const tick = () => {
        n = Math.min(pc, n + Math.max(1, Math.round(pc / 30)));
        setRingN(n);
        if (n < pc) raf = requestAnimationFrame(tick);
      };
      tick();
      return () => {
        clearTimeout(t);
        cancelAnimationFrame(raf);
      };
    }
    setRingOff(276.5 * (1 - pc / 100));
    setRingN(pc);
  }, [pc, first]);

  const openSheet = (s: Sheet) => {
    setSheet(s);
    setSheetN((n) => n + 1);
    setSheetOn(true);
  };
  const closeSheet = () => setSheetOn(false);

  const h = new Date().getHours();
  const cur = p.stages.find((s) => s.p < 100) || p.stages[p.stages.length - 1];
  const dl = Math.round((+new Date(p.end) - Date.now()) / 864e5);
  const boss = p.lead === '—' ? p.crew : p.lead;

  /* do zrobienia */
  const decisions = (p.decisions || []).filter((d) => d.choice === null);
  const extras = p.extras.filter((x) => x.status === 'pending');
  const due = p.payments.find((x) => x.status === 'due' || x.status === 'overdue');
  const actN = decisions.length + extras.length + (due ? 1 : 0);

  const doneN = p.stages.filter((s) => s.p === 100).length;
  const paid = p.payments.filter((x) => x.status === 'paid').reduce((a, x) => a + x.amt, 0);
  const extrasAcc = p.extras.filter((x) => x.status === 'accepted').reduce((a, x) => a + x.price, 0);
  const fin = pc === 100;

  return (
    <>
      <div id="appV">
        <div className="led"></div>
        <div className="wrap">
          <header>
            <a className="brand" href="/">
              <svg viewBox="0 0 24 24" fill="none">
                <path d="M3 11.2 12 4l9 7.2" stroke="url(#g2)" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M6.5 10.5V19h11v-8.5" stroke="#f5f5f7" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                <defs>
                  <linearGradient id="g2" x1="3" y1="4" x2="21" y2="11">
                    <stop stopColor="#ffd7a3" />
                    <stop offset="1" stopColor="#8fa8ff" />
                  </linearGradient>
                </defs>
              </svg>
              <b>UKAL</b>
              <span>Remonty</span>
            </a>
            <span style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
              <span className="code" id="pcode">
                {p.code}
              </span>
              <button className="bell" id="bell" aria-label="Powiadomienia" onClick={() => openSheet({ kind: 'notif' })}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
                  <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
                </svg>
              </button>
            </span>
          </header>
          <div className="hello">
            <small id="greet">{(h < 18 ? 'Dzień dobry, ' : 'Dobry wieczór, ') + p.client.split(' ')[0]}</small>
            <h1 id="ptitle">{p.title}</h1>
            <p id="paddr">{p.address}</p>
          </div>

          <div className="card">
            <div className="prog">
              <svg viewBox="0 0 104 104">
                <circle cx="52" cy="52" r="44" fill="none" stroke="rgba(255,255,255,.08)" strokeWidth="9" />
                <circle
                  id="ringC"
                  cx="52"
                  cy="52"
                  r="44"
                  fill="none"
                  stroke="url(#rg)"
                  strokeWidth="9"
                  strokeLinecap="round"
                  strokeDasharray="276.5"
                  strokeDashoffset="276.5"
                  transform="rotate(-90 52 52)"
                  style={{ transition: 'stroke-dashoffset 1.4s cubic-bezier(.16,1,.3,1)', strokeDashoffset: ringOff }}
                />
                <defs>
                  <linearGradient id="rg">
                    <stop stopColor="#a9bcff" />
                    <stop offset="1" stopColor="#ffe2bd" />
                  </linearGradient>
                </defs>
                <text id="ringT" x="52" y="59" textAnchor="middle" fill="#fff" fontSize="22" fontWeight="600" fontFamily="Inter,sans-serif">
                  {ringN}%
                </text>
              </svg>
              <div className="t">
                <small>Teraz trwa</small>
                <b id="curStage">{cur.n}</b>
                <span id="eta">
                  {pc === 100 ? 'Prace zakończone' : dl > 0 ? `Odbiór ${fmtDate(p.end)} · za ${dl} dni` : `Odbiór planowany ${fmtDate(p.end)}`}
                </span>
              </div>
            </div>
            <div className="boss">
              <div className="av" id="bossAv">
                {ini(boss)}
              </div>
              <div className="g">
                <b id="bossN">{boss}</b>
                <span>
                  Kierownik ekipy · <span id="crew">{p.crew}</span>
                </span>
              </div>
              <a className="ib" href="tel:+48577067956" aria-label="Zadzwoń">
                <svg viewBox="0 0 24 24" fill="none" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                  {PHONE_ICON}
                </svg>
              </a>
            </div>
          </div>

          <div id="actions">
            {actN > 0 && (
              <>
                <div className="sec-t">
                  <span>Do zrobienia</span>
                  <span>{actN}</span>
                </div>
                {decisions.map((d) => {
                  const sel = decSel[d.id];
                  return (
                    <div className="card act" key={d.id}>
                      <div className="k">
                        <span>Potrzebna Twoja decyzja</span>
                        <span>do {fmtDate(d.due, { day: 'numeric', month: 'short' })}</span>
                      </div>
                      <h3>{d.q}</h3>
                      {d.note && <p>{d.note}</p>}
                      <div className="opts" data-dec={d.id}>
                        {d.opts.map((o, i) => (
                          <button key={i} className={'opt' + (sel === i ? ' on' : '')} data-i={i} onClick={() => setDecSel((s) => ({ ...s, [d.id]: i }))}>
                            <i></i>
                            {o}
                          </button>
                        ))}
                      </div>
                      <div className="btns">
                        <button
                          className="btn y"
                          data-decsave={d.id}
                          disabled={sel === undefined}
                          style={{ opacity: sel === undefined ? 0.5 : 1 }}
                          onClick={() => {
                            const x = p.decisions!.find((q) => q.id === d.id)!;
                            x.choice = sel;
                            save();
                            toast('Dziękujemy — ekipa dostała Twoją decyzję');
                          }}
                        >
                          Zatwierdź wybór
                        </button>
                      </div>
                    </div>
                  );
                })}
                {extras.map((x) => (
                  <div className="card act" key={x.id}>
                    <div className="k">
                      <span>Prace dodatkowe · {x.id}</span>
                      <span>{ago(x.created)}</span>
                    </div>
                    <h3>{x.title}</h3>
                    {x.note && <p>{x.note}</p>}
                    <div className="price">
                      {zl(x.price)} <span style={{ fontSize: '13px', color: 'var(--t3)', fontWeight: 500 }}>netto</span>
                    </div>
                    <p style={{ fontSize: '12.5px' }}>Wykonamy dopiero po Twojej akceptacji. Kwota zostanie doliczona do rozliczenia końcowego.</p>
                    <div className="btns">
                      <button className="btn" data-ask={x.id} onClick={() => openSheet({ kind: 'ask', id: x.id })}>
                        Mam pytanie
                      </button>
                      <button
                        className="btn y"
                        data-acc={x.id}
                        onClick={() => {
                          x.status = 'accepted';
                          x.accepted = new Date().toISOString();
                          save();
                          toast('Zaakceptowano · ' + zl(x.price));
                        }}
                      >
                        Akceptuję
                      </button>
                    </div>
                  </div>
                ))}
                {due && (
                  <div className="card act" style={due.status === 'overdue' ? { borderColor: 'rgba(255,123,112,.4)' } : undefined}>
                    <div className="k">
                      <span>{due.status === 'overdue' ? 'Płatność po terminie' : 'Najbliższa płatność'}</span>
                      <span>termin {fmtDate(due.due, { day: 'numeric', month: 'short' })}</span>
                    </div>
                    <h3>{due.n}</h3>
                    <div className="price">{zl(due.amt)}</div>
                    <div className="btns">
                      <button className="btn y" id="payBtn" onClick={() => openSheet({ kind: 'pay', i: p.payments.indexOf(due) })}>
                        Zapłać BLIK lub przelewem
                      </button>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>

          <div className="tabs" id="tabs">
            {TABS.map(([k, l]) => (
              <button key={k} className={tab === k ? 'on' : ''} data-t={k} onClick={() => setTab(k)}>
                {l}
              </button>
            ))}
          </div>
          <div className={'pane' + (tab === 'postep' ? ' on' : '')} id="t-postep">
            <div className="card">
              <div className="tl" id="tl">
                <div className="fillb" style={{ height: `calc(${Math.min(100, ((doneN + cur.p / 100) / p.stages.length) * 100)}% - 16px)` }}></div>
                {p.stages.map((s, i) => {
                  const c = s.p === 100 ? 'done' : s === cur ? 'now' : 'next';
                  return (
                    <div className={'st ' + c} key={i}>
                      <div className="dot">{c === 'done' ? CHK : null}</div>
                      <b>{s.n}</b>
                      <span>{c === 'done' ? 'Zakończone' : c === 'now' ? `W trakcie · ${s.p}%` : 'Zaplanowane'}</span>
                      {c === 'now' && (
                        <div className="bar">
                          <i style={{ width: s.p + '%' }}></i>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
          <div className={'pane' + (tab === 'dziennik' ? ' on' : '')} id="t-dziennik">
            <div className="card compose">
              <b>Dodaj coś dla ekipy</b>
              <span>Zdjęcie inspiracji, uwaga, pytanie — kierownik dostanie powiadomienie.</span>
              <textarea
                id="cTxt"
                placeholder="Np. czy da się przesunąć gniazdo o 20 cm w lewo?"
                value={cTxt}
                onChange={(e) => setCTxt(e.target.value)}
              ></textarea>
              <div className="cr">
                <label
                  className="btn"
                  style={{ flex: 'none', width: 'auto', padding: '0 16px', display: 'inline-flex', alignItems: 'center', cursor: 'pointer' }}
                >
                  <input
                    type="file"
                    accept="image/*"
                    id="cImg"
                    hidden
                    onChange={async (e) => {
                      const f = e.target.files?.[0];
                      if (!f) return;
                      const d = await shrinkImage(f, 900, 0.74);
                      if (d) setCImg(d);
                    }}
                  />
                  + Zdjęcie
                </label>
                <span id="cImgN" style={{ fontSize: '12.5px', color: 'var(--t3)' }}>
                  {cImg ? '1 zdjęcie dodane' : ''}
                </span>
                <button
                  className="btn y"
                  id="cSend"
                  style={{ flex: 'none', width: 'auto', padding: '0 20px', marginLeft: 'auto' }}
                  onClick={() => {
                    const tx = cTxt.trim();
                    if (!tx && !cImg) return toast('Dodaj tekst lub zdjęcie');
                    const x = ukalLoad(),
                      pp = x.projects.find((q) => q.id === p.id)!;
                    pp.diary.unshift({ t: new Date().toISOString(), who: pp.client.split(' ')[0], text: tx || 'Zdjęcie dla ekipy', img: cImg, client: true });
                    ukalSave(x);
                    toast('Wysłano do kierownika ekipy');
                    setCTxt('');
                    setCImg(null);
                    reload();
                  }}
                >
                  Wyślij
                </button>
              </div>
            </div>
            {p.diary.length ? (
              p.diary.map((d, i) => (
                <div className={'card post ' + (d.client ? 'mine' : '')} key={i}>
                  {d.img && <img src={d.img} alt="" onClick={() => setLb(d.img)} />}
                  <div className="c">
                    <div className="m">
                      <div className="av">{ini(d.who)}</div>
                      <div>
                        <b>
                          {d.who}
                          {d.client && (
                            <>
                              {' '}
                              <span className="you">Ty</span>
                            </>
                          )}
                        </b>
                        <br />
                        <span>
                          {ago(d.t)} · {fmtTime(d.t)}
                        </span>
                      </div>
                    </div>
                    <p>{d.text}</p>
                  </div>
                </div>
              ))
            ) : (
              <div className="card" style={{ textAlign: 'center', color: 'var(--t3)' }}>
                Pierwszy wpis pojawi się w dniu rozpoczęcia prac.
              </div>
            )}
          </div>
          <div className={'pane' + (tab === 'platnosci' ? ' on' : '')} id="t-platnosci">
            <div className="card">
              <small style={{ color: 'var(--t3)', fontSize: '12.5px' }}>Zapłacono</small>
              <div style={{ fontSize: '28px', fontWeight: 600, letterSpacing: '-.035em' }}>
                {zl(paid)} <span style={{ fontSize: '15px', color: 'var(--t3)', fontWeight: 500 }}>z {zl(p.value)}</span>
              </div>
              <div className="sumbar">
                <i style={{ width: (paid / p.value) * 100 + '%' }}></i>
              </div>
              {extrasAcc > 0 && <span style={{ fontSize: '12.5px', color: 'var(--t2)' }}>+ prace dodatkowe zaakceptowane: {zl(extrasAcc)}</span>}
            </div>
            <div className="card">
              {p.payments.map((x, i) => {
                const s = PI[x.status];
                return (
                  <div className="pay" key={i}>
                    <div className="ic" style={{ background: s[1] }}>
                      <span style={{ stroke: s[0], display: 'contents' }}>
                        <svg
                          viewBox="0 0 24 24"
                          fill="none"
                          strokeWidth={x.status === 'paid' ? 3 : 2.4}
                          strokeLinecap="round"
                          strokeLinejoin={x.status === 'paid' ? 'round' : undefined}
                          style={{ stroke: s[0] }}
                        >
                          {s[2]}
                        </svg>
                      </span>
                    </div>
                    <div className="g">
                      <b>{x.n}</b>
                      <span>
                        {x.pct}% · termin {fmtDate(x.due, { day: 'numeric', month: 'short' })}
                      </span>
                    </div>
                    <div className="a">
                      {zl(x.amt)}
                      <small style={{ color: s[0] }}>{s[3]}</small>
                    </div>
                  </div>
                );
              })}
            </div>
            {p.extras.length > 0 && (
              <>
                <div className="sec-t">
                  <span>Prace dodatkowe</span>
                </div>
                <div className="card">
                  {p.extras.map((x) => (
                    <div className="pay" key={x.id}>
                      <div className="g">
                        <b>{x.title}</b>
                        <span>{x.id}</span>
                      </div>
                      <div className="a">
                        {zl(x.price)}
                        <small style={{ color: x.status === 'accepted' ? 'var(--green)' : 'var(--amber)' }}>
                          {x.status === 'accepted' ? 'Zaakceptowane' : 'Czeka'}
                        </small>
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
          <div className={'pane' + (tab === 'dokumenty' ? ' on' : '')} id="t-dokumenty">
            <div className="card">
              {p.docs.map((d) => (
                <a
                  className="doc"
                  href="#"
                  data-doc={d}
                  key={d}
                  onClick={(e) => {
                    e.preventDefault();
                    toast('Demo — pobieranie: ' + d);
                  }}
                >
                  <div className="ic">PDF</div>
                  <div className="g">
                    <b>{d}</b>
                    <span>Dodano przez UKAL</span>
                  </div>
                  <span style={{ color: 'var(--ice)', fontSize: '13px' }}>Pobierz</span>
                </a>
              ))}
              <div className={'doc ' + (fin ? '' : 'lock')}>
                <div className="ic">PDF</div>
                <div className="g">
                  <b>Protokół odbioru</b>
                  <span>{fin ? 'Gotowy do podpisu' : 'Po zakończeniu prac'}</span>
                </div>
              </div>
              <div className={'doc ' + (fin ? '' : 'lock')}>
                <div className="ic">PDF</div>
                <div className="g">
                  <b>Karta gwarancyjna</b>
                  <span>{fin ? 'Aktywna od dnia odbioru' : 'Po odbiorze'}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="dock">
          <div className="in">
            <a href="tel:+48577067956">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                {PHONE_ICON}
              </svg>
              Zadzwoń
            </a>
            <a className="y" href="https://wa.me/48577067956">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 11.5a8.4 8.4 0 0 1-12.4 7.4L3 21l2.1-5.4A8.4 8.4 0 1 1 21 11.5z" />
              </svg>
              Napisz
            </a>
          </div>
        </div>
      </div>

      <div className={'sheet-bg' + (sheetOn ? ' on' : '')} id="sbg" onClick={closeSheet}></div>
      <div className={'sheet' + (sheetOn ? ' on' : '')} id="sheet">
        <div className="grab"></div>
        <div id="sBody">
          {sheet?.kind === 'ask' && <AskSheet key={sheetN} p={p} id={sheet.id} close={closeSheet} />}
          {sheet?.kind === 'notif' && <NotifSheet p={p} />}
          {sheet?.kind === 'pay' && (
            <PaySheet
              key={sheetN}
              p={p}
              x={p.payments[sheet.i]}
              onPaid={() => {
                const x = p.payments[sheet.i];
                x.status = 'paid';
                const nx = p.payments.find((y) => y.status === 'future');
                if (nx) nx.status = 'due';
                save();
                closeSheet();
                toast('Płatność przyjęta — dziękujemy');
              }}
              close={closeSheet}
            />
          )}
        </div>
      </div>
      <div className={'lb' + (lb ? ' on' : '')} id="lb" onClick={() => setLb(null)}>
        <img alt="" src={lb || undefined} />
      </div>
    </>
  );
}

function AskSheet({ p, id, close }: { p: Project; id: string; close: () => void }) {
  const x = p.extras.find((y) => y.id === id);
  if (!x) return null;
  return (
    <>
      <h3>Pytanie o {x.id}</h3>
      <p>{x.title}</p>
      <textarea id="askT" placeholder="Np. czy da się to zrobić bez skuwania posadzki?"></textarea>
      <div className="btns">
        <button
          className="btn y"
          id="askS"
          onClick={() => {
            close();
            toast('Wiadomość wysłana — odpowiemy dziś');
          }}
        >
          Wyślij do kierownika
        </button>
      </div>
    </>
  );
}

function NotifSheet({ p }: { p: Project }) {
  const [n, setN] = useState<NotifyPrefs>(p.notify || {});
  const row = (k: keyof NotifyPrefs, l: string, s: string) => (
    <label className="nrow">
      <div>
        <b>{l}</b>
        {s && <span>{s}</span>}
      </div>
      <input
        type="checkbox"
        className="tgl"
        data-n={k}
        checked={!!n[k]}
        onChange={(e) => {
          const x = ukalLoad(),
            pp = x.projects.find((q) => q.id === p.id)!;
          pp.notify = pp.notify || {};
          pp.notify[k] = e.target.checked;
          ukalSave(x);
          p.notify = pp.notify;
          setN({ ...pp.notify });
          toast('Zapisano');
        }}
      />
    </label>
  );
  return (
    <>
      <h3>Powiadomienia</h3>
      <p>Dostaniesz wiadomość, gdy coś się zmieni na budowie.</p>
      <div className="ngrp">
        <small>Kanały</small>
        {row('sms', 'SMS', p.phone || '')}
        {row('email', 'E-mail', p.email ? p.email : 'dodaj e-mail u kierownika')}
      </div>
      <div className="ngrp">
        <small>Kiedy</small>
        {row('diary', 'Nowy wpis w dzienniku', 'zdjęcia i postęp etapów')}
        {row('extras', 'Aneks do akceptacji', '')}
        {row('payments', 'Płatności', 'przypomnienie przed terminem')}
      </div>
    </>
  );
}

function PaySheet({ p, x, onPaid, close }: { p: Project; x: Payment; onPaid: () => void; close: () => void }) {
  const [m, setM] = useState<'blik' | 'przelew'>('blik');
  const [blik, setBlik] = useState<string[]>(Array(6).fill(''));
  const ins = useRef<(HTMLInputElement | null)[]>([]);
  useEffect(() => {
    if (m === 'blik') ins.current[0]?.focus();
  }, [m]);
  return (
    <>
      <h3>{x.n}</h3>
      <p>
        {p.title} · {p.code}
      </p>
      <div style={{ fontSize: '34px', fontWeight: 600, letterSpacing: '-.04em', marginTop: '14px' }}>{zl(x.amt)}</div>
      <div className="pm" id="pm">
        <button className={m === 'blik' ? 'on' : ''} data-m="blik" onClick={() => setM('blik')}>
          BLIK
        </button>
        <button className={m === 'przelew' ? 'on' : ''} data-m="przelew" onClick={() => setM('przelew')}>
          Przelew
        </button>
      </div>
      <div id="pmB">
        {m === 'blik' ? (
          <>
            <div className="blik">
              {blik.map((v, k) => (
                <input
                  key={k}
                  ref={(el) => void (ins.current[k] = el)}
                  inputMode="numeric"
                  maxLength={1}
                  value={v}
                  onChange={(e) => {
                    const val = e.target.value.replace(/\D/g, '');
                    setBlik((b) => b.map((y, j) => (j === k ? val : y)));
                    if (val && ins.current[k + 1]) ins.current[k + 1]!.focus();
                  }}
                />
              ))}
            </div>
            <p style={{ textAlign: 'center', fontSize: '12.5px' }}>Wpisz kod z aplikacji banku</p>
            <div className="btns">
              <button
                className="btn y"
                id="payGo"
                onClick={() => {
                  if (blik.some((i) => !i)) return toast('Wpisz 6 cyfr kodu BLIK');
                  onPaid();
                }}
              >
                Zapłać {zl(x.amt)}
              </button>
            </div>
          </>
        ) : (
          <>
            <div className="acc">
              Odbiorca: <b>UKAL Remonty</b>
              <br />
              Nr konta: <b>dane uzupełnimy</b>
              <br />
              Tytuł:{' '}
              <b>
                {p.code} {x.n}
              </b>
            </div>
            <div className="btns">
              <button className="btn" id="cp" onClick={() => toast('Skopiowano')}>
                Kopiuj dane
              </button>
              <button
                className="btn y"
                id="sent"
                onClick={() => {
                  close();
                  toast('Dzięki! Potwierdzimy po zaksięgowaniu');
                }}
              >
                Zrobione
              </button>
            </div>
          </>
        )}
      </div>
    </>
  );
}
