import { ValidationRule } from '../middlewares/validate.middleware';
import { isValidDateRange } from '../utils/date.util';

export const createBookingValidator: ValidationRule[] = [
  (body) => (typeof body.roomId !== 'string' || !body.roomId.trim() ? 'roomId is required.' : null),
  (body) => (typeof body.guestName !== 'string' || !body.guestName.trim() ? 'guestName is required.' : null),
  (body) => (typeof body.guestEmail !== 'string' || !body.guestEmail.trim() ? 'guestEmail is required.' : null),
  (body) => (typeof body.guestPhone !== 'string' || !body.guestPhone.trim() ? 'guestPhone is required.' : null),
  (body) =>
    (!isValidDateRange(body.checkInDate, body.checkOutDate)
      ? 'checkInDate and checkOutDate must be valid dates with check-out after check-in.'
      : null),
  (body) =>
    (body.guestsCount !== undefined &&
    (!Number.isSafeInteger(body.guestsCount) || Number(body.guestsCount) < 1)
      ? 'guestsCount must be a positive integer.'
      : null),
  (body) =>
    (body.specialRequests !== undefined && typeof body.specialRequests !== 'string'
      ? 'specialRequests must be a string.'
      : null),
];
