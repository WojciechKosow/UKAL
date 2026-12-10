'use client';
import { useEffect, useRef, useState } from 'react';
import { GALLERY_CATS } from '@/lib/db';
import { toast } from '@/lib/toast';
import type { GalleryCat, GalleryItem } from '@/lib/types';
import { useAdmin } from './AdminApp';

export const gPhotos = (x: GalleryItem) => (x.photos && x.photos.length ? x.photos : [x.src]);

export default function Realizacje() {
  const { db, commit, openGallery, ui, setUi } = useAdmin();
  const [over, setOver] = useState(false);
  const [confirm, setConfirm] = useState<string | null>(null);
  const confirmT = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(confirmT.current), []);
  const G = db.gallery;
  const gCat = ui.gCat;
  const list = G.filter((x) => !gCat || x.cat === gCat);

  const act = (x: GalleryItem, a: string) => {
    const i = G.findIndex((g) => g.id === x.id);
    if (a === 'edit') return openGallery(x);
    if (a === 'feat') {
      if (!x.featured && G.filter((g) => g.featured && g.visible).length >= 5)
        return toast('Na stronie głównej mieści się 5 realizacji — najpierw zdejmij jedną');
      x.featured = !x.featured;
    } else if (a === 'vis') x.visible = !x.visible;
    else if (a === 'del') {
      if (confirm !== x.id) {
        setConfirm(x.id);
        clearTimeout(confirmT.current);
        confirmT.current = setTimeout(() => setConfirm(null), 2500);
        return;
      }
      setConfirm(null);
      G.splice(i, 1);
      toast('Realizacja usunięta');
    }
    commit();
  };
  const move = (x: GalleryItem, d: number) => {
    const i = G.findIndex((g) => g.id === x.id),
      j = i + d;
    if (j < 0 || j >= G.length) return;
    [G[i], G[j]] = [G[j], G[i]];
    commit();
  };

  return (
    <>
      <div className="top">
        <div>
          <h1>Realizacje</h1>
          <p>Każda realizacja to osobna galeria na stronie — zdjęcia, opis i zakres prac.</p>
        </div>
        <div className="acts">
          <a className="btn sec" href="/realizacje" target="_blank">
            Podgląd strony ↗
          </a>
          <button className="btn" id="gNew" onClick={() => openGallery(null)}>
            + Nowa realizacja
          </button>
        </div>
      </div>
      <label
        className={'gdrop' + (over ? ' over' : '')}
        id="gDrop"
        onDragOver={(e) => {
          e.preventDefault();
          setOver(true);
        }}
        onDragEnter={(e) => {
          e.preventDefault();
          setOver(true);
        }}
        onDragLeave={(e) => {
          e.preventDefault();
          setOver(false);
        }}
        onDrop={(e) => {
          e.preventDefault();
          setOver(false);
          openGallery(null, [...e.dataTransfer.files]);
        }}
      >
        <input
          type="file"
          id="gFiles"
          accept="image/*"
          multiple
          hidden
          onChange={(e) => {
            const f = [...(e.target.files || [])];
            e.target.value = '';
            openGallery(null, f);
          }}
        />
        <span className="gd-ic">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 16V4M7 9l5-5 5 5" />
            <path d="M4 16v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3" />
          </svg>
        </span>
        <b>Wrzuć zdjęcia z nowej realizacji</b>
        <span>Przeciągnij tutaj albo kliknij — otworzy się formularz z opisem.</span>
      </label>
      <div className="tools" style={{ marginTop: '16px' }}>
        <div className="seg" id="gSeg">
          <button data-c="" className={gCat === '' ? 'on' : ''} onClick={() => setUi({ gCat: '' })}>
            Wszystkie
          </button>
          {(Object.entries(GALLERY_CATS) as [GalleryCat, string][]).map(([k, v]) => (
            <button key={k} data-c={k} className={gCat === k ? 'on' : ''} onClick={() => setUi({ gCat: k })}>
              {v}
            </button>
          ))}
        </div>
        <span className="dim" id="gCnt" style={{ marginLeft: 'auto', fontSize: '12.5px' }}>
          {`${G.length} realizacji · ${G.filter((x) => x.visible).length} na stronie · ${G.filter((x) => x.featured && x.visible).length}/5 na głównej`}
        </span>
      </div>
      <div className="ggrid" id="gGrid">
        {list.length ? (
          list.map((x) => {
            const i = G.indexOf(x),
              ph = gPhotos(x),
              meta = [GALLERY_CATS[x.cat], x.place, x.area && x.area + ' m²', x.weeks && x.weeks + ' tyg.'].filter(Boolean).join(' · ');
            return (
              <div className={'gitem ' + (x.visible ? '' : 'off')} data-id={x.id} key={x.id}>
                <div className="gimg" data-a="edit" onClick={() => act(x, 'edit')}>
                  <img src={ph[0]} alt="" loading="lazy" />
                  <div className="gbadges">
                    {x.featured && <span className="gb amb">★ Strona główna</span>}
                    {!x.visible && <span className="gb">Ukryta</span>}
                  </div>
                  {ph.length > 1 && <span className="gb gcount">{ph.length} zdjęć</span>}
                  <div className="gmove" onClick={(e) => e.stopPropagation()}>
                    <button data-mv="-1" disabled={i === 0} title="Wcześniej" onClick={() => move(x, -1)}>
                      ‹
                    </button>
                    <button data-mv="1" disabled={i === G.length - 1} title="Później" onClick={() => move(x, 1)}>
                      ›
                    </button>
                  </div>
                </div>
                <div className="gbody">
                  <b className="gt">{x.title}</b>
                  <span className="gm">{meta}</span>
                  <div className="gacts">
                    <button className="btn sm" data-a="edit" onClick={() => act(x, 'edit')}>
                      Edytuj
                    </button>
                    <button className="btn sec sm" data-a="feat" title="Strona główna" onClick={() => act(x, 'feat')}>
                      {x.featured ? '★' : '☆'}
                    </button>
                    <button className="btn sec sm" data-a="vis" onClick={() => act(x, 'vis')}>
                      {x.visible ? 'Ukryj' : 'Pokaż'}
                    </button>
                    <button className="btn sec sm" data-a="del" style={{ marginLeft: 'auto', color: 'var(--red)' }} onClick={() => act(x, 'del')}>
                      {confirm === x.id ? 'Na pewno?' : 'Usuń'}
                    </button>
                  </div>
                </div>
              </div>
            );
          })
        ) : (
          <div className="empty">Brak realizacji w tej kategorii</div>
        )}
      </div>
    </>
  );
}
