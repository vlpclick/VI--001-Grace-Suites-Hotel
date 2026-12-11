/* Single source of truth for the suites. Used by the Suites page AND the booking form.
   Everything marked TODO is placeholder content I wrote: replace it with your real rooms. */

export const serif =
  'font-[family-name:var(--font-display,Georgia,"Times_New_Roman",serif)]';

const room =
  'https://images.unsplash.com/photo-1611892440504-42a792e24d32?auto=format&fit=crop&w=1400&q=80'; // TODO: one real photo per suite in /public

export type Suite = {
  slug: string;
  name: string;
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

export const SUITE_LIST: Suite[] = [
  {
    slug: 'deluxe',
    name: 'Deluxe Suite',
    tagline: 'Garden-facing room with a walnut writing desk.',
    description:
      'Describe the room as a guest would find it: the light in the morning, the bed, the view. Two or three honest sentences are better than a long list of adjectives.',
    size: '28 m²',
    bed: 'King bed',
    sleeps: '2 guests',
    view: 'Garden',
    features: ['Writing desk', 'Walk-in shower', 'Garden-facing windows'],
    image: room,
    position: '30% center',
  },
  {
    slug: 'premier',
    name: 'Premier Suite',
    tagline: 'More space to settle in, with a private sitting area.',
    description:
      'Say what makes this suite different from the Deluxe: extra space, a better view, a separate seating area. Guests compare, so make the difference clear.',
    size: '38 m²',
    bed: 'King bed',
    sleeps: '2 guests',
    view: 'Garden and courtyard',
    features: ['Sitting area', 'Bathtub', 'Courtyard views'],
    image: room,
    position: '60% center',
  },
  {
    slug: 'family',
    name: 'Family Suite',
    tagline: 'Room for the whole family, with extra beds on request.',
    description:
      'Explain how the suite works for families: sleeping arrangements, space for luggage, anything for children. Be specific about what is included.',
    size: '48 m²',
    bed: 'King bed and two single beds',
    sleeps: '4 guests',
    view: 'Garden',
    features: ['Two bedrooms or one large room', 'Extra beds on request', 'Space for luggage'],
    image: room,
    position: '85% center',
  },
];

// TODO: real amenities
export const INCLUDED = [
  'Air conditioning',
  'Wi-Fi',
  'Daily housekeeping',
  'Tea and coffee',
  'Fresh towels and linen',
  'Room service',
];
