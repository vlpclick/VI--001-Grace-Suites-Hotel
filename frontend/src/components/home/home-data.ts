import { CHECK_IN_TIME, CHECK_OUT_TIME } from '@/components/booking/booking-data';
import { CANCEL_CUTOFF_HOURS } from '@/components/reservation/policy';

export const SUITE_STORIES = [
  {
    number: '01',
    name: 'Executive Premium',
    rate: '₹3,999 / night',
    meta: '280 sq ft · Queen / King bed',
    description:
      'A considered retreat with crisp accents, plush bedding, dedicated work desk, and a calm morning rhythm.',
    image: '/images/gallery/684714058.jpg',
    href: '/rooms/executive-premium',
  },
  {
    number: '02',
    name: 'Executive Premium Suite',
    rate: '₹5,999 / night',
    meta: '380 sq ft · King or Twin beds',
    description:
      'Generous suite living with a soft lounge corner, kitchenette nook, and sunlit city-facing windows.',
    image: '/images/gallery/684716070.jpg',
    href: '/rooms/executive-premium-suite',
  },
  {
    number: '03',
    name: 'MVR Executive Premium Suite',
    rate: '₹6,999 / night',
    meta: '480 sq ft · Private balcony & lounge',
    description:
      'Our signature suite with a private furnished balcony, separate lounge seating, and extra room to unwind.',
    image: '/images/gallery/684714922.jpg',
    href: '/rooms/mvr-executive-premium-suite',
  },
] as const;

export const COMFORT_MOMENTS = [
  {
    index: '01',
    title: 'A softer place to land',
    note: 'Crisp cottons, quiet acoustic rooms, and gentle evening lighting after travel.',
    image: '/images/gallery/room1.jpg',
    alt: 'Crisp bedding and soft evening light in a Grace Suites room',
  },
  {
    index: '02',
    title: 'Space to settle into your own rhythm',
    note: 'Corner lounge seating and thoughtful layouts that feel lived-in, never rushed.',
    image: '/images/gallery/684716070.jpg',
    alt: 'A softly lit sitting area in a Grace Suites room',
  },
  {
    index: '03',
    title: 'A warm, personal welcome',
    note: 'A 24-hour lobby team ready by name from arrival through check-out.',
    image: '/images/gallery/room9.jpg',
    alt: 'The inviting guest lounge and reception desk at Grace Suites',
  },
] as const;

export const KANPUR_NODES = [
  {
    id: 'central',
    label: 'Kanpur Central',
    time: '15 min drive',
    detail: 'Direct city-corridor access to main rail arrivals',
  },
  {
    id: 'airport',
    label: 'Kanpur Airport',
    time: '25 min drive',
    detail: 'Chauffeur airport pick-up available on request',
  },
  {
    id: 'civil-lines',
    label: 'Civil Lines',
    time: '10 min drive',
    detail: 'Business, dining, and riverfront promenades nearby',
  },
] as const;

export type FaqItem = {
  q: string;
  a: string;
  link?: { label: string; href: string };
};

export const HOME_FAQ: FaqItem[] = [
  {
    q: 'What are the check-in and check-out times?',
    a: `Check-in starts at ${CHECK_IN_TIME} and check-out is by ${CHECK_OUT_TIME}. If you need to arrive earlier or leave later, mention it when you book and we will do our best.`,
  },
  {
    q: 'How do I book a suite?',
    a: 'Send a reservation request with your dates and the suite you like. We confirm availability and the rate by email. Nothing is charged when you send the request.',
    link: { label: 'Request a reservation', href: '/booking' },
  },
  {
    q: 'Can I change or cancel my reservation?',
    a: `You can cancel online up to ${CANCEL_CUTOFF_HOURS} hours before check-in using your reservation reference. To change your dates, or to cancel later than that, please contact us for assistance.`,
    link: { label: 'Manage your reservation', href: '/reservation' },
  },
  {
    q: 'Can you arrange airport or railway station transfers?',
    a: 'Tell us your arrival point, date and number of guests when you contact us. We will confirm whether a transfer can be arranged and its cost.',
  },
  {
    q: 'Is there a restaurant, and is breakfast included?',
    a: 'Please contact us for current dining hours and to confirm whether breakfast is included in your room rate.',
  },
  {
    q: 'What do I need to bring when I check in?',
    a: 'A valid photo ID for every adult guest. For international guests or any special case, please contact us before arrival.',
  },
  {
    q: 'Is parking available?',
    a: 'Please contact us before arrival to confirm parking availability and the number of vehicles we can accommodate.',
  },
  {
    q: 'Do you host groups, weddings or events?',
    a: 'Yes. For groups and events, please contact us with your dates and number of guests and we will prepare a quote.',
    link: { label: 'Contact us', href: '/contact' },
  },
];
