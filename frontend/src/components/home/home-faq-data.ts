import { CHECK_IN_TIME, CHECK_OUT_TIME } from '@/components/booking/booking-data';
import { CANCEL_CUTOFF_HOURS } from '@/components/reservation/policy';

export type FaqItem = { q: string; a: string; link?: { label: string; href: string } };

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
