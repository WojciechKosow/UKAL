import Link from 'next/link';
import Hero from '@/components/site/Hero';
import Gallery from '@/components/site/Gallery';
import NextStart from '@/components/site/NextStart';
import { PortalSection } from '@/components/site/Sections';
import { Chevron } from '@/components/site/icons';
import { pageMeta } from '@/lib/meta';

export const metadata = pageMeta(
  'UKAL Remonty — Kompleksowe wykończenia wnętrz · Łódź i okolice',
  'Gładzie, płytki, zabudowy GK, panele i LVT, łazienki od A do Z, elektryka i hydraulika. Wycena online w 2 minuty i panel klienta z postępem prac. Łódź i okolice.',
);

export default function HomePage() {
  return (
    <main>
      <Hero />
      <section className="statement">
        <div className="container">
          <p className="big sr">
            Każdy remont ocenia się w&nbsp;jednym momencie. <b>Kiedy zapalasz światło.</b>
          </p>
          <div className="bar sr d-1"></div>
          <div className="pillars">
            <div className="pillar sr d-1">
              <h3>Gładź pod światłem bocznym</h3>
              <p>Ściany sprawdzamy lampą pod kątem, zanim wejdzie farba. Nierówność widać wtedy, a nie po przeprowadzce.</p>
            </div>
            <div className="pillar sr d-2">
              <h3>Fuga w jednej linii</h3>
              <p>Płytki rozplanowane przed cięciem — także wielki format i&nbsp;rysunek marmuru, który ma się ciągnąć przez ścianę.</p>
            </div>
            <div className="pillar sr d-3">
              <h3>Instalacje, których nie widać</h3>
              <p>Elektryka, hydraulika i&nbsp;oświetlenie LED w&nbsp;jednym zespole. Bez przerzucania odpowiedzialności między ekipami.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="sec" style={{ paddingTop: '20px' }}>
        <div className="container">
          <div className="sec-head">
            <div className="sr">
              <p className="eyebrow-s">Realizacje</p>
              <h2>
                Wnętrza po naszej pracy.
                <br />
                <span className="mute">Bez filtrów i aranżacji.</span>
              </h2>
            </div>
            <Link className="link sr d-1" href="/realizacje">
              Wszystkie realizacje <Chevron />
            </Link>
          </div>
          <Gallery mode="featured" />
        </div>
      </section>
      <section className="sec" style={{ paddingTop: '40px' }}>
        <div className="container">
          <div className="sec-head">
            <div className="sr">
              <p className="eyebrow-s">Usługi</p>
              <h2>
                Jeden zespół.
                <br />
                <span className="mute">Cały zakres wykończenia.</span>
              </h2>
            </div>
            <Link className="link sr d-1" href="/uslugi">
              Wszystkie usługi <Chevron />
            </Link>
          </div>
          <div className="svc-grid">
            <article className="svc sr">
              <div className="ic">
                <svg viewBox="0 0 24 24" fill="none" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M4 20h16M7 20V9a5 5 0 0 1 10 0v11" />
                  <path d="M9.5 13h5" />
                </svg>
              </div>
              <h3>Łazienki od A do Z</h3>
              <p>Od skucia starych płytek po biały montaż, oświetlenie i silikon. Jeden termin, jedna odpowiedzialność.</p>
            </article>
            <article className="svc sr d-1">
              <div className="ic">
                <svg viewBox="0 0 24 24" fill="none" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="4" y="3" width="13" height="6" rx="1.5" />
                  <path d="M17 6h2.5v5H11v3" />
                  <rect x="9.5" y="14" width="3" height="7" rx="1" />
                </svg>
              </div>
              <h3>Gładzie i malowanie</h3>
              <p>Ściany i sufity gotowe na trudne światło — także na ciemne, głębokie kolory.</p>
            </article>
            <article className="svc sr d-2">
              <div className="ic">
                <svg viewBox="0 0 24 24" fill="none" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="3" y="3" width="8" height="8" rx="1" />
                  <rect x="13" y="3" width="8" height="8" rx="1" />
                  <rect x="3" y="13" width="8" height="8" rx="1" />
                  <rect x="13" y="13" width="8" height="8" rx="1" />
                </svg>
              </div>
              <h3>Układanie płytek</h3>
              <p>Wielki format, spieki i&nbsp;marmur z ciągłym rysunkiem. Szlifowane narożniki, równe fugi.</p>
            </article>
            <article className="svc sr d-3">
              <div className="ic">
                <svg viewBox="0 0 24 24" fill="none" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M3 8h18M3 13h18M3 18h18" />
                  <path d="M9 8v5M16 13v5M6 18v3M13 3v5" />
                </svg>
              </div>
              <h3>Panele i LVT</h3>
              <p>Panele na klik i&nbsp;klejone LVT. Wyrównane podłoże, listwy, progi bez przejść.</p>
            </article>
            <article className="svc sr">
              <div className="ic">
                <svg viewBox="0 0 24 24" fill="none" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M3 5h18v4H3z" />
                  <path d="M6 9v11M18 9v11" />
                  <path d="M8 12h8" strokeDasharray="2 2" />
                </svg>
              </div>
              <h3>Zabudowy GK</h3>
              <p>Sufity podwieszane, wnęki, ścianki działowe i&nbsp;profile pod oświetlenie LED.</p>
            </article>
            <article className="svc sr d-1">
              <div className="ic">
                <svg viewBox="0 0 24 24" fill="none" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="5" y="3" width="14" height="18" rx="1" />
                  <path d="M15 12h.01" />
                  <path d="M8 7h5M8 10h5" opacity=".5" />
                </svg>
              </div>
              <h3>Montaż drzwi</h3>
              <p>Drzwi wewnętrzne z ościeżnicami, regulacja, opaski. Równe szczeliny i ciche domknięcie.</p>
            </article>
            <article className="svc sr d-2">
              <div className="ic">
                <svg viewBox="0 0 24 24" fill="none" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M13 2 4 14h7l-1 8 9-12h-7z" />
                </svg>
              </div>
              <h3>Elektryka i hydraulika</h3>
              <p>Nowe punkty, rozdzielnice, oświetlenie, odpływy liniowe i&nbsp;stelaże. Z protokołem pomiarów.</p>
            </article>
            <Link className="svc cta sr d-3" href="/wycena">
              <div>
                <h3>Nie wiesz, od czego zacząć?</h3>
                <p>Zaznacz zakres w&nbsp;konfiguratorze — w&nbsp;2&nbsp;minuty zobaczysz orientacyjny koszt i&nbsp;umówisz oględziny.</p>
              </div>
              <span className="link">
                Skonfiguruj wycenę <Chevron />
              </span>
            </Link>
          </div>
        </div>
      </section>
      <PortalSection />
      <section className="sec" style={{ paddingTop: '20px' }}>
        <div className="container">
          <div className="band sr" data-hide-fcta="">
            <div className="in">
              <div>
                <p className="eyebrow-s">Wycena online</p>
                <h2>
                  Ile kosztuje Twój remont?
                  <br />
                  <span className="mute">Sprawdź w 2 minuty.</span>
                </h2>
                <p className="sub">Wybierz, co remontujemy — reszta to kilka kliknięć. Od razu zobaczysz widełki i&nbsp;wybierzesz termin oględzin.</p>
                <p className="small">
                  Najbliższy wolny termin realizacji:{' '}
                  <b style={{ color: 'var(--text)' }} data-next-start="">
                    <NextStart />
                  </b>
                </p>
              </div>
              <div className="quick">
                <Link className="qk" href="/wycena?t=lazienka">
                  <svg viewBox="0 0 24 24" fill="none" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M3 12h18v3a5 5 0 0 1-5 5H8a5 5 0 0 1-5-5z" />
                    <path d="M6 12V5a2 2 0 0 1 4 0" />
                  </svg>
                  <b>Łazienka</b>
                  <span>pod klucz</span>
                </Link>
                <Link className="qk" href="/wycena?t=mieszkanie">
                  <svg viewBox="0 0 24 24" fill="none" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M3 10.5 12 3l9 7.5V21H3z" />
                    <path d="M9 21v-6h6v6" />
                  </svg>
                  <b>Mieszkanie</b>
                  <span>lub dom pod klucz</span>
                </Link>
                <Link className="qk" href="/wycena?t=wybrane">
                  <svg viewBox="0 0 24 24" fill="none" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="3" y="3" width="7" height="7" rx="1.5" />
                    <rect x="14" y="3" width="7" height="7" rx="1.5" />
                    <rect x="3" y="14" width="7" height="7" rx="1.5" />
                    <path d="M17.5 14v7M14 17.5h7" />
                  </svg>
                  <b>Wybrane prace</b>
                  <span>gładzie, podłogi, sufit LED</span>
                </Link>
                <a className="qk" href="tel:+48577067956">
                  <svg viewBox="0 0 24 24" fill="none" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z" />
                  </svg>
                  <b>Wolę zadzwonić</b>
                  <span>577 067 956</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
