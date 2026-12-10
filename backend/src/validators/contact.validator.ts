import { ValidationRule } from '../middlewares/validate.middleware';

export const createContactValidator: ValidationRule[] = [
  (body) => (!body.name ? 'name is required.' : null),
  (body) => (!body.email ? 'email is required.' : null),
  (body) => (!body.message ? 'message is required.' : null),
];
