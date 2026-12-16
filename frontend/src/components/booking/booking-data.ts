

import { PAYMENT_METHOD_OPTIONS } from '@/lib/payment-methods';
import roomCatalog from '@/data/room-catalog.json';

export const serif =
  'font-[family-name:var(--font-display,Georgia,"Times_New_Roman",serif)]';

export const ROOM_IMAGE =
  'https://images.unsplash.com/photo-1611892440504-42a792e24d32?auto=format&fit=crop&w=1600&q=80'; 

export const CHECK_IN_TIME = '2:00 pm'; 
export const CHECK_OUT_TIME = '11:00 am';

export const CONTACT = {
  phone: '063910 00307',
  email: 'info@hotelmvrgrand.com',
  address: '127/4 MiG, W Block, Juhi Kalan, Saket Nagar, Kanpur, Uttar Pradesh 208014',
};


export const SUITES = roomCatalog.map((room, index) => {
  const positions = ['30% center', '60% center', '85% center'];
  return {
    name: room.name,
    blurb: `Single ₹${room.singleRate.toLocaleString('en-IN')} per night · Double ₹${room.doubleRate.toLocaleString('en-IN')} per night.`,
    singleRate: room.singleRate,
    doubleRate: room.doubleRate,
    image: ROOM_IMAGE,
    position: positions[index] ?? 'center',
  };
});
export const SUITE_NAMES = SUITES.map((s) => s.name);

export const ACCEPTED_PAYMENT_METHODS = PAYMENT_METHOD_OPTIONS;
export type BookingPaymentMethod = (typeof PAYMENT_METHOD_OPTIONS)[number]['value'];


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
    a: 'We accept PhonePe, Google Pay, Paytm, UPI, credit and debit cards, RTGS/NEFT transfers, and other digital payments. You may also pay directly at the hotel. No payment is processed when you send a reservation request.',
  },
];
