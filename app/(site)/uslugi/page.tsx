import Link from 'next/link';
import PageHero from '@/components/site/PageHero';
import Toc from '@/components/site/Toc';
import { BandCta } from '@/components/site/Sections';
import { Chevron } from '@/components/site/icons';
import { pageMeta } from '@/lib/meta';

export const metadata = pageMeta(
  'Usługi — UKAL Remonty · Łódź',
  'Łazienki pod klucz, gładzie i malowanie, płytki wielkoformatowe, panele i LVT, zabudowy GK z LED, drzwi, elektryka i hydraulika. Łódź i okolice.',
);

const ROWS = [
  {
    id: 'lazienka',
    img: 'bath_black',
    label: 'Łazienki od A do Z',
    num: '01 · Łazienka pod klucz',
    title: 'Jeden termin. Jedna odpowiedzialność.',
    sub: 'Prowadzimy łazienkę od skucia starych płytek po silikon i\u00a0podłączone oświetlenie. Nie musisz koordynować hydraulika, elektryka i\u00a0glazurnika — to wszystko jeden zespół.',
    incl: [
      'Demontaż, skucia i wywóz gruzu',
      'Przeróbki instalacji wod-kan i elektrycznej',
      'Hydroizolacja strefy prysznica i posadzki',
      'Płytki wielkoformatowe, spieki, odpływy liniowe',
      'Stelaże WC, biały montaż, kabiny i lustra',
      'Oświetlenie LED we wnękach i suficie',
    ],
    cta: 'Wyceń: łazienka pod klucz',
  },
  {
    id: 'gladzie',
    img: 'bedroom_black',
    label: 'Gładzie i malowanie',
    num: '02 · Ściany i sufity',
    title: 'Gotowe na trudne światło.',
    sub: 'Gładź, która nie zdradza się przy oświetleniu bocznym, i\u00a0malowanie, które wytrzymuje ciemne, głębokie kolory — jak czerń w\u00a0sypialni.',
    incl: [
      'Przygotowanie i gruntowanie podłoża',
      'Gładzie gipsowe na ścianach i sufitach',
      'Narożniki i krawędzie na profilach',
      'Kontrola lampą przy świetle bocznym',
      'Malowanie dwukrotne, także ciemne kolory',
      'Tapetowanie',
    ],
    cta: 'Wyceń: ściany i sufity',
  },
  {
    id: 'plytki',
    img: 'bath_white',
    label: 'Układanie płytek',
    num: '03 · Płytki i spieki',
    title: 'Fuga w jednej linii.',
    sub: 'Rozplanowanie przed pierwszym cięciem: gdzie wypadną docinki, jak poprowadzić rysunek marmuru, jak spotkają się fugi ściany i\u00a0podłogi.',
    incl: [
      'Płytki wielkoformatowe 120×60 i większe',
      'Spieki i gres imitujący marmur',
      'Szlifowane narożniki zamiast listew',
      'Kuchnie, przedpokoje, tarasy',
      'Fugi epoksydowe i dekoracyjne',
    ],
    cta: 'Wyceń: płytki i spieki',
  },
  {
    id: 'panele',
    img: 'living_lvt',
    label: 'Panele i LVT',
    num: '04 · Podłogi',
    title: 'Ciepło pod stopami. Bez progów.',
    sub: 'Panele na klik i\u00a0klejone LVT na wyrównanym podłożu. Listwy w kolorze ścian lub kontrastowe — tak, jak w\u00a0projekcie.',
    incl: [
      'Wylewki samopoziomujące i wyrównanie',
      'Panele laminowane na klik',
      'LVT klejone i na klik',
      'Listwy przypodłogowe, także czarne',
      'Przejścia między pomieszczeniami bez progów',
    ],
    cta: 'Wyceń: podłogi',
  },
  {
    id: 'gk',
    img: 'gk',
    label: 'Zabudowy GK i sufity LED',
    num: '05 · Zabudowy GK',
    title: 'Światło, którego źródła nie widać.',
    sub: 'Sufity podwieszane z\u00a0oświetleniem pośrednim, wnęki, ścianki działowe i\u00a0zabudowy pod telewizor. Profil LED planujemy razem z\u00a0elektryką.',
    incl: [
      'Sufity podwieszane z linią LED',
      'Wnęki i półki z podświetleniem',
      'Ścianki działowe i zabudowy',
      'Ściany TV z podświetleniem',
      'Ścianki z lameli dzielące strefy',
    ],
    cta: 'Wyceń: zabudowy gk',
  },
  {
    id: 'drzwi',
    img: 'hall_white',
    label: 'Montaż drzwi',
    num: '06 · Drzwi wewnętrzne',
    title: 'Równa szczelina. Ciche domknięcie.',
    sub: 'Drzwi z\u00a0ościeżnicami regulowanymi, osadzone w\u00a0pionie i\u00a0wyregulowane. Detal, który widać codziennie.',
    incl: ['Montaż drzwi z ościeżnicami', 'Poszerzanie i korekta otworów', 'Opaski, klamki, regulacja zawiasów', 'Drzwi przesuwne i ukryte'],
    cta: 'Wyceń: drzwi wewnętrzne',
  },
  {
    id: 'elektryka',
    img: 'kitchen',
    label: 'Instalacje elektryczne i hydrauliczne',
    num: '07 · Instalacje',
    title: 'Wszystko, czego nie widać.',
    sub: 'Nowe punkty elektryczne, rozdzielnice, oświetlenie, odpływy i\u00a0podejścia wodne. Instalacje kończymy protokołem pomiarów.',
    incl: [
      'Wymiana i rozbudowa instalacji elektrycznej',
      'Rozdzielnice z zabezpieczeniami',
      'Oświetlenie LED i ścieżki świetlne',
      'Podejścia wod-kan i odpływy liniowe',
      'Stelaże podtynkowe',
      'Protokół pomiarów elektrycznych',
    ],
    cta: 'Wyceń: instalacje',
  },
];

const TOC = ROWS.map((r) => ({ id: r.id, label: r.num.split(' · ')[1] }));

export default function UslugiPage() {
  return (
    <main>
      <PageHero
        crumb="Usługi"
        title={
          <>
            Cały zakres. <span className="lit">Jeden zespół.</span>
          </>
        }
        lede={<>Siedem specjalizacji, które zwykle wymagają trzech różnych ekip. U nas to jeden termin i&nbsp;jedna osoba, która odpowiada za efekt.</>}
      />
      <Toc items={TOC} />
      <section>
        <div className="container">
          {ROWS.map((r) => (
            <article className="srow" id={r.id} key={r.id}>
              <div className="media">
                <img src={`/assets/img/${r.img}.webp`} alt={r.label} loading="lazy" />
                <span className="chip-f">{r.label}</span>
              </div>
              <div className="sr">
                <p className="num">{r.num}</p>
                <h2>{r.title}</h2>
                <p className="sub">{r.sub}</p>
                <ul className="incl">
                  {r.incl.map((li) => (
                    <li key={li}>{li}</li>
                  ))}
                </ul>
                <div className="row-ctas">
                  <Link className="btn" href={`/wycena?s=${r.id}`}>
                    {r.cta}
                  </Link>
                  <Link className="link" href="/realizacje">
                    Zobacz realizacje <Chevron />
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>
      <BandCta />
    </main>
  );
}
