import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import SiteShell from '@/components/site/SiteShell';
import Header from '@/components/site/Header';
import Footer from '@/components/site/Footer';
import Fcta from '@/components/site/Fcta';
import Toast from '@/components/Toast';
import './site.css';

const ICON =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Crect width='24' height='24' rx='6' fill='%2305080f'/%3E%3Cpath d='M4 11.5 12 5l8 6.5' stroke='%23ffd7a3' stroke-width='2' fill='none' stroke-linecap='round'/%3E%3Cpath d='M7 11v8h10v-8' stroke='%23fff' stroke-width='1.8' fill='none'/%3E%3C/svg%3E";

export const metadata: Metadata = {
  title: 'UKAL Remonty — Kompleksowe wykończenia wnętrz · Łódź i okolice',
  description:
    'Gładzie, płytki, zabudowy GK, panele i LVT, łazienki od A do Z, elektryka i hydraulika. Wycena online w 2 minuty i panel klienta z postępem prac. Łódź i okolice.',
  icons: { icon: ICON },
  openGraph: { images: ['/assets/img/living_marble.webp'] },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#05080f',
};

const LD = {
  '@context': 'https://schema.org',
  '@type': 'HomeAndConstructionBusiness',
  name: 'UKAL Remonty',
  telephone: '+48577067956',
  email: 'ukalremonty@gmail.com',
  areaServed: 'Łódź i okolice',
  address: { '@type': 'PostalAddress', addressLocality: 'Łódź', addressCountry: 'PL' },
};

export default function SiteLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="pl">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=block" rel="stylesheet" />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(LD) }} />
      </head>
      <SiteShell>
        <Header />
        {children}
        <Footer />
        <Fcta />
        <Toast role="status" />
      </SiteShell>
    </html>
  );
}
