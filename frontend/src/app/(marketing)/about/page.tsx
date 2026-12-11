import type { Metadata } from 'next';
import { AboutHero } from '@/components/About/AboutHero';
import { AboutStory } from '@/components/About/AboutStory';
import { AboutPrinciples } from '@/components/About/AboutPrinciples';
import { AboutGallery } from '@/components/About/AboutGallery';
import { AboutNote } from '@/components/About/AboutNote';
import { AboutCta } from '@/components/About/AboutCta';

export const metadata: Metadata = {
  title: 'About | Grace Suites',
  description: 'The story behind Grace Suites by MVR, a small hotel in Kanpur, Uttar Pradesh.',
};

export default function AboutPage() {
  return (
    <main>
      <AboutHero />
      <AboutStory />
      <AboutPrinciples />
      <AboutGallery />
      <AboutNote />
      <AboutCta />
    </main>
  );
}
