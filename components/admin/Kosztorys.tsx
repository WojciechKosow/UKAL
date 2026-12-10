'use client';
import { Fragment, useState } from 'react';
import { DEFAULT_PAY, TYPE, createProject, defaultLines } from '@/lib/admin';
import { zl } from '@/lib/format';
import { toast } from '@/lib/toast';
import type { LeadStatus, PayPlan, QuoteLine } from '@/lib/types';
import { useAdmin } from './AdminApp';
import { CInput, Tag } from './ui';

interface Q {
  lines: QuoteLine[];
  vat: number;
  pay: PayPlan;
}
const num = (v: string) => parseFloat(v.replace(',', '.')) || 0;

export default function Kosztorys({ leadId }: { leadId: string | null }) {
  const { db, commit, go } = useAdmin();
  const l = db.leads.find((x) => x.id === leadId);
  const init = (): Q =>
    !l
      ? { lines: [], vat: 8, pay: [] }
      : l.quote?.lines
        ? JSON.parse(JSON.stringify({ lines: l.quote.lines, vat: l.quote.vat || 8, pay: l.quote.pay }))
        : { lines: defaultLines(db, l), vat: 8, pay: DEFAULT_PAY.map((p) => [...p]) as PayPlan };
  const [Q, setQ] = useState<Q>(init);

  const net = Q.lines.reduce((a, r) => a + r.q * r.c, 0),
    vat = (net * Q.vat) / 100,
    gross = net + vat;
  const sum = Q.pay.reduce((a, p) => a + +p[1], 0);

  const setLine = (i: number, k: keyof QuoteLine, v: string) =>
    setQ((q) => ({ ...q, lines: q.lines.map((r, j) => (j === i ? { ...r, [k]: k === 'q' || k === 'c' ? num(v) : v } : r)) }));

  const store = (status: LeadStatus) => {
    if (!l) {
      toast('Najpierw wybierz zapytanie');
      return null;
    }
    const total = Math.round(gross);
    l.quote = { total, lines: Q.lines, vat: Q.vat, pay: Q.pay, sent: new Date().toISOString() };
    l.status = status;
    commit();
    setQ(JSON.parse(JSON.stringify({ lines: l.quote.lines, vat: l.quote.vat, pay: l.quote.pay })));
    return l;
  };

  let g: string | null = null;
  return (
    <>
      <div className="top">
        <div>
          <h1>Kosztorys</h1>
          <p id="qFor">
            {l ? (
              <>
                {l.name} · {TYPE[l.type]} · {l.area} m² · {l.location} <Tag s={l.status} />
              </>
            ) : (
              'Wybierz zapytanie, aby przygotować kosztorys.'
            )}
          </p>
        </div>
        <div className="acts">
          <select className="in" id="qLead" style={{ width: '260px' }} value={l ? l.id : ''} onChange={(e) => go('kosztorys/' + e.target.value)}>
            <option value="">— wybierz zapytanie —</option>
            {db.leads
              .filter((x) => x.status !== 'odrzucone')
              .map((x) => (
                <option key={x.id} value={x.id}>
                  {x.id} · {x.name}
                </option>
              ))}
          </select>
        </div>
      </div>
      <div className="q-wrap">
        <div className="card" style={{ padding: '12px 14px' }}>
          <table>
            <thead>
              <tr>
                <th style={{ width: '42%' }}>Pozycja</th>
                <th>J.m.</th>
                <th className="num">Ilość</th>
                <th className="num">Cena netto</th>
                <th className="num">Wartość</th>
                <th></th>
              </tr>
            </thead>
            <tbody id="qBody">
              {!l ? (
                <tr>
                  <td colSpan={6} className="empty">
                    Wybierz zapytanie z listy powyżej.
                  </td>
                </tr>
              ) : Q.lines.length ? (
                Q.lines.map((r, i) => {
                  const head = r.g !== g;
                  g = r.g;
                  return (
                    <Fragment key={i}>
                      {head && (
                        <tr className="grp">
                          <td colSpan={6}>{r.g}</td>
                        </tr>
                      )}
                      <tr data-i={i}>
                        <td>
                          <CInput data-k="n" value={r.n} onCommit={(v) => setLine(i, 'n', v)} />
                        </td>
                        <td>
                          <CInput data-k="u" value={r.u} style={{ width: '52px' }} onCommit={(v) => setLine(i, 'u', v)} />
                        </td>
                        <td className="num">
                          <CInput className="n" data-k="q" value={r.q} style={{ width: '70px' }} onCommit={(v) => setLine(i, 'q', v)} />
                        </td>
                        <td className="num">
                          <CInput className="n" data-k="c" value={r.c} style={{ width: '90px' }} onCommit={(v) => setLine(i, 'c', v)} />
                        </td>
                        <td className="num" style={{ whiteSpace: 'nowrap', fontWeight: 500 }}>
                          {zl(r.q * r.c)}
                        </td>
                        <td>
                          <button className="del" data-del={i} onClick={() => setQ((q) => ({ ...q, lines: q.lines.filter((_, j) => j !== i) }))}>
                            ×
                          </button>
                        </td>
                      </tr>
                    </Fragment>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={6} className="empty">
                    Brak pozycji
                  </td>
                </tr>
              )}
            </tbody>
          </table>
          <div style={{ display: 'flex', gap: '8px', margin: '12px 6px 4px' }}>
            <button
              className="btn sec sm"
              id="qAdd"
              onClick={() => setQ((q) => ({ ...q, lines: [...q.lines, { g: q.lines.at(-1)?.g || 'Inne', n: 'Nowa pozycja', u: 'm²', q: 1, c: 0 }] }))}
            >
              + Pozycja
            </button>
            <button
              className="btn sec sm"
              id="qRegen"
              onClick={() => {
                if (!l) return;
                setQ((q) => ({ ...q, lines: defaultLines(db, l) }));
                toast('Pozycje wygenerowane z cennika');
              }}
            >
              Wygeneruj z zapytania
            </button>
          </div>
        </div>
        <div className="grid" style={{ alignContent: 'start' }}>
          <div className="card">
            <h3>Podsumowanie</h3>
            <div className="tot">
              <div>
                <span className="muted">Netto</span>
                <b id="qNet">{zl(net)}</b>
              </div>
              <div>
                <span className="muted">
                  VAT{' '}
                  <select
                    id="qVat"
                    style={{ background: 'transparent', border: 0, color: 'var(--ice)' }}
                    value={Q.vat}
                    onChange={(e) => setQ((q) => ({ ...q, vat: +e.target.value }))}
                  >
                    <option value="8">8%</option>
                    <option value="23">23%</option>
                  </select>
                </span>
                <b id="qVatV">{zl(vat)}</b>
              </div>
              <div className="big">
                <span>Brutto</span>
                <span id="qGross">{zl(gross)}</span>
              </div>
            </div>
          </div>
          <div className="card">
            <h3>
              Harmonogram płatności{' '}
              <small id="pctSum">
                <span style={{ color: sum === 100 ? 'var(--green)' : 'var(--red)' }}>{sum}%</span>
              </small>
            </h3>
            <div id="qPay">
              {Q.pay.length ? (
                Q.pay.map((p, i) => (
                  <div className="pay-row" key={i}>
                    <span>{p[0]}</span>
                    <CInput
                      data-pi={i}
                      value={p[1]}
                      onCommit={(v) => setQ((q) => ({ ...q, pay: q.pay.map((x, j) => (j === i ? [x[0], +v || 0] : x)) as PayPlan }))}
                    />
                    <b style={{ textAlign: 'right' }}>{zl((gross * p[1]) / 100)}</b>
                  </div>
                ))
              ) : (
                <span className="dim">—</span>
              )}
            </div>
          </div>
          <div className="card">
            <h3>Wysyłka</h3>
            <p className="muted" style={{ fontSize: '13px', marginBottom: '12px' }}>
              Klient dostaje SMS z linkiem do kosztorysu w panelu. Akceptacja online rezerwuje termin w harmonogramie.
            </p>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              <button
                className="btn"
                id="qSend"
                onClick={() => {
                  const x = store('kosztorys');
                  if (x) toast(`SMS do ${x.name}: kosztorys ${zl(x.quote!.total)} czeka w panelu klienta`);
                }}
              >
                Wyślij do klienta
              </button>
              <button
                className="btn sec"
                id="qAccept"
                onClick={() => {
                  const x = store('zaakceptowane');
                  if (!x) return;
                  toast('Kosztorys zaakceptowany');
                  setTimeout(() => {
                    const { project, created } = createProject(db, x);
                    if (created) {
                      commit();
                      toast('Utworzono budowę ' + project.id + ' — link do panelu klienta gotowy');
                    }
                    go('budowy/' + project.id);
                  }, 600);
                }}
              >
                Oznacz jako zaakceptowany
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
