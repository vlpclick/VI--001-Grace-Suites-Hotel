import { ValidationRule } from '../middlewares/validate.middleware';

export const createContactValidator: ValidationRule[] = [
  (body) => (typeof body.name !== 'string' || body.name.trim().length < 2 ? 'name is required.' : null),
  (body) => (typeof body.email !== 'string' || !body.email.trim() ? 'email is required.' : null),
  (body) => {
    const subject = body.subject ?? body.topic;
    return typeof subject !== 'string' || !subject.trim() ? 'subject is required.' : null;
  },
  (body) => (typeof body.message !== 'string' || !body.message.trim() ? 'message is required.' : null),
];
