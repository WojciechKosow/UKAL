'use client';
import { useRef, useState, type FormEvent } from 'react';
import { nextId, ukalLoad, ukalSave } from '@/lib/db';
import { replayClass } from '@/lib/format';
import { toast } from '@/lib/toast';

/** Formularz "Oddzwonimy" — zapisuje zgłoszenie jako lead ze źródłem "kontakt". */
export default function ContactForm() {
  const form = useRef<HTMLFormElement>(null);
  const [ok, setOk] = useState(false);
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = e.currentTarget;
    const val = (n: string) => (f.elements.namedItem(n) as HTMLInputElement).value;
    const name = val('cName').trim(),
      phone = val('cPhone').trim();
    if (name.length < 2 || phone.replace(/\D/g, '').length < 9) {
      replayClass(form.current, 'shake');
      return toast('Podaj imię i numer telefonu');
    }
    const db = ukalLoad();
    const id = nextId(
      db.leads.map((l) => l.id),
      'UK',
    );
    db.leads.unshift({
      id,
      created: new Date().toISOString(),
      name,
      phone,
      email: '',
      type: 'wybrane',
      area: 0,
      baths: 0,
      services: [],
      standard: 'standard',
      cond: 'wtorny',
      materials: 'wspolnie',
      when: 'elastycznie',
      budget: '',
      location: 'Łódź',
      desc: val('cMsg').trim() || 'Prośba o kontakt (' + val('cTopic') + ')',
      photos: [],
      slot: null,
      status: 'nowe',
      estimate: null,
      source: 'kontakt',
    });
    ukalSave(db);
    f.reset();
    setOk(true);
  };
  return (
    <>
      <form className="cform" id="cform" noValidate ref={form} onSubmit={submit}>
        <div className="grid2">
          <div className="field">
            <input id="cName" name="cName" placeholder=" " autoComplete="name" />
            <label htmlFor="cName">Imię</label>
          </div>
          <div className="field">
            <input id="cPhone" name="cPhone" placeholder=" " inputMode="tel" autoComplete="tel" />
            <label htmlFor="cPhone">Telefon</label>
          </div>
        </div>
        <div className="field">
          <select id="cTopic" name="cTopic">
            <option>Łazienka</option>
            <option>Mieszkanie pod klucz</option>
            <option>Wybrane prace</option>
            <option>Inne</option>
          </select>
          <label htmlFor="cTopic">Temat</label>
        </div>
        <div className="field">
          <textarea id="cMsg" name="cMsg" placeholder=" "></textarea>
          <label htmlFor="cMsg">Kilka słów (opcjonalnie)</label>
        </div>
        <button className="btn" type="submit" style={{ justifySelf: 'start' }}>
          Poproś o telefon
        </button>
      </form>
      <div className={'ok-inline' + (ok ? ' on' : '')} id="cOk">
        ✓ Dziękujemy — oddzwonimy w ciągu dnia roboczego.
      </div>
    </>
  );
}
