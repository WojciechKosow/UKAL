import Link from 'next/link';
import { Chevron } from './icons';

/** Sekcja "Panel klienta" z makietą telefonu (strona główna, Jak pracujemy). */
export function PortalSection() {
  return (
    <section className="sec" id="panel">
      <div className="container portal">
        <div className="sr">
          <p className="eyebrow-s">Panel klienta</p>
          <h2>
            Twój remont.
            <br />
            <span className="mute">Zawsze pod ręką.</span>
          </h2>
          <p className="sub">Każdy klient dostaje własny panel. Widzisz postęp prac, zdjęcia z budowy i płatności — bez dzwonienia i dopytywania.</p>
          <ul className="plist">
            <li>
              <svg viewBox="0 0 24 24" fill="none" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="5" width="18" height="14" rx="2" />
                <circle cx="9" cy="11" r="2" />
                <path d="m21 16-5-5-8 8" />
              </svg>
              <div>
                <b>Dziennik budowy ze zdjęciami</b>
                <span>Po każdym etapie krótki wpis i zdjęcie — nawet gdy jesteś w pracy.</span>
              </div>
            </li>
            <li>
              <svg viewBox="0 0 24 24" fill="none" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                <path d="M9 12l2 2 4-4" />
                <path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z" />
              </svg>
              <div>
                <b>Prace dodatkowe tylko za Twoją zgodą</b>
                <span>Każda zmiana z ceną trafia do panelu. Akceptujesz ją, zanim zaczniemy.</span>
              </div>
            </li>
            <li>
              <svg viewBox="0 0 24 24" fill="none" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="6" width="18" height="13" rx="2" />
                <path d="M3 10h18M7 15h3" />
              </svg>
              <div>
                <b>Płatności w transzach, po etapach</b>
                <span>Płacisz za to, co już zostało zrobione. Terminy i kwoty widzisz z góry.</span>
              </div>
            </li>
            <li>
              <svg viewBox="0 0 24 24" fill="none" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" />
                <path d="M14 3v5h5M9 13h6M9 17h4" />
              </svg>
              <div>
                <b>Dokumenty w jednym miejscu</b>
                <span>Kosztorys, umowa, protokoły pomiarów i odbioru — zawsze do pobrania.</span>
              </div>
            </li>
          </ul>
          <div className="ctas" style={{ margin: '34px 0 0' }}>
            <a className="link" href="/panel-klienta">
              Zobacz przykładowy panel <Chevron />
            </a>
          </div>
        </div>
        <div className="phone-wrap sr d-2" aria-hidden="true">
          <div className="phone">
            <div className="screen">
              <div className="notch"></div>
              <div className="ps-top">
                <div>
                  <small>Mieszkanie 68 m²</small>
                  <br />
                  <b>Twój remont</b>
                </div>
                <small>SOB-4821</small>
              </div>
              <div className="ring">
                <svg viewBox="0 0 64 64">
                  <circle cx="32" cy="32" r="26" fill="none" stroke="rgba(255,255,255,.08)" strokeWidth="6" />
                  <circle
                    cx="32"
                    cy="32"
                    r="26"
                    fill="none"
                    stroke="url(#rg)"
                    strokeWidth="6"
                    strokeLinecap="round"
                    strokeDasharray="163.4"
                    strokeDashoffset="62"
                    transform="rotate(-90 32 32)"
                  />
                  <defs>
                    <linearGradient id="rg">
                      <stop stopColor="#a9bcff" />
                      <stop offset="1" stopColor="#ffe2bd" />
                    </linearGradient>
                  </defs>
                  <text x="32" y="37" textAnchor="middle" fill="#fff" fontSize="14" fontWeight="600" fontFamily="Inter,sans-serif">
                    62%
                  </text>
                </svg>
                <div className="t">
                  <b>Płytki i łazienka</b>
                  <span>Etap 5 z 7 · odbiór za ok. 3 tyg.</span>
                </div>
              </div>
              <div className="ps-card amber">
                <div className="h">
                  <span>Prace dodatkowe · A-07</span>
                  <span>650 zł</span>
                </div>
                <p>Przeniesienie punktu wodnego pod umywalkę wolnostojącą.</p>
                <div className="acts">
                  <span>Pytanie</span>
                  <span className="y">Akceptuję</span>
                </div>
              </div>
              <div className="ps-card">
                <div className="h">
                  <span>Dziennik · dziś 15:10</span>
                  <span>Łukasz</span>
                </div>
                <img src="/assets/img/bath_black_s.webp" alt="" />
                <p>Płytki 120×60 za WC położone. Jutro wnęka i podświetlenie LED.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/** Pasek CTA "Masz już zakres?" (Usługi, Realizacje, Jak pracujemy). */
export function BandCta({ style }: { style?: React.CSSProperties }) {
  return (
    <section className="sec" style={style}>
      <div className="container">
        <div className="band sr" data-hide-fcta="">
          <div className="in">
            <div>
              <p className="eyebrow-s">Wycena online</p>
              <h2>
                Masz już zakres?
                <br />
                <span className="mute">Sprawdź koszt w 2 minuty.</span>
              </h2>
              <p className="sub">Widełki od razu, oględziny w wybranym terminie, dokładny kosztorys w panelu klienta.</p>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', alignItems: 'flex-start' }}>
              <Link className="btn glow" href="/wycena">
                Rozpocznij wycenę
              </Link>
              <a className="link" href="tel:+48577067956">
                lub zadzwoń: 577 067 956
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
