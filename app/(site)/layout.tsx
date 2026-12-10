import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import SiteShell from '@/components/site/SiteShell';
import Header from '@/components/site/Header';
import Footer from '@/components/site/Footer';
import Fcta from '@/components/site/Fcta';
import Toast from '@/components/Toast';
import ThemeSwitch from '@/components/site/ThemeSwitch';
import { THEME_INIT } from '@/lib/theme';
import './site.css';

export const metadata: Metadata = {
  title: 'UKAL Remonty — Kompleksowe wykończenia wnętrz · Łódź i okolice',
  description:
    'Gładzie, płytki, zabudowy GK, panele i LVT, łazienki od A do Z, elektryka i hydraulika. Wycena online w 2 minuty i panel klienta z postępem prac. Łódź i okolice.',
  icons: { icon: '/assets/img/favicon.png', apple: '/assets/img/logo-ukal.png' },
  openGraph: { images: ['/assets/img/logo-ukal.png'] },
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
    <html lang="pl" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT }} />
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
        <ThemeSwitch />
      </SiteShell>
    </html>
  );
}
