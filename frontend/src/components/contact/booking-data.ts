import { SUITE_LIST } from '@/components/suites/suites-data';

/* Single place for booking-page content. Replace every TODO with real details. */

export const serif =
  'font-[family-name:var(--font-display,Georgia,"Times_New_Roman",serif)]';

export const ROOM_IMAGE =
  'https://images.unsplash.com/photo-1611892440504-42a792e24d32?auto=format&fit=crop&w=1600&q=80'; //  local /public image

export const CHECK_IN_TIME = '2:00 pm'; // TODO
export const CHECK_OUT_TIME = '11:00 am'; // TODO

export { CONTACT } from '@/components/contact/contact-data';

// Suites now come from the Suites page data, so names always match.
export const SUITES = SUITE_LIST.map((s) => ({
  name: s.name,
  blurb: s.tagline,
  image: s.image,
  position: s.position,
}));
export const SUITE_NAMES = SUITES.map((s) => s.name);

// TODO: replace with your real policies
export const FAQ = [
  {
    q: 'What are the check-in and check-out times?',
    a: `Check-in starts at ${CHECK_IN_TIME} and check-out is by ${CHECK_OUT_TIME}. If you need to arrive earlier or leave later, mention it in special requests and we will do our best.`,
  },
  {
    q: 'Can I change or cancel my booking?',
    a: 'Write your cancellation and change policy here, including any deadlines and fees.',
  },
  {
    q: 'Can you arrange a pick-up from the airport or railway station?',
    a: 'Describe your transfer options and how guests can request them.',
  },
  {
    q: 'How do I pay?',
    a: 'Explain when payment is due and which methods you accept. Nothing is charged when you send the request form.',
  },
];
