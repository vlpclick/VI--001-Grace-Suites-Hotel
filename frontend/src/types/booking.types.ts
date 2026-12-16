import type { PaymentMethod } from '@/lib/payment-methods';

export type BookingStatus =
  | 'pending'
  | 'confirmed'
  | 'checked_in'
  | 'checked_out'
  | 'cancelled';

export interface CreateBookingPayload {
  roomId: string;
  guestName: string;
  guestEmail: string;
  guestPhone: string;
  checkInDate: string;
  checkOutDate: string;
  guestsCount: number;
  specialRequests?: string;
  paymentMethod?: PaymentMethod;
}

export interface Booking extends CreateBookingPayload {
  id: string;
  bookingReference: string;
  totalAmount: number;
  status: BookingStatus;
  createdAt: string;
}
