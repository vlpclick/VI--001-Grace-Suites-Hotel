import type { Metadata } from 'next';
import { AboutHero } from '@/components/about/AboutHero';
import { AboutStory } from '@/components/about/AboutStory';
import { AboutPrinciples } from '@/components/about/AboutPrinciples';
import { AboutCubeSection } from '@/components/about/AboutCubeSection';
import { AboutGallery } from '@/components/about/AboutGallery';
import { AboutNote } from '@/components/about/AboutNote';
import { AboutCta } from '@/components/about/AboutCta';

export const metadata: Metadata = {
  title: 'About | Grace Suites',
  description: 'The story behind Grace Suites By MVR GRAND HOTEL, a small hotel in Kanpur, Uttar Pradesh.',
};

export default function AboutPage() {
  return (
    <main>
      <AboutHero />
      <AboutStory />
      <AboutPrinciples />
      <AboutCubeSection />
      <AboutGallery />
      <AboutNote />
      <AboutCta />
    </main>
  );
}
