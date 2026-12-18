import { PAYMENT_METHOD_OPTIONS } from '@/lib/payment-methods';
import roomCatalog from '@/data/room-catalog.json';

export const serif =
  'font-[family-name:var(--font-display,Georgia,"Times_New_Roman",serif)]';

export const ROOM_IMAGE = '/images/gallery/684714922.jpg';

export const CHECK_IN_TIME = '1:00 pm';
export const CHECK_OUT_TIME = '11:00 am';
export const EXTRA_PERSON_CHARGE = 1499;

export const CONTACT = {
  phone: '063910 00307',
  email: 'info@hotelmvrgrand.com',
  address: '127/4 MiG, W Block, Juhi Kalan, Saket Nagar, Kanpur, Uttar Pradesh 208014',
};

export const SUITES = roomCatalog.map((room) => ({
  name: room.name,
  blurb: `Single ₹${room.singleRate.toLocaleString('en-IN')} per night · Double ₹${room.doubleRate.toLocaleString('en-IN')} per night.`,
  singleRate: room.singleRate,
  doubleRate: room.doubleRate,
  image: room.images[0] ?? ROOM_IMAGE,
  position: 'center',
}));
export const SUITE_NAMES = SUITES.map((s) => s.name);

export const ACCEPTED_PAYMENT_METHODS = PAYMENT_METHOD_OPTIONS;
export type BookingPaymentMethod = (typeof PAYMENT_METHOD_OPTIONS)[number]['value'];

export const FAQ = [
  {
    q: 'What are the check-in and check-out times?',
    a: `Check-in starts at ${CHECK_IN_TIME} and check-out is by ${CHECK_OUT_TIME}. If you need to arrive earlier or leave later, mention it in special requests and we will do our best.`,
  },
  {
    q: 'What is the extra person charge?',
    a: `Extra person accommodation is available at ₹${EXTRA_PERSON_CHARGE.toLocaleString('en-IN')} per night. Taxes apply as per prevailing rates, and select on-request facilities may incur additional charges.`,
  },
  {
    q: 'Can I change or cancel my booking?',
    a: 'You can cancel online up to 48 hours before check-in from the My Reservation page. For date changes or late requests, call us on 063910 00307.',
  },
  {
    q: 'How do I pay?',
    a: 'We accept PhonePe, Google Pay, Paytm, UPI, credit and debit cards, RTGS/NEFT transfers, and other digital payments. You may also pay directly at the hotel. No payment is processed when you send a reservation request.',
  },
];
