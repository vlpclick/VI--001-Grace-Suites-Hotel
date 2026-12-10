import { ValidationRule } from '../middlewares/validate.middleware';

export const createBookingValidator: ValidationRule[] = [
  (body) => (!body.roomId ? 'roomId is required.' : null),
  (body) => (!body.guestName ? 'guestName is required.' : null),
  (body) => (!body.guestEmail ? 'guestEmail is required.' : null),
  (body) => (!body.checkInDate ? 'checkInDate is required.' : null),
  (body) => (!body.checkOutDate ? 'checkOutDate is required.' : null),
];
