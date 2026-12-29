import { EditorialCta } from '@/components/layout/EditorialCta';

const QUICK_SUITES = [
  {
    label: 'Solo & Business',
    sublabel: 'Executive Premium · ₹3,999+',
    href: `/booking?suite=${encodeURIComponent('Executive Premium')}`,
  },
  {
    label: 'Lounge & Twin',
    sublabel: 'Executive Suite · ₹5,999+',
    href: `/booking?suite=${encodeURIComponent('Executive Premium Suite')}`,
  },
  {
    label: 'Private Balcony',
    sublabel: 'MVR Suite · ₹6,999+',
    href: `/booking?suite=${encodeURIComponent('MVR Executive Premium Suite')}`,
  },
] as const;

export function SuitesCta() {
  return (
    <EditorialCta
      eyebrow="Concierge Guidance"
      title="Not sure which one?"
      description="Pick the style of stay you need below, or send us your dates and party size and we will recommend the best fit."
      chips={QUICK_SUITES}
      ctaLabel="Reserve your stay"
      ctaHref="/booking"
      secondaryLabel="Ask our concierge"
      secondaryHref="/contact"
      leftImage="/images/gallery/room1.jpg"
      rightImage="/images/gallery/684714922.jpg"
    />
  );
}
