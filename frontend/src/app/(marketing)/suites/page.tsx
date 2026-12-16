import type { Metadata } from 'next';
import { SuitesHero } from '@/components/suites/SuitesHero';
import { SuitesShowcase } from '@/components/suites/SuitesShowcase';
import { SuitesCompare } from '@/components/suites/SuitesCompare';
import { SuitesIncluded } from '@/components/suites/SuitesIncluded';
import { SuitesCta } from '@/components/suites/SuitesCta';
import { getSuiteCatalog } from '@/lib/rooms/catalog';

export const metadata: Metadata = {
  title: 'Suites | Grace Suites',
  description: 'Browse the suites at Grace Suites in Kanpur, Uttar Pradesh, and request your stay.',
};

export const dynamic = 'force-dynamic';

export default async function SuitesPage() {
  const suites = await getSuiteCatalog();

  return (
    <main>
      <SuitesHero suites={suites} />
      <SuitesShowcase suites={suites} />
      <SuitesCompare suites={suites} />
      <SuitesIncluded />
      <SuitesCta />
    </main>
  );
}
