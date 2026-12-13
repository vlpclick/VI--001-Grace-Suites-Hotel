'use server';

import { revalidatePath } from 'next/cache';
import { requireAdmin } from '@/lib/admin/guard';
import { LEAD_STATUSES, leadsStore, ratesStore, type LeadStatus, type Rate } from '@/lib/admin/store';
import { store } from '@/lib/reservations/store';

export async function setLeadStatus(id: string, status: LeadStatus) {
  await requireAdmin();
  if (!LEAD_STATUSES.includes(status)) return { ok: false };
  const lead = await leadsStore.get(id);
  if (!lead) return { ok: false };
  await leadsStore.save({ ...lead, status });
  revalidatePath('/admin');
  revalidatePath('/admin/leads');
  return { ok: true };
}

export async function saveRates(next: Rate[]) {
  await requireAdmin();
  if (!Array.isArray(next) || next.length > 100) return { ok: false, message: 'Invalid room list.' };

  const existing = new Set((await ratesStore.list()).map((r) => r.suite));
  const existingNormalized = new Set([...existing].map((suite) => suite.toLocaleLowerCase()));
  const names = new Set<string>();
  const clamp = (n: unknown, lo: number, hi: number) => Math.min(hi, Math.max(lo, Math.round(Number(n) || 0)));
  const clean: Rate[] = [];
  for (const r of next) {
    const suite = typeof r?.suite === 'string' ? r.suite.trim() : '';
    const normalized = suite.toLocaleLowerCase();
    if (!suite || suite.length > 80 || /[\u0000-\u001f]/.test(suite)) {
      return { ok: false, message: 'Room names must be between 1 and 80 characters.' };
    }
    if (names.has(normalized) || (existingNormalized.has(normalized) && !existing.has(suite))) {
      return { ok: false, message: 'Room names must be unique.' };
    }
    names.add(normalized);
    clean.push({
      suite,
      base: clamp(r.base, 0, 1_000_000),
      weekendPct: clamp(r.weekendPct, 0, 300),
      units: clamp(r.units, 0, 500),
      minNights: clamp(r.minNights, 1, 30),
      active: !!r.active,
    });
  }
  await ratesStore.saveAll(clean);
  revalidatePath('/admin/rooms');
  return { ok: true };
}

export async function setReservationStatus(reference: string, status: 'confirmed' | 'cancelled') {
  await requireAdmin();
  const r = await store.get(reference);
  if (!r) return { ok: false };
  await store.save({
    ...r,
    status,
    cancelledAt: status === 'cancelled' ? new Date().toISOString() : r.cancelledAt,
    cancelReason: status === 'cancelled' ? 'Cancelled by hotel' : r.cancelReason,
  });
  // TODO: email the guest about the change
  revalidatePath('/admin');
  revalidatePath('/admin/reservations');
  return { ok: true };
}
