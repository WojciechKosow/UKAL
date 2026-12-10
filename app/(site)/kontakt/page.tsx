import Link from 'next/link';
import PageHero from '@/components/site/PageHero';
import ContactForm from '@/components/site/ContactForm';
import { pageMeta } from '@/lib/meta';

export const metadata = pageMeta(
  'Kontakt — UKAL Remonty · Łódź',
  'Zadzwoń 577 067 956, napisz ukalremonty@gmail.com lub na WhatsApp. Remonty i wykończenia wnętrz w Łodzi i okolicach.',
);

export default function KontaktPage() {
  return (
    <main>
      <PageHero
        crumb="Kontakt"
        title={
          <>
            Porozmawiajmy <span className="lit">o Twoim wnętrzu.</span>
          </>
        }
        lede="Najszybciej — wycena online. Wolisz rozmowę? Zadzwoń albo zostaw numer, oddzwonimy."
      />
      <section style={{ paddingBottom: 'clamp(90px,12vw,160px)' }}>
        <div className="container">
          <div className="cgrid">
            <div className="ccard sr">
              <h3>Telefon i WhatsApp</h3>
              <p>Najlepiej rano lub po 16:00 — w ciągu dnia jesteśmy na budowach.</p>
              <a className="big lit" href="tel:+48577067956">
                577 067 956
              </a>
              <div className="row">
                <a className="btn" href="tel:+48577067956">
                  Zadzwoń
                </a>
                <a className="btn ghost-b" href="https://wa.me/48577067956">
                  WhatsApp
                </a>
                <a className="btn ghost-b" href="mailto:ukalremonty@gmail.com">
                  E-mail
                </a>
              </div>
              <p style={{ marginTop: '30px', fontSize: '13px', color: 'var(--text-3)' }}>Obszar działania</p>
              <div className="area-tags">
                <span>Łódź</span>
                <span>Zgierz</span>
                <span>Pabianice</span>
                <span>Konstantynów Łódzki</span>
                <span>Aleksandrów Łódzki</span>
                <span>okolice</span>
              </div>
            </div>
            <div className="ccard sr d-1" data-hide-fcta="">
              <h3>Oddzwonimy</h3>
              <p>Zostaw numer i temat — skontaktujemy się w ciągu dnia roboczego.</p>
              <ContactForm />
            </div>
          </div>
          <div className="band sr" style={{ marginTop: '16px' }}>
            <div className="in">
              <div>
                <h2 style={{ fontSize: 'clamp(30px,3.4vw,46px)' }}>
                  Szybciej niż telefon:
                  <br />
                  <span className="mute">wycena online.</span>
                </h2>
              </div>
              <div>
                <Link className="btn glow" href="/wycena">
                  Wyceń remont w 2 minuty
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
