import PageHero from '@/components/site/PageHero';
import Gallery from '@/components/site/Gallery';
import { BandCta } from '@/components/site/Sections';
import { pageMeta } from '@/lib/meta';

export const metadata = pageMeta(
  'Realizacje — UKAL Remonty · Łódź',
  'Łazienki, salony, kuchnie, sypialnie i zabudowy wykończone przez UKAL Remonty. Zdjęcia z realizacji w Łodzi i okolicach.',
);

export default function RealizacjePage() {
  return (
    <main>
      <PageHero
        crumb="Realizacje"
        title={
          <>
            Zdjęcia, <span className="lit">nie wizualizacje.</span>
          </>
        }
        lede="Wnętrza tuż po naszej pracy — czasem jeszcze z wiadrem w kadrze. Tak wygląda efekt, zanim wejdą meble."
      />
      <section style={{ paddingBottom: 'clamp(80px,10vw,140px)' }}>
        <div className="container">
          <Gallery mode="all" />
        </div>
      </section>
      <BandCta style={{ paddingTop: '0' }} />
    </main>
  );
}
