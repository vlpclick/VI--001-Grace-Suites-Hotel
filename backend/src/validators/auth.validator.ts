import { ValidationRule } from '../middlewares/validate.middleware';

export const registerValidator: ValidationRule[] = [
  (body) => (!body.fullName ? 'fullName is required.' : null),
  (body) => (!body.email ? 'email is required.' : null),
  (body) => (!body.password ? 'password is required.' : null),
];

export const loginValidator: ValidationRule[] = [
  (body) => (!body.email ? 'email is required.' : null),
  (body) => (!body.password ? 'password is required.' : null),
];
