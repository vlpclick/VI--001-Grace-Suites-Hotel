import type { Reservation } from '@/components/reservation/types';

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
  m.set('GS-DEMO01', {
    reference: 'GS-DEMO01',
    status: 'confirmed',
    guestName: 'Demo Guest',
    guestEmail: 'demo@example.com',
    guestPhone: '+91 98765 43210',
    checkIn: dayOffset(20),
    checkOut: dayOffset(23),
    guests: 2,
    suite: 'Deluxe Suite',
    specialRequests: 'Late check-in',
    createdAt: new Date().toISOString(),
  });
  m.set('GS-4NQ7TH', {
    reference: 'GS-4NQ7TH', status: 'requested', guestName: 'Priya Nair', guestEmail: 'priya@example.com', guestPhone: '+91 99001 22334',
    checkIn: dayOffset(6), checkOut: dayOffset(8), guests: 2, suite: 'Premier Suite', specialRequests: 'Quiet room, please',
    createdAt: new Date(Date.now() - 3 * 3_600_000).toISOString(),
  });
  m.set('GS-8WX2KD', {
    reference: 'GS-8WX2KD', status: 'confirmed', guestName: 'Arjun Singh', guestEmail: 'arjun@example.com', guestPhone: '+91 98111 22000',
    checkIn: dayOffset(0), checkOut: dayOffset(2), guests: 3, suite: 'Family Suite', specialRequests: '',
    createdAt: new Date(Date.now() - 4 * 86_400_000).toISOString(),
  });
  m.set('GS-5BM6RC', {
    reference: 'GS-5BM6RC', status: 'cancelled', guestName: 'Meera Kapoor', guestEmail: 'meera@example.com', guestPhone: '+91 97000 11122',
    checkIn: dayOffset(12), checkOut: dayOffset(14), guests: 2, suite: 'Deluxe Suite', specialRequests: '',
    createdAt: new Date(Date.now() - 6 * 86_400_000).toISOString(), cancelledAt: new Date().toISOString(), cancelReason: 'My plans changed',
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
  async list(): Promise<Reservation[]> {
    return [...db.values()].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  },
  async exists(reference: string): Promise<boolean> {
    return db.has(reference);
  },
};
