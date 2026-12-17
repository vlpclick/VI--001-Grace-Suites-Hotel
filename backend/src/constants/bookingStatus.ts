export const BOOKING_STATUS = {
  REQUESTED: 'REQUESTED',
  CONFIRMED: 'CONFIRMED',
  CANCELLED: 'CANCELLED',
  PENDING: 'REQUESTED',
} as const;

export type DbBookingStatus = 'REQUESTED' | 'CONFIRMED' | 'CANCELLED';
export type PublicReservationStatus = 'requested' | 'confirmed' | 'cancelled';
export type BookingStatus =
  | 'pending'
  | 'confirmed'
  | 'checked_in'
  | 'checked_out'
  | 'cancelled'
  | DbBookingStatus
  | PublicReservationStatus;

export const STATUS_TO_PUBLIC: Record<DbBookingStatus, PublicReservationStatus> = {
  REQUESTED: 'requested',
  CONFIRMED: 'confirmed',
  CANCELLED: 'cancelled',
};

export const STATUS_FROM_PUBLIC: Record<PublicReservationStatus, DbBookingStatus> = {
  requested: 'REQUESTED',
  confirmed: 'CONFIRMED',
  cancelled: 'CANCELLED',
};
