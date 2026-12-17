import { isPaymentMethod } from '../constants/paymentMethods';
import { ValidationRule } from '../middlewares/validate.middleware';
import { isValidDateRange } from '../utils/date.util';

export const createBookingValidator: ValidationRule[] = [
  (body) => {
    const room = body.roomId ?? body.roomSlug ?? body.suite;
    return typeof room !== 'string' || !room.trim() ? 'Select a room type.' : null;
  },
  (body) => {
    const name = body.guestName ?? body.name;
    return typeof name !== 'string' || name.trim().length < 2 ? 'guestName is required.' : null;
  },
  (body) => {
    const email = body.guestEmail ?? body.email;
    return typeof email !== 'string' || !email.trim() ? 'guestEmail is required.' : null;
  },
  (body) => {
    const phone = body.guestPhone ?? body.phone;
    return typeof phone !== 'string' || !phone.trim() ? 'guestPhone is required.' : null;
  },
  (body) => {
    const checkIn = body.checkInDate ?? body.checkIn;
    const checkOut = body.checkOutDate ?? body.checkOut;
    return !isValidDateRange(checkIn, checkOut)
      ? 'checkInDate and checkOutDate must be valid dates with check-out after check-in.'
      : null;
  },
  (body) => {
    const rawGuests = body.guestsCount ?? body.guests;
    if (rawGuests === undefined) return null;
    const guests = Number(rawGuests);
    return !Number.isSafeInteger(guests) || guests < 1 || guests > 2
      ? 'guestsCount must be 1 or 2.'
      : null;
  },
  (body) =>
    body.paymentMethod !== undefined && !isPaymentMethod(body.paymentMethod)
      ? 'Choose a valid payment method.'
      : null,
  (body) =>
    body.specialRequests !== undefined && typeof body.specialRequests !== 'string'
      ? 'specialRequests must be a string.'
      : null,
];
