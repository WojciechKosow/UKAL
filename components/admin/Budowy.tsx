'use client';
import { useState, type CSSProperties } from 'react';
import { projPct } from '@/lib/admin';
import { ukalNotify } from '@/lib/db';
import { fmtDate, fmtTime, shrinkImage, zl } from '@/lib/format';
import { toast } from '@/lib/toast';
import type { PaymentStatus, Project, Stage } from '@/lib/types';
import { useAdmin } from './AdminApp';
import { useNativeChange } from './ui';

const PS: Record<PaymentStatus, [string, string]> = {
  paid: ['Opłacona', 'green'],
  due: ['Do zapłaty', 'amber'],
  overdue: ['Po terminie', 'red'],
  future: ['Zaplanowana', 'gray'],
};

export default function Budowy({ id }: { id: string | null }) {
  const { db, go } = useAdmin();
  const p = db.projects.find((x) => x.id === id);
  if (p) return <Detail p={p} />;
  return (
    <>
      <div className="top">
        <div>
          <h1 id="bTitle">Budowy</h1>
          <p id="bSub">Realizacje w toku i zaplanowane.</p>
        </div>
        <div className="acts" id="bActs"></div>
      </div>
      <div id="bBody">
        <div className="grid pgrid">
          {db.projects.map((p) => {
            const pc = projPct(p),
              od = p.payments.some((x) => x.status === 'overdue'),
              pe = p.extras.filter((x) => x.status === 'pending').length;
            return (
              <div key={p.id} className="card pcard" onClick={() => go('budowy/' + p.id)}>
                <div className="pt">
                  <span className="dim" style={{ fontSize: '12px' }}>
                    {p.id} · {p.crew}
                  </span>
                  {pc === 0 ? (
                    <span className="tag amber">Zaplanowana</span>
                  ) : pc === 100 ? (
                    <span className="tag green">Zakończona</span>
                  ) : (
                    <span className="tag blue">W toku</span>
                  )}
                </div>
                <h4>{p.title}</h4>
                <span className="muted">{p.client}</span>
                <div style={{ marginTop: '16px' }} className="bar">
                  <i style={{ width: pc + '%' }}></i>
                </div>
                <div className="meta">
                  <span>
                    {pc}% · do {fmtDate(p.end, { day: 'numeric', month: 'short' })}
                  </span>
                  <span>{zl(p.value)}</span>
                </div>
                {(od || pe > 0) && (
                  <div style={{ display: 'flex', gap: '6px', marginTop: '12px' }}>
                    {od && <span className="tag red">Płatność po terminie</span>}
                    {pe > 0 && <span className="tag amber">{pe} aneks czeka</span>}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </>
  );
}

/** Suwak postępu etapu: podgląd na żywo, zapis po puszczeniu (change). */
function StageRow({ s, onCommit }: { s: Stage; onCommit: (v: number) => void }) {
  const [v, setV] = useState(s.p);
  const ref = useNativeChange<HTMLInputElement>((el) => onCommit(+el.value));
  return (
    <div className={'stage-r ' + (s.p === 100 ? 'done' : '')}>
      <b>{s.n}</b>
      <input ref={ref} type="range" min="0" max="100" step="5" value={v} onChange={(e) => setV(+e.target.value)} style={{ '--v': v + '%' } as CSSProperties} />
      <span style={{ textAlign: 'right', fontWeight: 600 }}>{v}%</span>
    </div>
  );
}

function Detail({ p }: { p: Project }) {
  const { db, commit } = useAdmin();
  const [txt, setTxt] = useState('');
  const [img, setImg] = useState<string | null>(null);
  const [xT, setXT] = useState('');
  const [xP, setXP] = useState('');
  const pc = projPct(p);
  const paid = p.payments.filter((x) => x.status === 'paid').reduce((a, x) => a + x.amt, 0);
  const notify = (k: 'diary' | 'extras') => {
    const n = ukalNotify(p, k);
    return n ? ' · ' + n : '';
  };

  return (
    <>
      <div className="top">
        <div>
          <h1 id="bTitle">{p.title}</h1>
          <p id="bSub">
            {p.client} · {p.address} · {p.crew} ·{' '}
            <a href="#budowy" style={{ color: 'var(--ice)' }}>
              ‹ wszystkie budowy
            </a>
          </p>
        </div>
        <div className="acts" id="bActs">
          <a className="btn sec" href={`/panel-klienta?p=${p.id}`} target="_blank">
            Panel klienta ↗
          </a>
          <button className="btn sec" id="bLink" onClick={() => toast(`SMS do ${p.client}: link do panelu — logowanie kodem jednorazowym na ${p.phone}`)}>
            Wyślij link SMS
          </button>
          {pc === 100 && (
            <button className="btn amber" id="bRev" onClick={() => toast('Prośba o opinię Google wysłana SMS-em')}>
              Poproś o opinię Google
            </button>
          )}
        </div>
      </div>
      <div id="bBody">
        <div className="pd">
          <div className="grid" style={{ alignContent: 'start' }}>
            <div className="card">
              <div className="big-ring">
                <svg viewBox="0 0 96 96">
                  <circle cx="48" cy="48" r="40" fill="none" stroke="rgba(255,255,255,.07)" strokeWidth="8" />
                  <circle
                    cx="48"
                    cy="48"
                    r="40"
                    fill="none"
                    stroke="url(#rg2)"
                    strokeWidth="8"
                    strokeLinecap="round"
                    strokeDasharray="251.3"
                    strokeDashoffset={251.3 * (1 - pc / 100)}
                    transform="rotate(-90 48 48)"
                    style={{ transition: 'stroke-dashoffset .8s' }}
                  />
                  <defs>
                    <linearGradient id="rg2">
                      <stop stopColor="#a9bcff" />
                      <stop offset="1" stopColor="#ffe2bd" />
                    </linearGradient>
                  </defs>
                  <text x="48" y="54" textAnchor="middle" fill="#fff" fontSize="20" fontWeight="600" fontFamily="Inter,sans-serif">
                    {pc}%
                  </text>
                </svg>
                <div>
                  <b style={{ fontSize: '17px' }}>Postęp prac</b>
                  <p className="muted">
                    Start {fmtDate(p.start)} · odbiór {fmtDate(p.end)}
                    <br />
                    Kod klienta: <b style={{ color: 'var(--text)' }}>{p.code}</b>
                  </p>
                </div>
              </div>
              <div className="dsec">Etapy — klient widzi zmiany od razu</div>
              {p.stages.map((s, i) => (
                <StageRow
                  key={i + ':' + s.p}
                  s={s}
                  onCommit={(v) => {
                    p.stages[i].p = v;
                    commit();
                    toast('Postęp zaktualizowany — klient widzi zmianę');
                  }}
                />
              ))}
            </div>
            <div className="card">
              <h3>
                Dziennik budowy <small>{p.diary.length} wpisów</small>
              </h3>
              <div className="compose">
                <textarea
                  className="in"
                  id="dTxt"
                  placeholder="Co dziś zrobiono? Klient zobaczy wpis w panelu."
                  value={txt}
                  onChange={(e) => setTxt(e.target.value)}
                ></textarea>
                <div className="r">
                  <label className="btn sec sm" style={{ cursor: 'pointer' }}>
                    <input
                      type="file"
                      accept="image/*"
                      id="dImg"
                      hidden
                      onChange={async (e) => {
                        const f = e.target.files?.[0];
                        if (!f) return;
                        const d = await shrinkImage(f, 600, 0.72);
                        if (d) setImg(d);
                      }}
                    />
                    + Zdjęcie
                  </label>
                  <span className="dim" id="dImgN" style={{ fontSize: '12px' }}>
                    {img ? '1 zdjęcie' : ''}
                  </span>
                  <button
                    className="btn sm"
                    id="dAdd"
                    style={{ marginLeft: 'auto' }}
                    onClick={() => {
                      const t = txt.trim();
                      if (!t) return toast('Wpisz treść wpisu');
                      p.diary.unshift({ t: new Date().toISOString(), who: p.lead || 'Ekipa', text: t, img });
                      commit();
                      setTxt('');
                      setImg(null);
                      toast('Wpis opublikowany' + notify('diary'));
                    }}
                  >
                    Opublikuj
                  </button>
                </div>
              </div>
              <div className="diary">
                {p.diary.length ? (
                  p.diary.map((d, i) => (
                    <div className="entry" key={i}>
                      <div>
                        <small>
                          {fmtDate(d.t, { day: 'numeric', month: 'short' })}, {fmtTime(d.t)} · {d.who}
                          {d.client && (
                            <>
                              {' '}
                              <span className="tag amber" style={{ marginLeft: '4px' }}>
                                od klienta
                              </span>
                            </>
                          )}
                        </small>
                        <p>{d.text}</p>
                      </div>
                      {d.img ? <img src={d.img} alt="" /> : <span></span>}
                    </div>
                  ))
                ) : (
                  <div className="empty">Brak wpisów</div>
                )}
              </div>
            </div>
          </div>
          <div className="grid" style={{ alignContent: 'start' }}>
            <div className="card">
              <h3>
                Płatności{' '}
                <small>
                  {zl(paid)} / {zl(p.value)}
                </small>
              </h3>
              <div className="row-list">
                {p.payments.map((x, i) => (
                  <div key={i}>
                    <div className="grow">
                      <b>{x.n}</b>
                      <span>
                        {zl(x.amt)} · termin {fmtDate(x.due, { day: 'numeric', month: 'short' })}
                      </span>
                    </div>
                    <span className={`tag ${PS[x.status][1]}`}>{PS[x.status][0]}</span>
                    {x.status !== 'paid' && (
                      <button
                        className="btn sec sm"
                        data-pay={i}
                        onClick={() => {
                          x.status = 'paid';
                          const nx = p.payments.find((y) => y.status === 'future');
                          if (nx) nx.status = 'due';
                          commit();
                          toast(`${x.n} — oznaczono jako opłaconą`);
                        }}
                      >
                        ✓
                      </button>
                    )}
                    {x.status === 'overdue' && (
                      <button className="btn sec sm" data-rem={i} onClick={() => toast(`Przypomnienie o płatności wysłane do ${p.client}`)}>
                        SMS
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
            <div className="card">
              <h3>Prace dodatkowe (aneksy)</h3>
              {p.extras.length ? (
                p.extras.map((x) => (
                  <div className="extra" key={x.id}>
                    <div className="grow">
                      <b style={{ whiteSpace: 'normal' }}>{x.title}</b>
                      <span>
                        {x.id} · {zl(x.price)}
                      </span>
                    </div>
                    <span className={`tag ${x.status === 'accepted' ? 'green' : x.status === 'rejected' ? 'red' : 'amber'}`}>
                      {x.status === 'accepted' ? 'Zaakceptowany' : x.status === 'rejected' ? 'Odrzucony' : 'Czeka na klienta'}
                    </span>
                  </div>
                ))
              ) : (
                <p className="dim" style={{ marginBottom: '8px' }}>
                  Brak aneksów
                </p>
              )}
              <div className="dsec">Nowy aneks — klient akceptuje w panelu</div>
              <div className="compose">
                <input className="in" id="xT" placeholder="Np. dodatkowe gniazdo nad blatem" value={xT} onChange={(e) => setXT(e.target.value)} />
                <div className="r">
                  <input
                    className="in"
                    id="xP"
                    placeholder="Cena netto"
                    inputMode="numeric"
                    style={{ width: '140px' }}
                    value={xP}
                    onChange={(e) => setXP(e.target.value)}
                  />
                  <button
                    className="btn sm"
                    id="xAdd"
                    style={{ marginLeft: 'auto' }}
                    onClick={() => {
                      const t = xT.trim(),
                        pr = parseFloat(xP.replace(',', '.'));
                      if (!t || !pr) return toast('Podaj opis i cenę');
                      const n = Math.max(0, ...db.projects.flatMap((q) => q.extras.map((x) => +x.id.split('-')[1]))) + 1;
                      p.extras.unshift({
                        id: 'A-' + String(n).padStart(2, '0'),
                        title: t,
                        price: pr,
                        status: 'pending',
                        created: new Date().toISOString(),
                        note: '',
                      });
                      commit();
                      setXT('');
                      setXP('');
                      toast('Aneks wysłany' + notify('extras'));
                    }}
                  >
                    Wyślij do akceptacji
                  </button>
                </div>
              </div>
            </div>
            <div className="card">
              <h3>
                Powiadomienia klienta <small>ustawia klient w panelu</small>
              </h3>
              <div className="row-list">
                <div>
                  <div className="grow">
                    <b>{p.phone}</b>
                    <span>{p.email || 'brak e-maila'}</span>
                  </div>
                </div>
              </div>
              <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginTop: '8px' }}>
                {(
                  [
                    ['sms', 'SMS'],
                    ['email', 'E-mail'],
                    ['diary', 'Dziennik'],
                    ['extras', 'Aneksy'],
                    ['payments', 'Płatności'],
                  ] as const
                ).map(([k, l]) => (
                  <span key={k} className={`tag ${p.notify && p.notify[k] ? 'green' : 'gray'}`}>
                    {l}
                  </span>
                ))}
              </div>
            </div>
            <div className="card">
              <h3>Decyzje klienta</h3>
              {(p.decisions || []).length ? (
                p.decisions!.map((d) => (
                  <div className="extra" key={d.id}>
                    <div className="grow">
                      <b style={{ whiteSpace: 'normal' }}>{d.q}</b>
                      <span>{d.choice === null ? 'termin ' + fmtDate(d.due, { day: 'numeric', month: 'short' }) : d.opts[d.choice]}</span>
                    </div>
                    <span className={`tag ${d.choice === null ? 'amber' : 'green'}`}>{d.choice === null ? 'Czeka' : 'Wybrano'}</span>
                  </div>
                ))
              ) : (
                <p className="dim">Brak pytań do klienta</p>
              )}
            </div>
            <div className="card">
              <h3>Dokumenty</h3>
              <div className="row-list">
                {p.docs.map((d) => (
                  <div key={d}>
                    <div className="grow">
                      <b>{d}</b>
                    </div>
                    <span className="dim">PDF</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
