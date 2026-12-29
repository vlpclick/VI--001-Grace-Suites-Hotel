import { EditorialCta } from '@/components/layout/EditorialCta';

export function AboutCta() {
  return (
    <EditorialCta
      eyebrow="Kanpur · By MVR GRAND HOTEL"
      title="Come and see"
      emphasis="for yourself"
      description="Send us your dates and we will reply with availability and the direct tariff."
      ctaLabel="Reserve your stay"
      ctaHref="/booking"
      secondaryLabel="Explore our suites"
      secondaryHref="/suites"
      leftImage="/images/gallery/room6.jpg"
      rightImage="/images/gallery/room9.jpg"
    />
  );
}
