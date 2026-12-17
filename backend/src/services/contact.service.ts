import { randomUUID } from 'node:crypto';
import { getDatabasePool } from '../config/database';
import { ApiError } from '../utils/ApiError';

export const LEAD_STATUSES = ['new', 'contacted', 'quoted', 'won', 'lost'] as const;
export type LeadStatus = (typeof LEAD_STATUSES)[number];

interface ContactInquiryRow {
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
}

export interface LeadRecord {
  id: string;
  name: string;
  email: string;
  phone: string;
  interest: string;
  message: string;
  source: string;
  status: LeadStatus;
  createdAt: string;
}

function isLeadStatus(value: string): value is LeadStatus {
  return LEAD_STATUSES.some((status) => status === value);
}

function mapLead(row: ContactInquiryRow): LeadRecord {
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

export const contactService = {
  async submitInquiry(input: {
    name: string;
    email: string;
    phone?: string;
    subject?: string;
    topic?: string;
    message: string;
    source?: string;
  }): Promise<{ id: string; createdAt: string }> {
    const name = input.name.trim();
    const email = input.email.trim().toLowerCase();
    const subject = (input.subject ?? input.topic ?? '').trim();
    const message = input.message.trim();
    const phone = (input.phone ?? '').trim();
    const source = (input.source ?? 'Contact form').trim() || 'Contact form';

    if (
      name.length < 2 ||
      name.length > 120 ||
      !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) ||
      email.length > 200 ||
      !subject ||
      subject.length > 160 ||
      phone.length > 30 ||
      !message ||
      message.length > 5000
    ) {
      throw new ApiError(400, 'Please provide a name, valid email, subject, and message.');
    }

    const result = await getDatabasePool().query<{ id: string; createdAt: Date }>(
      `INSERT INTO "contact_inquiries" (id, name, email, phone, subject, interest, message, source, status, "createdAt", "updatedAt")
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, 'NEW', NOW(), NOW())
       RETURNING id, "createdAt"`,
      [randomUUID(), name, email, phone || null, subject, subject, message, source],
    );

    const row = result.rows[0];
    return {
      id: row.id,
      createdAt: row.createdAt.toISOString(),
    };
  },

  async listInquiries(): Promise<LeadRecord[]> {
    const result = await getDatabasePool().query<ContactInquiryRow>(
      `SELECT id, name, email, phone, subject, interest, message, source, status, "createdAt"
       FROM "contact_inquiries"
       ORDER BY "createdAt" DESC`,
    );
    return result.rows.map(mapLead);
  },

  async updateInquiryStatus(id: string, status: LeadStatus): Promise<LeadRecord> {
    if (!isLeadStatus(status)) {
      throw new ApiError(400, 'Invalid lead status.');
    }

    const result = await getDatabasePool().query<ContactInquiryRow>(
      `UPDATE "contact_inquiries"
       SET status = $2, "updatedAt" = NOW()
       WHERE id = $1
       RETURNING id, name, email, phone, subject, interest, message, source, status, "createdAt"`,
      [id, status.toUpperCase()],
    );

    const row = result.rows[0];
    if (!row) {
      throw new ApiError(404, 'Inquiry not found.');
    }
    return mapLead(row);
  },
};
