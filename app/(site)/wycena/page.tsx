import Wycena from '@/components/wycena/Wycena';
import { pageMeta } from '@/lib/meta';

export const metadata = pageMeta(
  'Wycena remontu online — UKAL Remonty · Łódź',
  'Wyceń remont w 2 minuty: zakres, metraż i standard. Od razu zobaczysz orientacyjne widełki i umówisz oględziny w wybranym terminie.',
);

export default function WycenaPage() {
  return <Wycena />;
}
