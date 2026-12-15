export const MODULES = [
  'Dashboard', 'Leads & Enquiries', 'Reservations', 'Room & Inventory', 'Channel Manager',
  'Guest History', 'Users & Staff', 'Roles & Access', 'Reviews & Feedback',
] as const;
export type Module = (typeof MODULES)[number];
export type Level = 'none' | 'view' | 'edit';
export const LEVELS: Level[] = ['none', 'view', 'edit'];
