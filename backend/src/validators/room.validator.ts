import { ValidationRule } from '../middlewares/validate.middleware';

export const createRoomValidator: ValidationRule[] = [
  (body) => (!body.name ? 'Room name is required.' : null),
  (body) => (!body.type ? 'Room type is required.' : null),
  (body) => (typeof body.pricePerNight !== 'number' ? 'pricePerNight must be a number.' : null),
];
