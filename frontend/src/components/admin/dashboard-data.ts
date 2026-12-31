/* PLACEHOLDER DATA. Replace with queries against your reservations database. */

export const FILTERS = ['All guests', 'Mobile', 'Direct'] as const;
export type Filter = (typeof FILTERS)[number];

export const STEPS = ['Visited', 'Viewed suites', 'Started request', 'Sent request', 'Confirmed'];

export const FUNNEL: Record<Filter, number[]> = {
  'All guests': [12480, 5610, 1420, 860, 610],
  Mobile: [7900, 3300, 740, 420, 270],
  Direct: [3100, 1900, 680, 470, 380],
};

/* Contextual copy and suggestions for each drop between two funnel steps */
export const LEAK_NOTES = [
  'Many visitors leave before they look at a suite.',
  'Guests look at suites but do not start a request. A shorter first step could win some back.',
  'Guests start a request but do not send it.',
  'Guests send a request but are not confirmed.',
] as const;

export const LEAK_TIPS: readonly (readonly string[])[] = [
  [
    'Show prices and a clear photo at the top of the page.',
    'Add a "Check availability" button on every suite page.',
  ],
  [
    'Shorten the first step of the request form.',
    'Add a one-tap "Enquire on WhatsApp" button.',
  ],
  [
    'Remove optional fields from the request form.',
    'Show a "We reply within minutes" promise beside the form.',
  ],
  [
    'Reply to new requests within minutes.',
    'Send a clear confirmation with the next steps.',
  ],
];

export const COHORTS = [
  { label: 'Jul 2026', values: [100, 34, 24, 19, 16, 13] },
  { label: 'Aug 2026', values: [100, 31, 22, 18, 14] },
  { label: 'Sep 2026', values: [100, 36, 26, 20] },
  { label: 'Oct 2026', values: [100, 33, 23] },
  { label: 'Nov 2026', values: [100, 38] },
  { label: 'Dec 2026', values: [100] },
];
