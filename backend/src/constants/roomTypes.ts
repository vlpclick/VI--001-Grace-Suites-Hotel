export const ROOM_TYPES = {
  DELUXE: 'deluxe',
  EXECUTIVE_PREMIUM: 'executive_premium',
  PRESIDENT_PREMIUM: 'president_premium',
  EXECUTIVE_SUITE: 'executive_suite',
  PRESIDENTIAL_SUITE: 'presidential_suite',
  PENTHOUSE: 'penthouse',
} as const;

export type RoomType = (typeof ROOM_TYPES)[keyof typeof ROOM_TYPES];
