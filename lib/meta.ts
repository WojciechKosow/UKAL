import type { Metadata } from 'next';

/** Metadane podstrony — tytuł, opis i og:* jak w wersji statycznej. */
export function pageMeta(title: string, description: string): Metadata {
  return {
    title,
    description,
    openGraph: { title, description, images: ['/assets/img/living_marble.webp'] },
  };
}
