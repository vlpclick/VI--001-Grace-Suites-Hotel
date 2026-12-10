import { BOOKING_STATUS } from '../constants/bookingStatus';
import { Booking } from '../models/booking.model';
import { calculateNights } from '../utils/date.util';

export const bookingService = {
  async createBooking(payload: {
    roomId: string;
    guestName: string;
    guestEmail: string;
    guestPhone: string;
    checkInDate: string;
    checkOutDate: string;
    guestsCount?: number;
    specialRequests?: string;
  }): Promise<Booking> {
    const checkIn = new Date(payload.checkInDate);
    const checkOut = new Date(payload.checkOutDate);
    const nights = Math.max(1, calculateNights(checkIn, checkOut));
    const now = new Date();

    return {
      id: `bkg_${Date.now()}`,
      bookingReference: `GS-${Math.floor(100000 + Math.random() * 900000)}`,
      roomId: payload.roomId,
      guestName: payload.guestName,
      guestEmail: payload.guestEmail,
      guestPhone: payload.guestPhone,
      checkInDate: checkIn,
      checkOutDate: checkOut,
      guestsCount: payload.guestsCount ?? 1,
      totalAmount: nights * 240,
      status: BOOKING_STATUS.CONFIRMED,
      specialRequests: payload.specialRequests,
      createdAt: now,
      updatedAt: now,
    };
  },
};
