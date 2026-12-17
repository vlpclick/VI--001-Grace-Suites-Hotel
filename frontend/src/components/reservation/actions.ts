'use server';

import { BackendApiError, backendFetch } from '@/lib/backend-api';
import type { PaymentMethod } from '@/lib/payment-methods';
import { hotelToday } from './policy';
import type { ActionResult, PublicReservation } from './types';

const GENERIC_ERROR = 'We could not process that request. Please try again.';

export async function lookupReservation(input: {
  reference: string;
  email: string;
}): Promise<ActionResult<PublicReservation>> {
  try {
    const data = await backendFetch<PublicReservation>('/reservations/lookup', {
      method: 'POST',
      body: JSON.stringify({
        reference: String(input.reference ?? ''),
        email: String(input.email ?? ''),
      }),
    });
    return { ok: true, data };
  } catch (error) {
    if (error instanceof BackendApiError) {
      return { ok: false, error: error.message };
    }
    return { ok: false, error: GENERIC_ERROR };
  }
}

export async function cancelReservation(input: {
  reference: string;
  email: string;
  reason?: string;
}): Promise<ActionResult<PublicReservation>> {
  try {
    const data = await backendFetch<PublicReservation>('/reservations/cancel', {
      method: 'POST',
      body: JSON.stringify({
        reference: String(input.reference ?? ''),
        email: String(input.email ?? ''),
        reason: input.reason ? String(input.reason).slice(0, 200) : undefined,
      }),
    });
    return { ok: true, data };
  } catch (error) {
    if (error instanceof BackendApiError) {
      return { ok: false, error: error.message };
    }
    return { ok: false, error: GENERIC_ERROR };
  }
}

/** Called by the booking form. Returns the reference the guest uses to manage this booking. */
export async function createReservation(data: {
  guestName: string;
  guestEmail: string;
  guestPhone: string;
  checkIn: string;
  checkOut: string;
  guests: string;
  suite: string;
  specialRequests: string;
  paymentMethod: PaymentMethod;
}): Promise<{ reference: string }> {
  const email = String(data.guestEmail ?? '').trim();
  const today = hotelToday();
  const valid =
    String(data.guestName ?? '').trim().length > 1 &&
    /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) &&
    /^\d{4}-\d{2}-\d{2}$/.test(data.checkIn) &&
    /^\d{4}-\d{2}-\d{2}$/.test(data.checkOut) &&
    data.checkIn >= today &&
    data.checkOut > data.checkIn;
  if (!valid) throw new Error('Please check your details and dates.');

  const reservation = await backendFetch<{ reference: string }>('/bookings', {
    method: 'POST',
    body: JSON.stringify({
      guestName: String(data.guestName ?? ''),
      guestEmail: email,
      guestPhone: String(data.guestPhone ?? ''),
      checkIn: data.checkIn,
      checkOut: data.checkOut,
      guests: Number(data.guests),
      suite: String(data.suite ?? ''),
      specialRequests: String(data.specialRequests ?? ''),
      paymentMethod: data.paymentMethod,
    }),
  });

  return { reference: reservation.reference };
}
