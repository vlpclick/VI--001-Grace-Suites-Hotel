import { MODULES, type Level, type Module } from './constants';

/* DEMO STORES in server memory (reset on restart). Replace each function body with your database. */

export type Role = { id: string; name: string; description: string; locked?: boolean; perms: Record<Module, Level> };
export type Staff = { id: string; name: string; email: string; roleId: string; status: 'active' | 'invited' | 'deactivated'; lastActive?: string; owner?: boolean; phone?: string; department?: string; shift?: string };
export type Channel = { id: string; name: string; status: 'not-connected' | 'pending' | 'connected'; propertyId: string; open: boolean; commissionPct: number; adjustPct: number };
export type Review = { id: string; guest: string; source: string; rating: number; text: string; date: string; status: 'new' | 'replied' | 'flagged'; reply?: string; featured?: boolean };
export type GuestMeta = { vip: boolean; notes: string };

const perms = (o: Partial<Record<Module, Level>>, base: Level = 'none') =>
  Object.fromEntries(MODULES.map((m) => [m, o[m] ?? base])) as Record<Module, Level>;
const ago = (d: number) => new Date(Date.now() - d * 86_400_000).toISOString();

function seed() {
  const roles: Role[] = [
    { id: 'owner', name: 'Owner', description: 'Full access to everything.', locked: true, perms: perms({}, 'edit') },
    { id: 'manager', name: 'Manager', description: 'Runs the property day to day.', perms: perms({ 'Users & Staff': 'view', 'Roles & Access': 'none' }, 'edit') },
    { id: 'front-desk', name: 'Front desk', description: 'Handles arrivals, enquiries and guests.', perms: perms({ Dashboard: 'view', 'Leads & Enquiries': 'edit', Reservations: 'edit', 'Room & Inventory': 'view', 'Guest History': 'edit', 'Reviews & Feedback': 'view' }) },
    { id: 'revenue', name: 'Revenue manager', description: 'Owns rates, inventory and channels.', perms: perms({ Dashboard: 'view', Reservations: 'view', 'Room & Inventory': 'edit', 'Channel Manager': 'edit' }) },
    { id: 'viewer', name: 'Read-only', description: 'Can look but not change.', perms: perms({ 'Users & Staff': 'none', 'Roles & Access': 'none' }, 'view') },
  ];
  const staff: Staff[] = [
    { id: 's-owner', name: 'Owner', email: process.env.ADMIN_EMAIL ?? 'owner@gracesuites.com', roleId: 'owner', status: 'active', lastActive: ago(0), owner: true, department: 'Executive', shift: 'General' },
    { id: 's-1', name: 'Neha Verma', email: 'neha@gracesuites.com', roleId: 'manager', status: 'active', lastActive: ago(1), phone: '+91 98765 43210', department: 'Operations', shift: 'Morning' }, // TODO: demo staff
    { id: 's-2', name: 'Karan Joshi', email: 'karan@gracesuites.com', roleId: 'front-desk', status: 'active', lastActive: ago(0), phone: '+91 91234 56780', department: 'Reception', shift: 'Morning' },
    { id: 's-3', name: 'Ritu Sharma', email: 'ritu@gracesuites.com', roleId: 'revenue', status: 'invited', department: 'Revenue', shift: 'Evening' },
  ];
  const ch = (id: string, name: string, commissionPct: number): Channel => ({ id, name, status: 'not-connected', propertyId: '', open: true, commissionPct, adjustPct: 0 });
  const channels = [ch('booking', 'Booking.com', 15), ch('mmt', 'MakeMyTrip', 15), ch('goibibo', 'Goibibo', 15), ch('agoda', 'Agoda', 15), ch('airbnb', 'Airbnb', 3)]; // TODO: your real commissions
  const reviews: Review[] = [
    { id: 'r1', guest: 'Clara V.', source: 'Google', rating: 5, text: 'Quiet, beautiful room and the staff remembered our names. The garden view is lovely.', date: ago(2), status: 'new' },
    { id: 'r2', guest: 'Rohit M.', source: 'Booking.com', rating: 4, text: 'Very comfortable stay. Check-in took a little long but the room made up for it.', date: ago(6), status: 'replied', reply: 'Thank you, Rohit. We are looking at how to speed up check-in.' },
    { id: 'r3', guest: 'Ananya R.', source: 'Direct feedback', rating: 5, text: 'Breakfast was excellent and airport pick-up was on time.', date: ago(11), status: 'new' },
    { id: 'r4', guest: 'Imran Q.', source: 'TripAdvisor', rating: 3, text: 'Good room, but the Wi-Fi was slow in the evenings.', date: ago(19), status: 'flagged' },
    { id: 'r5', guest: 'Sophie L.', source: 'Google', rating: 5, text: 'A calm place in a busy city. Would stay again.', date: ago(28), status: 'replied', reply: 'Thank you, Sophie. We would love to welcome you back.' },
  ]; // TODO: demo reviews
  return {
    roles: new Map(roles.map((r) => [r.id, r])),
    staff: new Map(staff.map((s) => [s.id, s])),
    channels: new Map(channels.map((c) => [c.id, c])),
    reviews: new Map(reviews.map((r) => [r.id, r])),
    guests: new Map<string, GuestMeta>(),
  };
}

const g = globalThis as unknown as { __gsMore?: ReturnType<typeof seed> };
const db = (g.__gsMore ??= seed());

export const moreStore = {
  roles: async () => [...db.roles.values()],
  saveRole: async (r: Role) => void db.roles.set(r.id, r),
  deleteRole: async (id: string) => db.roles.delete(id),
  staff: async () => [...db.staff.values()],
  saveStaff: async (s: Staff) => void db.staff.set(s.id, s),
  deleteStaff: async (id: string) => db.staff.delete(id),
  channels: async () => [...db.channels.values()],
  saveChannel: async (c: Channel) => void db.channels.set(c.id, c),
  reviews: async () => [...db.reviews.values()].sort((a, b) => b.date.localeCompare(a.date)),
  saveReview: async (r: Review) => void db.reviews.set(r.id, r),
  guestMeta: async () => db.guests,
  saveGuestMeta: async (email: string, m: GuestMeta) => void db.guests.set(email.toLowerCase(), m),
};
