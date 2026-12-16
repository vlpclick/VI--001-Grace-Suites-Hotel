import { allow } from '@/components/reservation/rate-limit';
import { apiError, apiFailure, apiSuccess } from '@/lib/api-response';
import { createReservationRecord, ReservationStoreError } from '@/lib/reservations/store';
import { isPaymentMethod } from '@/lib/payment-methods';
import { prisma } from '@/lib/prisma';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  const clientKey =
    request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    request.headers.get('x-real-ip') ||
    'unknown';
  if (!allow(`api-booking:${clientKey}`, 10)) {
    return apiFailure('Too many requests. Please wait a few minutes and try again.', 429);
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return apiFailure('Request body must be valid JSON.', 400);
  }

  try {
    if (!body || typeof body !== 'object' || Array.isArray(body)) {
      return apiFailure('A booking request body is required.', 400);
    }
    const input = body as Record<string, unknown>;
    const selectedRoom = input.suite ?? input.roomSlug ?? input.roomId;
    if (typeof selectedRoom !== 'string' || !selectedRoom.trim()) {
      return apiFailure('Select a room type.', 400);
    }

    const room = await prisma.room.findFirst({
      where: {
        OR: [
          { slug: selectedRoom.trim() },
          { name: selectedRoom.trim() },
          { id: selectedRoom.trim() },
        ],
        isActive: true,
      },
      select: { name: true },
    });
    if (!room) return apiFailure('The selected room type was not found.', 404);

    const guestName = input.guestName ?? input.name;
    const guestEmail = input.guestEmail ?? input.email;
    const guestPhone = input.guestPhone ?? input.phone;
    const checkIn = input.checkIn ?? input.checkInDate;
    const checkOut = input.checkOut ?? input.checkOutDate;
    const guests = Number(input.guests ?? input.guestsCount);
    const paymentMethod = input.paymentMethod ?? 'PAY_AT_HOTEL';

    if (
      typeof guestName !== 'string' ||
      typeof guestEmail !== 'string' ||
      typeof guestPhone !== 'string' ||
      typeof checkIn !== 'string' ||
      typeof checkOut !== 'string' ||
      !isPaymentMethod(paymentMethod)
    ) {
      return apiFailure('One or more booking details are invalid.', 400);
    }

    const reservation = await createReservationRecord({
      guestName,
      guestEmail,
      guestPhone,
      checkIn,
      checkOut,
      guests,
      suite: room.name,
      specialRequests:
        typeof input.specialRequests === 'string' ? input.specialRequests : '',
      paymentMethod,
    });

    return apiSuccess(reservation, 'Reservation request received.', 201);
  } catch (error) {
    if (error instanceof ReservationStoreError) {
      return apiFailure(error.message, error.statusCode);
    }
    return apiError(error, 'BOOKING_POST');
  }
}
