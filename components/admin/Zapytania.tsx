'use client';
import { useState } from 'react';
import { ST, STATUSES, TYPE, ago } from '@/lib/admin';
import { nextId, ukalEstimate } from '@/lib/db';
import { fmtDate, fmtTime, zl } from '@/lib/format';
import { toast } from '@/lib/toast';
import type { DB, Lead, LeadStatus } from '@/lib/types';
import { useAdmin } from './AdminApp';

const SOURCES: [string, string][] = [
  ['', 'Wszystkie'],
  ['formularz', 'Formularz'],
  ['telefon', 'Telefon'],
  ['facebook', 'Facebook'],
];

/** Zmiana etapu zapytania — wspólna dla kanbana i szuflady. */
export function setLeadStatus(db: DB, commit: () => boolean, id: string, s: LeadStatus) {
  const l = db.leads.find((x) => x.id === id);
  if (!l || l.status === s) return;
  l.status = s;
  commit();
  toast(`${l.name} → ${ST[s][0]}`);
  if (s === 'zaakceptowane' && !db.projects.find((p) => p.leadId === id)) toast('Zaakceptowane — utwórz budowę w szczegółach zapytania');
}

export default function Zapytania() {
  const { db, commit, openLead, ui, setUi } = useAdmin();
  const [over, setOver] = useState<string | null>(null);
  const [drag, setDrag] = useState<string | null>(null);
  const q = ui.q.toLowerCase();
  const L = db.leads.filter((l) => (!ui.src || l.source === ui.src) && (!q || [l.name, l.phone, l.location, l.id].join(' ').toLowerCase().includes(q)));

  const addLead = () => {
    const l: Lead = {
      id: nextId(
        db.leads.map((x) => x.id),
        'UK',
      ),
      created: new Date().toISOString(),
      name: 'Nowy klient',
      phone: '',
      email: '',
      type: 'wybrane',
      area: 40,
      baths: 0,
      services: ['gladzie'],
      standard: 'standard',
      cond: 'wtorny',
      materials: 'wspolnie',
      when: 'elastycznie',
      budget: '',
      location: 'Łódź',
      desc: '',
      photos: [],
      slot: null,
      status: 'nowe',
      estimate: null,
      source: 'telefon',
    };
    l.estimate = ukalEstimate(l, db.pricing);
    db.leads.unshift(l);
    commit();
    openLead(l.id, true);
  };

  return (
    <>
      <div className="top">
        <div>
          <h1>Zapytania</h1>
          <p>Przeciągnij kartę, aby zmienić etap. Kliknij, aby zobaczyć szczegóły.</p>
        </div>
        <div className="acts">
          <button className="btn sec" id="addLead" onClick={addLead}>
            + Dodaj ręcznie
          </button>
        </div>
      </div>
      <div className="tools">
        <input className="search" id="q" placeholder="Szukaj: nazwisko, telefon, dzielnica…" value={ui.q} onChange={(e) => setUi({ q: e.target.value })} />
        <div className="seg" id="srcSeg">
          {SOURCES.map(([s, label]) => (
            <button key={s} className={ui.src === s ? 'on' : ''} data-s={s} onClick={() => setUi({ src: s })}>
              {label}
            </button>
          ))}
        </div>
      </div>
      <div className="kanban" id="kanban">
        {STATUSES.map((s) => {
          const items = L.filter((l) => l.status === s);
          return (
            <div
              key={s}
              className={'col' + (over === s ? ' over' : '')}
              data-s={s}
              onDragOver={(e) => {
                e.preventDefault();
                setOver(s);
              }}
              onDragLeave={() => setOver(null)}
              onDrop={(e) => {
                e.preventDefault();
                setOver(null);
                setLeadStatus(db, commit, e.dataTransfer.getData('text'), s);
              }}
            >
              <div className="col-h">
                {ST[s][0]} <span>{items.length}</span>
              </div>
              {items.map((l) => (
                <div
                  key={l.id}
                  className={'lead' + (drag === l.id ? ' drag' : '')}
                  draggable
                  data-id={l.id}
                  onClick={() => openLead(l.id)}
                  onDragStart={(e) => {
                    e.dataTransfer.setData('text', l.id);
                    setDrag(l.id);
                  }}
                  onDragEnd={() => setDrag(null)}
                >
                  <div className="t">
                    <span>
                      {s === 'nowe' && <i className="new"></i>}
                      {l.id} · {l.source}
                    </span>
                    <span>{ago(l.created)}</span>
                  </div>
                  <b>{l.name}</b>
                  <div className="s">
                    {TYPE[l.type]} · {l.area} m² · {l.location.split(',').slice(0, 2).join(',')}
                  </div>
                  <div className="f">
                    <span className="p">
                      {l.quote ? zl(l.quote.total) : l.estimate ? `${Math.round(l.estimate.min / 1000)}–${Math.round(l.estimate.max / 1000)} tys.` : '—'}
                    </span>
                    {l.slot && s === 'ogledziny' ? (
                      <span className="tag blue">
                        {fmtDate(l.slot, { day: 'numeric', month: 'short' })}, {fmtTime(l.slot)}
                      </span>
                    ) : l.photos?.length ? (
                      <span className="dim">{l.photos.length} zdj.</span>
                    ) : null}
                  </div>
                </div>
              ))}
            </div>
          );
        })}
      </div>
    </>
  );
}
