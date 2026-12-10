export const ROLES = {
  GUEST: 'guest',
  STAFF: 'staff',
  ADMIN: 'admin',
} as const;

export type UserRole = (typeof ROLES)[keyof typeof ROLES];
