'use client';
import { useEffect, useRef, useState } from 'react';
import { GALLERY_CATS, SERVICES } from '@/lib/db';
import { shrinkImage } from '@/lib/format';
import { toast } from '@/lib/toast';
import type { GalleryCat, GalleryItem, ServiceId } from '@/lib/types';
import { useAdmin } from './AdminApp';
import { gPhotos } from './Realizacje';

export default function GalleryForm({ item, files }: { item: GalleryItem | null; files?: File[] }) {
  const { db, commit, closeDrawer, shakeDrawer, ui } = useAdmin();
  const isNew = !item;
  const [F, setF] = useState<GalleryItem>(() =>
    item
      ? { ...item, photos: [...gPhotos(item)], services: [...(item.services || [])] }
      : {
          id: 'G-' + Date.now().toString(36),
          src: '',
          photos: [],
          title: '',
          cat: (ui.gCat || 'laz') as GalleryCat,
          place: '',
          area: '',
          weeks: '',
          services: [],
          desc: '',
          visible: true,
          featured: false,
          created: new Date().toISOString(),
        },
  );
  const [busy, setBusy] = useState(false);
  const [over, setOver] = useState(false);
  const [err, setErr] = useState('');
  const dragI = useRef<number | null>(null);
  const set = (p: Partial<GalleryItem>) => setF((f) => ({ ...f, ...p }));

  const addF = async (fs: FileList | File[]) => {
    const list = [...fs].filter((f) => f.type.startsWith('image/')).slice(0, 8 - F.photos.length);
    if (!list.length) return;
    setBusy(true);
    for (const f of list) {
      const d = await shrinkImage(f, 1100, 0.74);
      if (d) setF((x) => (x.photos.length < 8 ? { ...x, photos: [...x.photos, d] } : x));
    }
    setBusy(false);
  };
  useEffect(() => {
    if (files && files.length) addF(files);
  }, []);

  const save = () => {
    const e = !F.photos.length ? 'Dodaj przynajmniej jedno zdjęcie.' : !F.title.trim() ? 'Wpisz tytuł realizacji.' : '';
    if (e) {
      setErr(e);
      shakeDrawer();
      return;
    }
    const out: GalleryItem = { ...F, featured: F.featured && F.visible, title: F.title.trim(), src: F.photos[0] };
    if (out.featured && !(item && item.featured) && db.gallery.filter((g) => g.featured && g.visible && g.id !== out.id).length >= 5) {
      out.featured = false;
      toast('Strona główna jest pełna (5) — realizacja trafi do galerii');
    }
    const i = db.gallery.findIndex((g) => g.id === out.id);
    const prev = i >= 0 ? db.gallery[i] : null;
    if (i >= 0) db.gallery[i] = out;
    else db.gallery.unshift(out);
    if (commit() === false) {
      if (i < 0) db.gallery.shift();
      else if (prev) db.gallery[i] = prev;
      return;
    }
    closeDrawer();
    toast(isNew ? `Opublikowano „${out.title}” — widać na stronie` : 'Zapisano zmiany');
  };

  const meta = [GALLERY_CATS[F.cat], F.place].filter(Boolean).join(' · ');

  return (
    <>
      <span className="dim" style={{ fontSize: '12px' }}>
        {isNew ? 'Nowa realizacja' : 'Edycja · ' + F.id}
      </span>
      <h2>{isNew ? 'Dodaj realizację' : 'Edytuj realizację'}</h2>
      <div className="gpv" id="gPv">
        {F.photos.length ? (
          <>
            <div className="tile-pv">
              <img src={F.photos[0]} alt="" />
              <div className="cap">
                <small>{meta}</small>
                <span>{F.title || 'Tytuł realizacji'}</span>
              </div>
              {F.photos.length > 1 && <em>{F.photos.length} zdjęć</em>}
            </div>
            <p className="fhint" style={{ textAlign: 'center', marginTop: '8px' }}>
              Tak będzie wyglądać na stronie
            </p>
          </>
        ) : (
          <div className="tile-pv empty">
            <span>Podgląd pojawi się po dodaniu zdjęć</span>
          </div>
        )}
      </div>
      <div className="dsec">
        Zdjęcia <span className="req">*</span>
        <span className="dim" id="fPhN" style={{ float: 'right', textTransform: 'none', letterSpacing: 0 }}>
          {F.photos.length} / 8
        </span>
      </div>
      <div
        className={'fph' + (over ? ' over' : '') + (busy ? ' busy' : '')}
        id="fPh"
        onDragStart={(e) => {
          const it = (e.target as HTMLElement).closest<HTMLElement>('.fpi');
          if (it) dragI.current = +it.dataset.i!;
        }}
        onDragOver={(e) => {
          e.preventDefault();
          setOver(true);
        }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setOver(false);
          const it = (e.target as HTMLElement).closest<HTMLElement>('.fpi');
          const from = dragI.current;
          dragI.current = null;
          if (from !== null && it) {
            const j = +it.dataset.i!;
            setF((x) => {
              const photos = [...x.photos];
              const [p] = photos.splice(from, 1);
              photos.splice(j, 0, p);
              return { ...x, photos };
            });
            return;
          }
          if (e.dataTransfer.files.length) addF(e.dataTransfer.files);
        }}
      >
        {F.photos.map((p, i) => (
          <div
            key={i + p.slice(-24)}
            className={'fpi ' + (i === 0 ? 'cover' : '')}
            data-i={i}
            draggable
            onClick={() => {
              if (i > 0) {
                const photos = [...F.photos];
                const [x] = photos.splice(i, 1);
                photos.unshift(x);
                set({ photos });
                toast('Ustawiono okładkę');
              }
            }}
          >
            <img src={p} alt="" />
            {i === 0 && <span className="cv">Okładka</span>}
            <button
              type="button"
              data-rm={i}
              aria-label="Usuń"
              onClick={(e) => {
                e.stopPropagation();
                set({ photos: F.photos.filter((_, j) => j !== i) });
              }}
            >
              ×
            </button>
          </div>
        ))}
        {F.photos.length < 8 && (
          <label className="fadd" id="fAdd">
            <input
              type="file"
              accept="image/*"
              multiple
              hidden
              id="fFiles"
              onChange={(e) => {
                if (e.target.files) addF(e.target.files);
                e.target.value = '';
              }}
            />
            <span>+</span>
            <b>Dodaj</b>
          </label>
        )}
      </div>
      <p className="fhint">Pierwsze zdjęcie to okładka. Kliknij inne zdjęcie, aby ustawić je jako okładkę. Do 8 zdjęć.</p>
      <div className="dsec">Opis</div>
      <div className="ff">
        <label>
          Tytuł <span className="req">*</span>
        </label>
        <input
          className="in"
          id="fTitle"
          maxLength={70}
          placeholder="Np. Łazienka z czarnym marmurem i drewnem"
          value={F.title}
          onChange={(e) => set({ title: e.target.value })}
        />
        <span className="fc" id="fTitleC">
          {(F.title || '').length}/70
        </span>
      </div>
      <div className="ff">
        <label>Kategoria</label>
        <div className="fseg" id="fCat">
          {(Object.entries(GALLERY_CATS) as [GalleryCat, string][]).map(([k, v]) => (
            <button type="button" key={k} data-v={k} className={F.cat === k ? 'on' : ''} onClick={() => set({ cat: k })}>
              {v}
            </button>
          ))}
        </div>
      </div>
      <div className="f3">
        <div className="ff">
          <label>Miejsce</label>
          <input className="in" id="fPlace" placeholder="Łódź, Widzew" value={F.place} onChange={(e) => set({ place: e.target.value })} />
        </div>
        <div className="ff">
          <label>Metraż</label>
          <div className="fsuf">
            <input
              className="in"
              id="fArea"
              inputMode="numeric"
              placeholder="—"
              value={F.area}
              onChange={(e) => set({ area: e.target.value.replace(/\D/g, '').slice(0, 4) })}
            />
            <i>m²</i>
          </div>
        </div>
        <div className="ff">
          <label>Czas prac</label>
          <div className="fsuf">
            <input
              className="in"
              id="fWeeks"
              inputMode="numeric"
              placeholder="—"
              value={F.weeks}
              onChange={(e) => set({ weeks: e.target.value.replace(/\D/g, '').slice(0, 2) })}
            />
            <i>tyg.</i>
          </div>
        </div>
      </div>
      <div className="ff">
        <label>Zakres prac</label>
        <div className="fchips" id="fSvc">
          {SERVICES.map((s) => (
            <button
              type="button"
              key={s.id}
              data-v={s.id}
              className={F.services.includes(s.id) ? 'on' : ''}
              onClick={() => set({ services: F.services.includes(s.id) ? F.services.filter((x) => x !== s.id) : [...F.services, s.id as ServiceId] })}
            >
              {s.short}
            </button>
          ))}
        </div>
      </div>
      <div className="ff">
        <label>Opis (opcjonalnie)</label>
        <textarea
          className="in"
          id="fDesc"
          maxLength={320}
          placeholder="Co było do zrobienia, jakie materiały, co było wyzwaniem…"
          value={F.desc || ''}
          onChange={(e) => set({ desc: e.target.value })}
        ></textarea>
        <span className="fc" id="fDescC">
          {(F.desc || '').length}/320
        </span>
      </div>
      <div className="dsec">Publikacja</div>
      <label className="frow">
        <div>
          <b>Widoczna na stronie</b>
          <span>W galerii „Realizacje”</span>
        </div>
        <input type="checkbox" className="tgl" id="fVis" checked={F.visible} onChange={(e) => set({ visible: e.target.checked })} />
      </label>
      <label className="frow">
        <div>
          <b>Na stronie głównej</b>
          <span>Maks. 5 realizacji</span>
        </div>
        <input type="checkbox" className="tgl" id="fFeat" checked={F.featured} onChange={(e) => set({ featured: e.target.checked })} />
      </label>
      <div className="ferr" id="fErr">
        {err}
      </div>
      <div className="fbar">
        <button className="btn sec" id="fCancel" onClick={closeDrawer}>
          Anuluj
        </button>
        <button className="btn" id="fSave" onClick={save}>
          {isNew ? 'Opublikuj realizację' : 'Zapisz zmiany'}
        </button>
      </div>
    </>
  );
}
