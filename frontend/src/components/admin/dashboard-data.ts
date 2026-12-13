/* PLACEHOLDER DATA. Replace with queries against your reservations database. */

export const FILTERS = ['All guests', 'Mobile', 'Direct'] as const;
export type Filter = (typeof FILTERS)[number];

export const STEPS = ['Visited', 'Viewed suites', 'Started request', 'Sent request', 'Confirmed'];

export const FUNNEL: Record<Filter, number[]> = {
  'All guests': [12480, 5610, 1420, 860, 610],
  Mobile: [7900, 3300, 740, 420, 270],
  Direct: [3100, 1900, 680, 470, 380],
};

export const COHORTS = [
  { label: 'Jul 2026', values: [100, 34, 24, 19, 16, 13] },
  { label: 'Aug 2026', values: [100, 31, 22, 18, 14] },
  { label: 'Sep 2026', values: [100, 36, 26, 20] },
  { label: 'Oct 2026', values: [100, 33, 23] },
  { label: 'Nov 2026', values: [100, 38] },
  { label: 'Dec 2026', values: [100] },
];
