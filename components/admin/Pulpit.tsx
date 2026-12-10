'use client';
import { DAY, TYPE, ago, projPct, rel } from '@/lib/admin';
import { fmtDate, fmtTime, ini, zl } from '@/lib/format';
import type { LeadStatus } from '@/lib/types';
import { useAdmin } from './AdminApp';

const COL: Record<string, string> = { red: 'var(--red)', amber: 'var(--amber)', blue: 'var(--ice)' };

export default function Pulpit() {
  const { db, go, openLead } = useAdmin();
  const now = Date.now();
  const h = new Date().getHours();
  const L = db.leads,
    P = db.projects;
  const og = L.filter((l) => l.slot && +new Date(l.slot) > now - 36e5 && l.status === 'ogledziny').sort((a, b) => +new Date(a.slot!) - +new Date(b.slot!));
  const offers = L.filter((l) => l.status === 'kosztorys');
  const offV = offers.reduce((a, l) => a + (l.quote?.total || l.estimate?.max || 0), 0);
  const active = P.filter((p) => +new Date(p.start) <= now && projPct(p) < 100);
  const pays = P.flatMap((p) => p.payments.map((x) => ({ ...x, p })));
  const due = pays.filter((x) => x.status === 'due' || x.status === 'overdue');
  const newL = L.filter((l) => l.status === 'nowe');

  const kpis: [string, string | number, string, string][] = [
    ['Nowe zapytania', newL.length, newL.length ? 'najstarsze ' + ago(newL[newL.length - 1].created) : 'wszystko obsłużone', 'hl'],
    ['Oględziny · 7 dni', og.filter((l) => +new Date(l.slot!) - now < 7 * DAY).length, og[0] ? 'najbliższe ' + rel(og[0].slot!) : 'brak', ''],
    ['Oferty w toku', zl(offV), offers.length + ' kosztorys(y) czeka', ''],
    ['Aktywne budowy', active.length, P.length - active.length + ' zaplanowane', ''],
    ['Do zapłaty', zl(due.reduce((a, x) => a + x.amt, 0)), due.filter((x) => x.status === 'overdue').length + ' po terminie', ''],
  ];

  const al: [string, string, string, string][] = [];
  pays
    .filter((x) => x.status === 'overdue')
    .forEach((x) => al.push(['red', `Transza po terminie — ${x.p.client}`, `${x.n} · ${zl(x.amt)} · termin ${fmtDate(x.due)}`, `budowy/${x.p.id}`]));
  P.forEach((p) =>
    p.extras
      .filter((x) => x.status === 'pending')
      .forEach((x) => al.push(['amber', `Aneks czeka na klienta — ${p.client}`, `${x.title} · ${zl(x.price)}`, `budowy/${p.id}`])),
  );
  newL.forEach((l) =>
    al.push(['amber', `Nowe zapytanie — ${l.name}`, `${TYPE[l.type]} · ${l.area} m² · ${ago(l.created)} · bez terminu oględzin`, 'zapytania']),
  );
  offers.forEach((l) =>
    al.push(['blue', `Kosztorys bez odpowiedzi — ${l.name}`, `Wysłany ${ago(l.quote?.sent || l.created)} · przypomnij SMS-em`, 'zapytania']),
  );

  const st: LeadStatus[] = ['nowe', 'ogledziny', 'kosztorys', 'zaakceptowane'];
  const cnt = (s: LeadStatus) => L.filter((l) => st.indexOf(l.status) >= st.indexOf(s) && l.status !== 'odrzucone').length;
  const mx = Math.max(1, L.length);
  const funnel: [string, number][] = [
    ['Zapytania', L.length],
    ['Oględziny', cnt('ogledziny')],
    ['Kosztorys', cnt('kosztorys')],
    ['Zlecenia', cnt('zaakceptowane')],
  ];

  return (
    <>
      <div className="top">
        <div>
          <h1 id="hello">{h < 12 ? 'Dzień dobry' : h < 18 ? 'Dzień dobry' : 'Dobry wieczór'}</h1>
          <p id="today">{new Date().toLocaleDateString('pl-PL', { weekday: 'long', day: 'numeric', month: 'long' })}</p>
        </div>
        <div className="acts">
          <a className="btn sec" href="/wycena" target="_blank">
            Formularz klienta ↗
          </a>
          <button className="btn" data-go="zapytania" onClick={() => go('zapytania')}>
            Zapytania
          </button>
        </div>
      </div>
      <div className="grid kpis" id="kpis">
        {kpis.map((k) => (
          <div key={k[0]} className={`card kpi ${k[3]}`}>
            <small>{k[0]}</small>
            <b>{k[1]}</b>
            <span>{k[2]}</span>
          </div>
        ))}
      </div>
      <div className="grid two">
        <div className="grid" style={{ alignContent: 'start' }}>
          <div className="card">
            <h3>
              Najbliższe oględziny <small id="ogCount">{og.length ? og.length + ' zaplanowane' : ''}</small>
            </h3>
            <div className="row-list" id="ogList">
              {og.length ? (
                og.slice(0, 4).map((l) => (
                  <div key={l.id} style={{ cursor: 'pointer' }} data-lead={l.id} onClick={() => openLead(l.id)}>
                    <div className="av">{ini(l.name)}</div>
                    <div className="grow">
                      <b>{l.name}</b>
                      <span>
                        {l.location} · {TYPE[l.type]}
                      </span>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <b style={{ fontWeight: 600 }}>{fmtTime(l.slot!)}</b>
                      <br />
                      <span className="dim" style={{ fontSize: '12px' }}>
                        {fmtDate(l.slot!, { weekday: 'short', day: 'numeric', month: 'short' })}
                      </span>
                    </div>
                  </div>
                ))
              ) : (
                <div className="empty">Brak zaplanowanych oględzin</div>
              )}
            </div>
          </div>
          <div className="card">
            <h3>
              Budowy w toku{' '}
              <small>
                <a href="#budowy" style={{ color: 'var(--ice)' }}>
                  Wszystkie ›
                </a>
              </small>
            </h3>
            <div className="row-list" id="pList">
              {P.map((p) => {
                const pc = projPct(p);
                return (
                  <div key={p.id} style={{ cursor: 'pointer' }} onClick={() => go('budowy/' + p.id)}>
                    <div className="grow">
                      <b>{p.title}</b>
                      <span>
                        {p.client} · {p.crew}
                      </span>
                    </div>
                    <div style={{ width: '120px' }}>
                      <div className="bar">
                        <i style={{ width: pc + '%' }}></i>
                      </div>
                    </div>
                    <b style={{ width: '40px', textAlign: 'right', fontWeight: 600 }}>{pc}%</b>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
        <div className="grid" style={{ alignContent: 'start' }}>
          <div className="card">
            <h3>Wymaga uwagi</h3>
            <div id="alerts">
              {al.length ? (
                al.slice(0, 6).map((a, i) => (
                  <a key={i} className="alert" href={'#' + a[3]}>
                    <i style={{ background: COL[a[0]], boxShadow: `0 0 8px ${COL[a[0]]}` }}></i>
                    <div className="grow">
                      <b>{a[1]}</b>
                      <span>{a[2]}</span>
                    </div>
                  </a>
                ))
              ) : (
                <div className="empty">Wszystko pod kontrolą</div>
              )}
            </div>
          </div>
          <div className="card">
            <h3>Lejek — ostatnie 30 dni</h3>
            <div className="funnel" id="funnel">
              {funnel.map((f) => (
                <div key={f[0]}>
                  <span className="muted">{f[0]}</span>
                  <div className="bar">
                    <i style={{ width: (f[1] / mx) * 100 + '%' }}></i>
                  </div>
                  <b style={{ textAlign: 'right' }}>{f[1]}</b>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
