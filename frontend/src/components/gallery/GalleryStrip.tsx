'use client';

import dynamic from 'next/dynamic';
import { PHOTOS } from './gallery-data';

const CircularGallery = dynamic(
  () => import('@/components/effects/CircularGallery').then((mod) => mod.CircularGallery),
  {
    ssr: false,
    loading: () => (
      <div className="h-[320px] w-full border-y border-primary/25 bg-[#080808] sm:h-[390px]" />
    ),
  },
);

const stripItems = PHOTOS.slice(0, 10).map((photo) => ({
  src: photo.src,
  title: photo.title,
}));

export function GalleryStrip() {
  return <CircularGallery items={stripItems} />;
}
