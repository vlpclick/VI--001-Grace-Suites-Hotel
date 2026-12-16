import { prisma } from '@/lib/prisma';
import { LEAD_STATUSES, type Lead, type LeadStatus } from '@/lib/admin/store';

function isLeadStatus(value: string): value is LeadStatus {
  return LEAD_STATUSES.some((status) => status === value);
}

function mapLead(row: {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  subject: string;
  interest: string | null;
  message: string;
  source: string;
  status: string;
  createdAt: Date;
}): Lead {
  const status = row.status.toLowerCase();
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    phone: row.phone ?? '',
    interest: row.interest || row.subject,
    message: row.message,
    source: row.source,
    status: isLeadStatus(status) ? status : 'new',
    createdAt: row.createdAt.toISOString(),
  };
}

export const leadsStore = {
  async list(): Promise<Lead[]> {
    const records = await prisma.contactInquiry.findMany({ orderBy: { createdAt: 'desc' } });
    return records.map(mapLead);
  },

  async get(id: string): Promise<Lead | null> {
    const record = await prisma.contactInquiry.findUnique({ where: { id } });
    return record ? mapLead(record) : null;
  },

  async save(lead: Lead): Promise<void> {
    await prisma.contactInquiry.update({
      where: { id: lead.id },
      data: { status: lead.status.toUpperCase() },
    });
  },

  async add(input: Omit<Lead, 'id' | 'status' | 'createdAt'>): Promise<Lead> {
    const record = await prisma.contactInquiry.create({
      data: {
        name: input.name,
        email: input.email,
        phone: input.phone || null,
        subject: input.interest,
        interest: input.interest,
        message: input.message,
        source: input.source,
      },
    });
    return mapLead(record);
  },
};
