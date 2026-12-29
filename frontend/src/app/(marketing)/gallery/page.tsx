import type { Metadata } from 'next';
import { GalleryHero } from '@/components/gallery/GalleryHero';
import { GalleryStrip } from '@/components/gallery/GalleryStrip';
import { GalleryBrowser } from '@/components/gallery/GalleryBrowser';
import { GalleryCta } from '@/components/gallery/GalleryCta';

export const metadata: Metadata = {
  title: 'Gallery | Grace Suites',
  description: 'Photos of the rooms, dining and spa at Grace Suites in Kanpur, Uttar Pradesh.',
};

export default function GalleryPage() {
  return (
    <main>
      <GalleryHero />
      <GalleryStrip />
      <GalleryBrowser />
      <GalleryCta />
    </main>
  );
}
