import roomCatalog from '@/data/room-catalog.json';

export const serif =
  'font-[family-name:var(--font-display,Georgia,"Times_New_Roman",serif)]';

export const EXTRA_PERSON_CHARGE = 1499;
export const CHECK_IN_DISPLAY = '1:00 PM';
export const CHECK_OUT_DISPLAY = '11:00 AM';

const SUITE_META: Record<
  string,
  { bed: string; view: string; position: string }
> = {
  'executive-premium': {
    bed: 'Queen / King bed',
    view: 'City & courtyard light',
    position: 'center',
  },
  'executive-premium-suite': {
    bed: 'King or Twin beds',
    view: 'Quiet street & daylight window',
    position: 'center',
  },
  'mvr-executive-premium-suite': {
    bed: 'King bed + lounge',
    view: 'Private balcony & city view',
    position: 'center',
  },
};

export const SUITE_GALLERY_CHOICES = [
  { label: 'Executive King Bedroom', src: '/images/gallery/684714058.jpg' },
  { label: 'Executive Desk & TV', src: '/images/gallery/684714064.jpg' },
  { label: 'Suite Lounge & Twin Beds', src: '/images/gallery/684716070.jpg' },
  { label: 'Twin Accent Bedroom', src: '/images/gallery/684716063.jpg' },
  { label: 'Private Balcony Suite', src: '/images/gallery/684714922.jpg' },
  { label: 'Suite Living Lounge', src: '/images/gallery/IMG_2739.jpg' },
  { label: 'Suite Kitchenette & Bedroom', src: '/images/gallery/684714948.jpg' },
  { label: 'Quiet Sitting Corner', src: '/images/gallery/684714709.jpg' },
] as const;

export type Suite = {
  slug: string;
  name: string;
  singleRate: number;
  doubleRate: number;
  active: boolean;
  blurb: string;
  tagline: string;
  description: string;
  size: string;
  bed: string;
  sleeps: string;
  view: string;
  features: string[];
  image: string;
  images: string[];
  position: string;
};

export function createSuiteList(
  rates?: readonly {
    slug?: string;
    name: string;
    singleRate: number;
    doubleRate: number;
    description?: string;
    images?: string[];
    isActive?: boolean;
  }[],
): Suite[] {
  const ratesBySlug = new Map(
    rates?.filter((r) => Boolean(r.slug)).map((rate) => [rate.slug!, rate]),
  );
  const ratesByName = new Map(rates?.map((rate) => [rate.name, rate]));

  return roomCatalog.map((room) => {
    const persistedRate =
      ratesBySlug.get(room.slug) ?? ratesByName.get(room.name);
    const meta = SUITE_META[room.slug] ?? {
      bed: 'King bed',
      view: 'City view',
      position: 'center',
    };

    const singleRate = persistedRate?.singleRate ?? room.singleRate;
    const doubleRate = persistedRate?.doubleRate ?? room.doubleRate;
    const images =
      persistedRate?.images && persistedRate.images.length > 0
        ? persistedRate.images
        : room.images;
    const rateDescription = `Single ₹${singleRate.toLocaleString('en-IN')} · Double ₹${doubleRate.toLocaleString('en-IN')} per night`;

    return {
      slug: room.slug,
      name: room.name,
      singleRate,
      doubleRate,
      active: persistedRate?.isActive ?? true,
      blurb: rateDescription,
      tagline: rateDescription,
      description: persistedRate?.description || room.description,
      size: room.sizeSqFt ? `${room.sizeSqFt} sq ft` : 'Spacious suite layout',
      bed: meta.bed,
      sleeps: `Up to ${room.maxGuests} guests (+₹${EXTRA_PERSON_CHARGE.toLocaleString('en-IN')} extra person)`,
      view: meta.view,
      features: room.amenities,
      image: images[0] ?? '/images/gallery/684714058.jpg',
      images,
      position: meta.position,
    };
  });
}

export const SUITE_LIST = createSuiteList();

export const INCLUDED = [
  'Air conditioning & climate control',
  'High-speed Wi-Fi',
  'Daily housekeeping',
  'Tea & coffee setup',
  'Fresh towels & crisp linen',
  'Smart TV & work desk',
  'In-room dining & room service',
  'Extra person available at ₹1,499 / night',
];
