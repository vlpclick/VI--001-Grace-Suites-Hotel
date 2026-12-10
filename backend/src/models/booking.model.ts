import { BookingStatus } from '../constants/bookingStatus';

export interface Booking {
  id: string;
  bookingReference: string;
  roomId: string;
  guestId?: string;
  guestName: string;
  guestEmail: string;
  guestPhone: string;
  checkInDate: Date;
  checkOutDate: Date;
  guestsCount: number;
  totalAmount: number;
  status: BookingStatus;
  specialRequests?: string;
  createdAt: Date;
  updatedAt: Date;
}
