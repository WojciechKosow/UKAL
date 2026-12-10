'use client';
import { DAY, projPct } from '@/lib/admin';
import { fmtTime, ini } from '@/lib/format';
import { toast } from '@/lib/toast';
import { useAdmin } from './AdminApp';
import { CInput } from './ui';

const times = (v: string) =>
  v
    .split(',')
    .map((x) => x.trim())
    .filter((x) => /^\d{1,2}:\d{2}$/.test(x));

interface Bar {
  crew: string;
  t: string;
  s: string;
  e: string;
  c: string;
  href?: string;
}

export default function Harmonogram() {
  const { db, commit, go, openLead, ui, setUi } = useAdmin();
  const weeks = ui.weeks;
  const s = new Date();
  s.setHours(0, 0, 0, 0);
  s.setDate(s.getDate() - ((s.getDay() + 6) % 7));
  const N = weeks * 7,
    end = +s + N * DAY;
  const pos = (d: string | number) => Math.max(0, Math.min(100, ((+new Date(d) - +s) / (N * DAY)) * 100));
  const days = [...Array(N)].map((_, i) => new Date(+s + i * DAY));
  const cols = { gridTemplateColumns: `repeat(${N},1fr)` };
  const bars: Bar[] = [];
  db.projects.forEach((p) =>
    bars.push({ crew: p.crew, t: `${p.id} · ${p.client}`, s: p.start, e: p.end, c: projPct(p) === 0 ? 'amb' : '', href: 'budowy/' + p.id }),
  );
  db.calendar.forEach((c) => bars.push({ crew: c.crew, t: c.title, s: c.start, e: c.end, c: 'gr' }));
  const og = db.leads.filter((l) => l.slot && +new Date(l.slot) > +s && +new Date(l.slot) < end);
  const cells = days.map((d, i) => <div key={i} className={`cell ${d.getDay() % 6 === 0 ? 'we' : ''}`}></div>);

  return (
    <>
      <div className="top">
        <div>
          <h1>Harmonogram</h1>
          <p>Ekipy, budowy i oględziny na najbliższe 6 tygodni.</p>
        </div>
        <div className="acts">
          <div className="seg" id="gZoom">
            {[6, 10].map((w) => (
              <button key={w} className={weeks === w ? 'on' : ''} data-w={w} onClick={() => setUi({ weeks: w })}>
                {w} tyg.
              </button>
            ))}
          </div>
        </div>
      </div>
      <div className="card gantt">
        <div className="g-in" id="gantt">
          <div className="g-head">
            <div></div>
            <div className="g-days" style={cols}>
              {days.map((d, i) => (
                <div key={i} className={`${d.getDay() === 1 ? 'wk' : ''} ${d.getDay() % 6 === 0 ? 'we' : ''}`}>
                  {d.getDay() === 1 ? d.toLocaleDateString('pl-PL', { day: 'numeric', month: 'short' }) : d.getDate()}
                </div>
              ))}
            </div>
          </div>
          {db.settings.crews.map((cr) => (
            <div className="g-row" key={cr}>
              <div className="lbl">
                <div className="av" style={{ width: '28px', height: '28px', fontSize: '10.5px' }}>
                  {ini(cr)}
                </div>
                {cr}
              </div>
              <div className="g-days" style={cols}>
                {cells}
                {bars
                  .filter((b) => b.crew === cr && +new Date(b.e) > +s && +new Date(b.s) < end)
                  .map((b, i) => (
                    <div
                      key={i}
                      className={`gbar ${b.c}`}
                      style={{ left: `${pos(b.s)}%`, width: `calc(${pos(b.e) - pos(b.s)}% - 4px)` }}
                      onClick={b.href ? () => go(b.href!) : undefined}
                      title={b.t}
                    >
                      {b.t}
                    </div>
                  ))}
              </div>
            </div>
          ))}
          <div className="g-row">
            <div className="lbl">
              <div className="av" style={{ width: '28px', height: '28px', fontSize: '10.5px', background: '#fff', color: '#0a0f1c' }}>
                O
              </div>
              Oględziny
            </div>
            <div className="g-days" style={cols}>
              {cells}
              {og.map((l) => (
                <div
                  key={l.id}
                  className="gdot"
                  style={{ left: `calc(${pos(new Date(l.slot!).setHours(12))}% - 10px)` }}
                  data-lead={l.id}
                  title={`${l.name} ${fmtTime(l.slot!)}`}
                  onClick={() => openLead(l.id)}
                >
                  {ini(l.name)}
                </div>
              ))}
            </div>
          </div>
          <div className="today" style={{ left: `calc(150px + (100% - 150px) * ${pos(Date.now()) / 100})` }}></div>
        </div>
      </div>
      <div className="grid three" style={{ marginTop: '14px' }}>
        <div className="card">
          <h3>Najbliższy wolny termin</h3>
          <p className="muted" style={{ fontSize: '13px', marginBottom: '12px' }}>
            Wyświetlany na stronie w sekcji „Jak pracujemy”.
          </p>
          <CInput
            type="date"
            className="in"
            id="nextStartIn"
            value={new Date(db.settings.nextStart).toISOString().slice(0, 10)}
            onCommit={(v) => {
              if (!v) return;
              db.settings.nextStart = new Date(v + 'T08:00').toISOString();
              commit();
              toast('Termin na stronie zaktualizowany');
            }}
          />
        </div>
        <div className="card">
          <h3>Godziny oględzin</h3>
          <p className="muted" style={{ fontSize: '13px', marginBottom: '12px' }}>
            Dni robocze, rozdzielone przecinkami.
          </p>
          <CInput
            className="in"
            id="slotIn"
            value={db.settings.slotTimes.join(', ')}
            onCommit={(v) => {
              db.settings.slotTimes = times(v);
              commit();
              toast('Godziny oględzin zapisane');
            }}
          />
        </div>
        <div className="card">
          <h3>Soboty</h3>
          <p className="muted" style={{ fontSize: '13px', marginBottom: '12px' }}>
            Puste pole = brak oględzin w soboty.
          </p>
          <CInput
            className="in"
            id="satIn"
            value={db.settings.satTimes.join(', ')}
            onCommit={(v) => {
              db.settings.satTimes = times(v);
              commit();
              toast('Soboty zapisane');
            }}
          />
        </div>
      </div>
    </>
  );
}
