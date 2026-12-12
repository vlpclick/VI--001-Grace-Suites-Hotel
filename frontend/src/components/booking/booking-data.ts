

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


export const SUITES = [
  {
    name: 'Deluxe Suite',
    blurb: 'Garden-facing room with a walnut writing desk and a king bed.',
    image: ROOM_IMAGE,
    position: '30% center',
  },
  {
    name: 'Premier Suite',
    blurb: 'More space to settle in, with a private sitting area.',
    image: ROOM_IMAGE,
    position: '60% center',
  },
  {
    name: 'Family Suite',
    blurb: 'Room for the whole family, with extra beds on request.',
    image: ROOM_IMAGE,
    position: '85% center',
  },
];
export const SUITE_NAMES = SUITES.map((s) => s.name);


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
