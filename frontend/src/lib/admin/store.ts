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
