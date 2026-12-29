import { EditorialCta } from '@/components/layout/EditorialCta';

export function GalleryCta() {
  return (
    <EditorialCta
      eyebrow="Kanpur · By MVR GRAND"
      title="Like what"
      emphasis="you see?"
      description="The photos are only part of it. Send us your dates and come and see the rest in person."
      ctaLabel="Reserve your stay"
      ctaHref="/booking"
      secondaryLabel="View the suites"
      secondaryHref="/suites"
      leftImage="/images/gallery/room2.jpg"
      rightImage="/images/gallery/695461274.jpg"
    />
  );
}
