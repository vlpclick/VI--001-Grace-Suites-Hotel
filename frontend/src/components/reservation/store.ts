import type { Reservation } from './types';

/* DEMO STORE: reservations live in server memory and disappear on restart or redeploy.
   Replace the three methods below with your database (Prisma, Drizzle, Supabase, etc.).
   Nothing else in the app needs to change. */

const g = globalThis as unknown as { __graceReservations?: Map<string, Reservation> };

function dayOffset(n: number) {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

function seed() {
  const m = new Map<string, Reservation>();
  // TODO: delete this demo record before going live
  m.set('GS-7K2M9Q', {
    reference: 'GS-7K2M9Q',
    status: 'confirmed',
    guestName: 'Clara Vance',
    guestEmail: 'clara@example.com',
    guestPhone: '+91 98765 43210',
    checkIn: dayOffset(20),
    checkOut: dayOffset(23),
    guests: 2,
    suite: 'Deluxe Suite',
    specialRequests: 'Late check-in',
    createdAt: new Date().toISOString(),
  });
  return m;
}

const db = (g.__graceReservations ??= seed());

export const store = {
  async get(reference: string): Promise<Reservation | null> {
    return db.get(reference) ?? null;
  },
  async save(r: Reservation): Promise<void> {
    db.set(r.reference, r);
  },
  async exists(reference: string): Promise<boolean> {
    return db.has(reference);
  },
};
