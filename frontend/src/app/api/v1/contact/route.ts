import { allow } from '@/components/reservation/rate-limit';
import { apiError, apiFailure, apiSuccess } from '@/lib/api-response';
import { prisma } from '@/lib/prisma';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  const clientKey =
    request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    request.headers.get('x-real-ip') ||
    'unknown';
  if (!allow(`api-contact:${clientKey}`, 5)) {
    return apiFailure('Too many requests. Please try again later.', 429);
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return apiFailure('Request body must be valid JSON.', 400);
  }

  try {
    if (!body || typeof body !== 'object' || Array.isArray(body)) {
      return apiFailure('A contact inquiry is required.', 400);
    }
    const input = body as Record<string, unknown>;
    const name = typeof input.name === 'string' ? input.name.trim() : '';
    const email = typeof input.email === 'string' ? input.email.trim().toLowerCase() : '';
    const subject =
      typeof input.subject === 'string'
        ? input.subject.trim()
        : typeof input.topic === 'string'
          ? input.topic.trim()
          : '';
    const message = typeof input.message === 'string' ? input.message.trim() : '';
    const phone = typeof input.phone === 'string' ? input.phone.trim() : '';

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
      return apiFailure('Please provide a name, valid email, subject, and message.', 400);
    }

    const inquiry = await prisma.contactInquiry.create({
      data: {
        name,
        email,
        phone: phone || null,
        subject,
        interest: subject,
        message,
        source: 'Contact form',
      },
      select: { id: true, createdAt: true },
    });
    return apiSuccess(inquiry, 'Inquiry received. Our concierge will respond shortly.', 201);
  } catch (error) {
    return apiError(error, 'CONTACT_POST');
  }
}
