export const ROOM_TYPES = {
  DELUXE: 'deluxe',
  EXECUTIVE_PREMIUM: 'executive_premium',
  EXECUTIVE_PREMIUM_SUITE: 'executive_premium_suite',
  MVR_EXECUTIVE_PREMIUM_SUITE: 'mvr_executive_premium_suite',
  EXECUTIVE_SUITE: 'executive_suite',
  PRESIDENTIAL_SUITE: 'presidential_suite',
  PENTHOUSE: 'penthouse',
} as const;

export type RoomType = (typeof ROOM_TYPES)[keyof typeof ROOM_TYPES];
