import type { PublicReservation } from '@/components/reservation/types';
import { apiFetch } from '@/lib/api-client';
import { ApiResponse } from '@/types/api.types';
import { Booking, CreateBookingPayload } from '@/types/booking.types';

export const bookingService = {
  create: (payload: CreateBookingPayload) =>
    apiFetch<ApiResponse<Booking>>('/bookings', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  lookup: (payload: { reference: string; email: string }) =>
    apiFetch<ApiResponse<PublicReservation>>('/reservations/lookup', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  cancel: (payload: { reference: string; email: string; reason?: string }) =>
    apiFetch<ApiResponse<PublicReservation>>('/reservations/cancel', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
};
