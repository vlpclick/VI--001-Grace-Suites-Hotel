import type { PaymentMethod } from '@/lib/payment-methods';

export type ReservationStatus = 'requested' | 'confirmed' | 'cancelled';

/** The full record, as stored. Never send this object to the browser. */
export type Reservation = {
  reference: string;
  status: ReservationStatus;
  guestName: string;
  guestEmail: string;
  guestPhone: string;
  checkIn: string; // YYYY-MM-DD
  checkOut: string; // YYYY-MM-DD
  guests: number;
  suite: string;
  totalAmount: number;
  paymentMethod: PaymentMethod;
  specialRequests: string;
  createdAt: string; // ISO timestamp
  cancelledAt?: string;
  cancelReason?: string;
};

/** What the browser is allowed to see: no full email, no phone. */
export type PublicReservation = Omit<Reservation, 'guestEmail' | 'guestPhone'> & {
  emailMasked: string;
  nights: number;
  canCancel: boolean;
  cancelBlockedReason?: string;
};

export type ActionResult<T> = { ok: true; data: T } | { ok: false; error: string };
