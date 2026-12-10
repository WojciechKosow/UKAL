import type { NextConfig } from 'next';

// Stare adresy *.html (z wersji statycznej) przekierowujemy na nowe ścieżki,
// żeby linki udostępnione wcześniej dalej działały.
const legacy = ['uslugi', 'realizacje', 'jak-pracujemy', 'kontakt', 'wycena', 'panel-klienta', 'admin'];

const nextConfig: NextConfig = {
  async redirects() {
    return [
      { source: '/index.html', destination: '/', permanent: true },
      ...legacy.map((p) => ({ source: `/${p}.html`, destination: `/${p}`, permanent: true })),
    ];
  },
};

export default nextConfig;
