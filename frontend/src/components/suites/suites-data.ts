import roomCatalog from '@/data/room-catalog.json';

export const serif =
  'font-[family-name:var(--font-display,Georgia,"Times_New_Roman",serif)]';

const roomImage =
  'https://images.unsplash.com/photo-1611892440504-42a792e24d32?auto=format&fit=crop&w=1400&q=80'; // TODO: one real photo per suite in /public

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
  position: string;
};

export function createSuiteList(
  rates?: readonly {
    name: string;
    singleRate: number;
    doubleRate: number;
    isActive?: boolean;
  }[],
): Suite[] {
  const ratesByName = new Map(rates?.map((rate) => [rate.name, rate]));

  return roomCatalog.map((room, index) => {
    const persistedRate = ratesByName.get(room.name);
    if (rates && !persistedRate) {
      throw new Error(`Room rate is missing for "${room.name}". Run the database seed script.`);
    }

    const singleRate = persistedRate?.singleRate ?? room.singleRate;
    const doubleRate = persistedRate?.doubleRate ?? room.doubleRate;
    const rateDescription = `Single ₹${singleRate.toLocaleString('en-IN')} · Double ₹${doubleRate.toLocaleString('en-IN')} per night.`;

    return {
      slug: room.slug,
      name: room.name,
      singleRate,
      doubleRate,
      active: persistedRate?.isActive ?? true,
      blurb: rateDescription,
      tagline: rateDescription,
      description: room.description,
      size: room.sizeSqFt ? `${room.sizeSqFt} sq ft` : 'Please contact us for room details.',
      bed: 'Please contact us for bed configuration.',
      sleeps: `Up to ${room.maxGuests} guests`,
      view: 'Please contact us for view details.',
      features: room.amenities,
      image: room.images[0] ?? roomImage,
      position: ['30% center', '60% center', '85% center'][index] ?? 'center',
    };
  });
}

export const SUITE_LIST = createSuiteList();

// TODO: real amenities
export const INCLUDED = [
  'Air conditioning',
  'Wi-Fi',
  'Daily housekeeping',
  'Tea and coffee',
  'Fresh towels and linen',
  'Room service',
];
