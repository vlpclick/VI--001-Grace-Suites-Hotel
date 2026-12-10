import { apiFetch } from '@/lib/api-client';
import { ApiResponse } from '@/types/api.types';
import { Booking, CreateBookingPayload } from '@/types/booking.types';

export const bookingService = {
  create: (payload: CreateBookingPayload) =>
    apiFetch<ApiResponse<Booking>>('/bookings', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
};
