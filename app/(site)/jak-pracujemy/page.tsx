import Link from 'next/link';
import PageHero from '@/components/site/PageHero';
import NextStart from '@/components/site/NextStart';
import { BandCta, PortalSection } from '@/components/site/Sections';
import { pageMeta } from '@/lib/meta';

export const metadata = pageMeta(
  'Jak pracujemy — UKAL Remonty · Łódź',
  'Wycena online, oględziny w wybranym terminie, kosztorys w panelu klienta, płatności po etapach i aneksy do akceptacji. Tak wygląda remont z UKAL.',
);

export default function JakPracujemyPage() {
  return (
    <main>
      <PageHero
        crumb="Jak pracujemy"
        title={
          <>
            Pięć kroków. <span className="lit">Zero niespodzianek.</span>
          </>
        }
        lede="Remont nie musi oznaczać nerwów. Każdy etap widzisz w panelu, a każda zmiana ceny wymaga Twojej zgody."
      />
      <section className="sec" style={{ paddingTop: '20px' }}>
        <div className="container">
          <div className="steps">
            <div className="step sr">
              <div className="n">1</div>
              <h3>Wycena online</h3>
              <p>Zakres, metraż, standard i zdjęcia. Od razu widzisz orientacyjne widełki.</p>
            </div>
            <div className="step sr d-1">
              <div className="n">2</div>
              <h3>Oględziny</h3>
              <p>Termin wybierasz sam. Mierzymy, doradzamy i sprawdzamy instalacje.</p>
            </div>
            <div className="step sr d-2">
              <div className="n">3</div>
              <h3>Kosztorys w panelu</h3>
              <p>Pozycja po pozycji, z harmonogramem płatności. Akceptujesz online.</p>
            </div>
            <div className="step sr d-3">
              <div className="n">4</div>
              <h3>Realizacja</h3>
              <p>Dziennik budowy ze zdjęciami, decyzje i płatności — wszystko w panelu.</p>
            </div>
            <div className="step sr d-3">
              <div className="n">5</div>
              <h3>Odbiór</h3>
              <p>Wspólny przegląd z listą kontrolną i protokół odbioru.</p>
            </div>
          </div>
          <div className="avail glass sr" style={{ marginTop: 'clamp(64px,8vw,96px)' }}>
            <div className="l">
              <div className="cal">
                <small data-cal-m="">
                  <NextStart kind="month" />
                </small>
                <b data-cal-d="">
                  <NextStart kind="day" />
                </b>
              </div>
              <div>
                <h3>
                  Najbliższy wolny termin:{' '}
                  <span data-next-start="">
                    <NextStart />
                  </span>
                </h3>
                <p>Termin rezerwujemy po akceptacji kosztorysu. Oględziny — nawet w tym tygodniu.</p>
              </div>
            </div>
            <Link className="btn" href="/wycena">
              Zarezerwuj oględziny
            </Link>
          </div>
        </div>
      </section>
      <PortalSection />
      <section className="sec" style={{ paddingTop: '20px' }}>
        <div className="container">
          <div className="sec-head">
            <div className="sr">
              <p className="eyebrow-s">Zasady</p>
              <h2>
                Tak pracujemy.
                <br />
                <span className="mute">Na każdej budowie.</span>
              </h2>
            </div>
          </div>
          <div className="svc-grid">
            <article className="svc sr">
              <div className="ic">
                <svg viewBox="0 0 24 24" fill="none" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M9 12l2 2 4-4" />
                  <path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z" />
                </svg>
              </div>
              <h3>Aneks przed pracą</h3>
              <p>Prace dodatkowe z ceną trafiają do panelu. Robimy je po Twojej akceptacji.</p>
            </article>
            <article className="svc sr d-1">
              <div className="ic">
                <svg viewBox="0 0 24 24" fill="none" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="3" y="6" width="18" height="13" rx="2" />
                  <path d="M3 10h18M7 15h3" />
                </svg>
              </div>
              <h3>Płatność za etap</h3>
              <p>Transze powiązane z postępem. Płacisz za to, co już zostało zrobione.</p>
            </article>
            <article className="svc sr d-2">
              <div className="ic">
                <svg viewBox="0 0 24 24" fill="none" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="3" y="5" width="18" height="14" rx="2" />
                  <circle cx="9" cy="11" r="2" />
                  <path d="m21 16-5-5-8 8" />
                </svg>
              </div>
              <h3>Zdjęcia po etapie</h3>
              <p>Krótki wpis i&nbsp;zdjęcie w&nbsp;dzienniku budowy — widzisz postęp z pracy.</p>
            </article>
            <article className="svc sr d-3">
              <div className="ic">
                <svg viewBox="0 0 24 24" fill="none" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" />
                  <path d="M14 3v5h5M9 13h6M9 17h4" />
                </svg>
              </div>
              <h3>Dokumenty w panelu</h3>
              <p>Kosztorys, umowa, protokoły pomiarów i odbioru zawsze do pobrania.</p>
            </article>
          </div>
        </div>
      </section>

      <section className="sec" style={{ paddingTop: '20px' }}>
        <div className="container">
          <div className="sec-head" style={{ justifyContent: 'center', textAlign: 'center' }}>
            <div className="sr">
              <p className="eyebrow-s">Pytania</p>
              <h2>Zanim zadzwonisz.</h2>
            </div>
          </div>
          <div className="faq sr">
            <details>
              <summary>
                Ile kosztują oględziny i wycena?<i></i>
              </summary>
              <p>
                Wycena online jest orientacyjna i&nbsp;natychmiastowa. Dokładny kosztorys przygotowujemy po oględzinach i&nbsp;udostępniamy w&nbsp;panelu
                klienta.
              </p>
            </details>
            <details>
              <summary>
                Czy kupujecie materiały?<i></i>
              </summary>
              <p>Tak, jeśli chcesz. Możemy też dobrać je razem albo pracować na materiałach, które kupisz sam. Każdą opcję zaznaczasz w&nbsp;wycenie.</p>
            </details>
            <details>
              <summary>
                Jak wygląda płatność?<i></i>
              </summary>
              <p>
                W transzach powiązanych z etapami prac — np. zaliczka na start, kolejne płatności po instalacjach i płytkach, rozliczenie po odbiorze.
                Harmonogram widzisz w&nbsp;kosztorysie, zanim go zaakceptujesz.
              </p>
            </details>
            <details>
              <summary>
                Co, jeśli w trakcie wyjdą prace dodatkowe?<i></i>
              </summary>
              <p>
                Każda zmiana trafia do Twojego panelu z opisem i&nbsp;ceną. Wykonujemy ją dopiero po Twojej akceptacji — bez dopisywania czegokolwiek na końcu.
              </p>
            </details>
            <details>
              <summary>
                Gdzie pracujecie?<i></i>
              </summary>
              <p>
                Łódź i okolice — m.in. Zgierz, Pabianice, Konstantynów i Aleksandrów Łódzki. Jeśli Twojej miejscowości nie ma na liście, napisz lub zadzwoń.
              </p>
            </details>
          </div>
        </div>
      </section>
      <BandCta style={{ paddingTop: '0' }} />
    </main>
  );
}
