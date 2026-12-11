import type { Metadata } from 'next';
import { SuitesHero } from '@/components/suites/SuitesHero';
import { SuitesShowcase } from '@/components/suites/SuitesShowcase';
import { SuitesCompare } from '@/components/suites/SuitesCompare';
import { SuitesIncluded } from '@/components/suites/SuitesIncluded';
import { SuitesCta } from '@/components/suites/SuitesCta';

export const metadata: Metadata = {
  title: 'Suites | Grace Suites',
  description: 'Browse the suites at Grace Suites in Kanpur, Uttar Pradesh, and request your stay.',
};

export default function SuitesPage() {
  return (
    <main>
      <SuitesHero />
      <SuitesShowcase />
      <SuitesCompare />
      <SuitesIncluded />
      <SuitesCta />
    </main>
  );
}
