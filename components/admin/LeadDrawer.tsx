'use client';
import { useState } from 'react';
import { ST, STATUSES, TYPE, ago, createProject, svcName } from '@/lib/admin';
import { fmtDate, fmtTime, zl } from '@/lib/format';
import { toast } from '@/lib/toast';
import { useAdmin } from './AdminApp';
import { Tag } from './ui';
import { setLeadStatus } from './Zapytania';

const MAT: Record<string, string> = { firma: 'Kupuje firma', wspolnie: 'Dobór wspólnie', klient: 'Kupuje klient' };
const WHEN: Record<string, string> = { asap: 'Jak najszybciej', '1-3': 'Za 1–3 mies.', '3-6': 'Za 3–6 mies.', elastycznie: 'Elastycznie' };
const STD: Record<string, string> = { odswiezenie: 'Odświeżenie', standard: 'Standard', premium: 'Premium' };

const localIso = (s: string) => new Date(+new Date(s) - new Date().getTimezoneOffset() * 6e4).toISOString().slice(0, 16);

export default function LeadDrawer({ id, edit }: { id: string; edit?: boolean }) {
  const { db, commit, go, openLead, closeDrawer } = useAdmin();
  const l = db.leads.find((x) => x.id === id);
  const [name, setName] = useState(l?.name || '');
  const [phone, setPhone] = useState(l?.phone || '');
  const [loc, setLoc] = useState(l?.location || '');
  const [slot, setSlot] = useState(l?.slot ? localIso(l.slot) : '');
  if (!l) return null;

  const saveSlot = () => {
    if (!slot) return;
    l.slot = new Date(slot).toISOString();
    if (l.status === 'nowe') l.status = 'ogledziny';
    commit();
    toast(`SMS do ${l.name}: oględziny ${fmtDate(l.slot, { day: 'numeric', month: 'long' })}, ${fmtTime(l.slot)}`);
    closeDrawer();
  };
  const saveEdit = () => {
    l.name = name;
    l.phone = phone;
    l.location = loc;
    commit();
    openLead(l.id);
  };
  const mkProject = () => {
    const { project, created } = createProject(db, l);
    if (created) {
      commit();
      toast('Utworzono budowę ' + project.id + ' — link do panelu klienta gotowy');
    }
    go('budowy/' + project.id);
    closeDrawer();
  };

  return (
    <>
      <span className="dim" style={{ fontSize: '12px' }}>
        {l.id} · {l.source} · {ago(l.created)}
      </span>
      <h2>
        {edit ? (
          <input className="in" id="eName" value={name} onChange={(e) => setName(e.target.value)} style={{ fontSize: '18px', height: '42px' }} />
        ) : (
          l.name
        )}
      </h2>
      <div style={{ display: 'flex', gap: '8px', alignItems: 'center', marginTop: '8px' }}>
        <Tag s={l.status} />
        <select
          className="in"
          id="dStatus"
          style={{ width: 'auto', height: '30px', fontSize: '12.5px' }}
          value={l.status}
          onChange={(e) => setLeadStatus(db, commit, l.id, e.target.value as typeof l.status)}
        >
          {STATUSES.map((s) => (
            <option key={s} value={s}>
              {ST[s][0]}
            </option>
          ))}
        </select>
      </div>
      <div className="est">
        <small>Wycena orientacyjna z formularza</small>
        <b>{l.estimate ? `${zl(l.estimate.min)} – ${zl(l.estimate.max)}` : '—'}</b>
        <span className="dim" style={{ fontSize: '12.5px' }}>
          {l.estimate ? `ok. ${l.estimate.weeks} tyg. prac` : ''}
          {l.quote && (
            <>
              {' '}
              · kosztorys: <b style={{ display: 'inline', fontSize: '13px', color: 'var(--text)' }}>{zl(l.quote.total)}</b>
            </>
          )}
        </span>
      </div>
      <dl className="dl">
        <dt>Telefon</dt>
        <dd>
          {edit ? (
            <input className="in" id="ePhone" value={phone} onChange={(e) => setPhone(e.target.value)} />
          ) : (
            <a href={`tel:${l.phone}`} style={{ color: 'var(--ice)' }}>
              {l.phone || '—'}
            </a>
          )}
        </dd>
        <dt>E-mail</dt>
        <dd>{l.email || '—'}</dd>
        <dt>Lokalizacja</dt>
        <dd>{edit ? <input className="in" id="eLoc" value={loc} onChange={(e) => setLoc(e.target.value)} /> : l.location}</dd>
        <dt>Projekt</dt>
        <dd>
          {TYPE[l.type]} · {l.area} m²{l.baths ? ` · ${l.baths} łaz.` : ''}
        </dd>
        <dt>Prace</dt>
        <dd>{l.services.map(svcName).join(', ')}</dd>
        <dt>Standard / stan</dt>
        <dd>
          {STD[l.standard]} · {l.cond === 'wtorny' ? 'rynek wtórny' : 'deweloperski'}
        </dd>
        <dt>Materiały</dt>
        <dd>{MAT[l.materials] || '—'}</dd>
        <dt>Start</dt>
        <dd>
          {(l.when && WHEN[l.when]) || '—'}
          {l.budget ? ` · budżet ${l.budget} tys.` : ''}
        </dd>
        <dt>Oględziny</dt>
        <dd>
          {l.slot ? `${fmtDate(l.slot, { weekday: 'long', day: 'numeric', month: 'long' })}, ${fmtTime(l.slot)}` : <span className="dim">nie umówiono</span>}
        </dd>
      </dl>
      {l.desc && (
        <>
          <div className="dsec">Opis klienta</div>
          <p className="muted">{l.desc}</p>
        </>
      )}
      {l.photos?.length > 0 && (
        <>
          <div className="dsec">Zdjęcia ({l.photos.length})</div>
          <div className="photos">
            {l.photos.map((p, i) => (
              <img key={i} src={p} alt="" />
            ))}
          </div>
        </>
      )}
      <div className="dsec">Umów oględziny</div>
      <div style={{ display: 'flex', gap: '8px' }}>
        <input type="datetime-local" className="in" id="dSlot" value={slot} onChange={(e) => setSlot(e.target.value)} />
        <button className="btn sec" id="dSlotSave" onClick={saveSlot}>
          Zapisz + SMS
        </button>
      </div>
      <div className="dacts">
        {edit && (
          <button className="btn" id="eSave" onClick={saveEdit}>
            Zapisz dane
          </button>
        )}
        <a className="btn" href={`#kosztorys/${l.id}`}>
          {l.quote ? 'Edytuj kosztorys' : 'Przygotuj kosztorys'}
        </a>
        <a className="btn sec" href={`tel:${l.phone}`}>
          Zadzwoń
        </a>
        <button className="btn sec" id="dSms" onClick={() => toast(`Szablon SMS wysłany do ${l.name}`)}>
          SMS
        </button>
        {l.status === 'zaakceptowane' && (
          <button className="btn amber" id="dProj" onClick={mkProject}>
            Utwórz budowę
          </button>
        )}
      </div>
    </>
  );
}
