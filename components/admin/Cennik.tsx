'use client';
import { useRef, useState } from 'react';
import { ukalReset, ukalSave } from '@/lib/db';
import { toast } from '@/lib/toast';
import type { Condition, Pricing, Standard } from '@/lib/types';
import { useAdmin } from './AdminApp';

type RateKey = Exclude<keyof Pricing, 'std' | 'cond' | 'spread' | 'weekly'>;
const R: [RateKey, string, string][] = [
  ['lazienka', 'Łazienka pod klucz', 'zł / łazienkę'],
  ['gladzie', 'Gładzie i malowanie', 'zł / m² mieszkania'],
  ['plytki', 'Płytki', 'zł / m²'],
  ['panele', 'Panele / LVT', 'zł / m²'],
  ['gk', 'Zabudowy GK', 'zł / m² mieszkania'],
  ['drzwi', 'Montaż drzwi', 'zł / szt.'],
  ['elektryka', 'Elektryka', 'zł / m² mieszkania'],
  ['hydraulika', 'Hydraulika', 'zł / m² mieszkania'],
];
const M: [string, string][] = [
  ['std.odswiezenie', 'Standard: odświeżenie'],
  ['std.standard', 'Standard: standard'],
  ['std.premium', 'Standard: premium'],
  ['cond.deweloperski', 'Stan deweloperski'],
  ['cond.wtorny', 'Rynek wtórny (skucia)'],
];

export default function Cennik() {
  const { db, replace } = useAdmin();
  const root = useRef<HTMLDivElement>(null);
  const [gen, setGen] = useState(0);
  const P = db.pricing;
  const mult = (k: string) => {
    const [a, b] = k.split('.');
    return a === 'std' ? P.std[b as Standard] : P.cond[b as Condition];
  };

  const save = () => {
    const el = root.current!;
    el.querySelectorAll<HTMLInputElement>('[data-p]').forEach((i) => (P[i.dataset.p as RateKey] = parseFloat(i.value) || 0));
    el.querySelectorAll<HTMLInputElement>('[data-m]').forEach((i) => {
      const [a, b] = i.dataset.m!.split('.');
      const v = parseFloat(i.value.replace(',', '.')) || 1;
      if (a === 'std') P.std[b as Standard] = v;
      else P.cond[b as Condition] = v;
    });
    P.spread = (parseFloat(el.querySelector<HTMLInputElement>('#cSp')!.value) || 12) / 100;
    P.weekly = parseFloat(el.querySelector<HTMLInputElement>('#cWk')!.value) || 9500;
    ukalSave(db);
    replace(db);
    toast('Cennik zapisany — wycena online używa nowych stawek');
  };

  return (
    <div ref={root}>
      <div className="top">
        <div>
          <h1>Cennik i ustawienia</h1>
          <p>Stawki zasilają wycenę online na stronie i domyślne pozycje kosztorysu.</p>
        </div>
        <div className="acts">
          <button
            className="btn sec"
            id="reset"
            onClick={() => {
              replace(ukalReset());
              setGen((g) => g + 1);
              toast('Przywrócono dane demo');
            }}
          >
            Przywróć dane demo
          </button>
          <button className="btn" id="saveP" onClick={save}>
            Zapisz
          </button>
        </div>
      </div>
      <div className="grid settings" key={gen}>
        <div className="card">
          <h3>
            Robocizna netto <small>orientacyjnie</small>
          </h3>
          <div id="rates">
            {R.map((r) => (
              <div className="set-r" key={r[0]}>
                <div>
                  {r[1]}
                  <small>{r[2]}</small>
                </div>
                <input className="in" data-p={r[0]} defaultValue={P[r[0]]} />
              </div>
            ))}
          </div>
        </div>
        <div className="grid" style={{ alignContent: 'start' }}>
          <div className="card">
            <h3>Mnożniki</h3>
            <div id="mults">
              {M.map((r) => (
                <div className="set-r" key={r[0]}>
                  <div>{r[1]}</div>
                  <input className="in" data-m={r[0]} defaultValue={mult(r[0])} />
                </div>
              ))}
            </div>
          </div>
          <div className="card">
            <h3>Wycena online</h3>
            <div id="calc">
              <div className="set-r">
                <div>
                  Rozpiętość widełek<small>± od wyliczonej kwoty</small>
                </div>
                <input className="in" id="cSp" defaultValue={Math.round(P.spread * 100) + '%'} />
              </div>
              <div className="set-r">
                <div>
                  Wydajność ekipy<small>zł robocizny / tydzień — do szacowania czasu</small>
                </div>
                <input className="in" id="cWk" defaultValue={P.weekly} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
