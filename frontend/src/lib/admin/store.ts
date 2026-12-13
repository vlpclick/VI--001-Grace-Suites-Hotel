import { SUITE_LIST } from '@/components/suites/suites-data';

/* DEMO STORES: kept in server memory, reset on restart. Swap each method for your database. */

export const LEAD_STATUSES = ['new', 'contacted', 'quoted', 'won', 'lost'] as const;
export type LeadStatus = (typeof LEAD_STATUSES)[number];

export type Lead = {
  id: string;
  name: string;
  email: string;
  phone: string;
  interest: string; // suite, dates, topic
  message: string;
  source: string;
  status: LeadStatus;
  createdAt: string;
};

export type Rate = { suite: string; base: number; weekendPct: number; units: number; minNights: number; active: boolean };

const g = globalThis as unknown as { __gsLeads?: Map<string, Lead>; __gsRates?: Map<string, Rate> };
const ago = (h: number) => new Date(Date.now() - h * 3_600_000).toISOString();

// TODO: delete the demo leads before going live
const leadSeed: Omit<Lead, 'id'>[] = [
  { name: 'Clara Vance', email: 'clara@example.com', phone: '+91 98765 43210', interest: 'Deluxe Suite, 3 nights in January', message: 'Is early check-in possible?', source: 'Contact form', status: 'new', createdAt: ago(2) },
  { name: 'Rohit Mehra', email: 'rohit@example.com', phone: '+91 91234 56780', interest: 'Family Suite, wedding weekend', message: 'We need 3 rooms for 2 nights.', source: 'Phone call', status: 'contacted', createdAt: ago(20) },
  { name: 'Ananya Rao', email: 'ananya@example.com', phone: '+91 99887 76655', interest: 'Premier Suite', message: 'Do you arrange airport pick-up?', source: 'WhatsApp', status: 'quoted', createdAt: ago(46) },
  { name: 'Imran Qureshi', email: 'imran@example.com', phone: '+91 90000 11122', interest: 'Corporate stay, 5 nights', message: 'Looking for a monthly corporate rate.', source: 'Contact form', status: 'won', createdAt: ago(90) },
  { name: 'Sophie Laurent', email: 'sophie@example.com', phone: '+33 6 12 34 56 78', interest: 'Deluxe Suite', message: 'Dates are not fixed yet.', source: 'Contact form', status: 'lost', createdAt: ago(150) },
];

const leads = (g.__gsLeads ??= new Map(leadSeed.map((l) => { const id = crypto.randomUUID(); return [id, { ...l, id }] as const; })));

const baseRates = [6500, 9500, 13000];
const unitSeed = [8, 10, 6];
const rateSeed: Rate[] = SUITE_LIST.map((s, i) => ({
  suite: s.name,
  base: baseRates[i] ?? 8000,
  weekendPct: 20,
  units: unitSeed[i] ?? 4,
  minNights: 1,
  active: true,
}));
const rates = (g.__gsRates ??= new Map(rateSeed.map((r) => [r.suite, r] as const))); // TODO: real rates

export const leadsStore = {
  async list() { return [...leads.values()].sort((a, b) => b.createdAt.localeCompare(a.createdAt)); },
  async get(id: string) { return leads.get(id) ?? null; },
  async save(l: Lead) { leads.set(l.id, l); },
  async add(l: Omit<Lead, 'id' | 'status' | 'createdAt'>) {
    const lead: Lead = { ...l, id: crypto.randomUUID(), status: 'new', createdAt: new Date().toISOString() };
    leads.set(lead.id, lead);
    return lead;
  },
};

export const ratesStore = {
  async list() { return [...rates.values()]; },
  async saveAll(next: Rate[]) { next.forEach((r) => rates.set(r.suite, r)); },
};
