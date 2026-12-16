'use server';

import { revalidatePath } from 'next/cache';
import { requireAdmin } from '@/lib/admin/guard';
import { LEAD_STATUSES, type LeadStatus } from '@/lib/admin/store';
import { leadsStore } from '@/lib/admin/leads-store';
import { ratesStore, type Rate } from '@/lib/admin/rates-store';
import { MODULES, type Level, type Module } from '@/lib/admin/constants';
import { moreStore, type Role, type Staff } from '@/lib/admin/more-store';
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
  const clean: Rate[] = [];
  for (const r of next) {
    const suite = typeof r?.suite === 'string' ? r.suite.trim() : '';
    const normalized = suite.toLocaleLowerCase();
    if (!suite || suite.length > 80 || /[\u0000-\u001f]/.test(suite)) return { ok: false, message: 'Invalid room name.' };
    if (names.has(normalized)) return { ok: false, message: 'Room names must be unique.' };
    if (!existing.has(suite) || !existingNormalized.has(normalized)) {
      return { ok: false, message: 'Only configured room categories can be edited.' };
    }
    if (
      !Number.isSafeInteger(r.singleRate) ||
      r.singleRate < 0 ||
      r.singleRate > 1_000_000 ||
      !Number.isSafeInteger(r.doubleRate) ||
      r.doubleRate < 0 ||
      r.doubleRate > 1_000_000 ||
      !Number.isSafeInteger(r.units) ||
      r.units < 0 ||
      r.units > 500 ||
      typeof r.active !== 'boolean'
    ) {
      return { ok: false, message: 'Rates and room inventory must be valid non-negative whole numbers.' };
    }
    names.add(normalized);
    clean.push({
      suite,
      singleRate: r.singleRate,
      doubleRate: r.doubleRate,
      units: r.units,
      active: r.active,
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

export async function saveAdminRole(input: {
  id?: string;
  name: string;
  description: string;
  perms: Partial<Record<Module, Level>>;
}) {
  await requireAdmin();
  const name = input.name.trim();
  const description = input.description.trim();
  if (!name || name.length > 60 || description.length > 240) return { ok: false, error: 'Enter a role name and a description under 240 characters.' };
  if (!input.perms || Object.values(input.perms).some((level) => !['none', 'view', 'edit'].includes(level))) {
    return { ok: false, error: 'One or more permission levels are invalid.' };
  }

  const roles = await moreStore.roles();
  const existing = input.id ? roles.find((role) => role.id === input.id) : undefined;
  if (input.id && !existing) return { ok: false, error: 'That role no longer exists.' };
  if (existing?.locked) return { ok: false, error: 'System roles cannot be edited.' };
  if (roles.some((role) => role.id !== input.id && role.name.toLocaleLowerCase() === name.toLocaleLowerCase())) {
    return { ok: false, error: 'A role with that name already exists.' };
  }

  const role: Role = {
    id: existing?.id ?? `role-${crypto.randomUUID()}`,
    name,
    description,
    perms: Object.fromEntries(MODULES.map((module) => [module, input.perms[module] ?? 'none'])) as Record<Module, Level>,
  };
  await moreStore.saveRole(role);
  revalidatePath('/admin/modules/roles');
  revalidatePath('/admin/modules');
  return { ok: true, role };
}

export async function deleteAdminRole(id: string) {
  await requireAdmin();
  const [roles, staff] = await Promise.all([moreStore.roles(), moreStore.staff()]);
  const role = roles.find((item) => item.id === id);
  if (!role) return { ok: false, error: 'That role no longer exists.' };
  if (role.locked) return { ok: false, error: 'System roles cannot be deleted.' };
  if (staff.some((member) => member.roleId === id)) return { ok: false, error: 'Reassign staff before deleting this role.' };
  await moreStore.deleteRole(id);
  revalidatePath('/admin/modules/roles');
  revalidatePath('/admin/modules');
  return { ok: true };
}

export async function saveAdminStaff(input: Omit<Staff, 'lastActive' | 'owner'>) {
  await requireAdmin();
  const name = input.name.trim();
  const email = input.email.trim().toLocaleLowerCase();
  if (!name || name.length > 100 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { ok: false, error: 'Enter a name and a valid email address.' };
  }
  if (!['active', 'invited', 'deactivated'].includes(input.status)) return { ok: false, error: 'Choose a valid account status.' };

  const [staff, roles] = await Promise.all([moreStore.staff(), moreStore.roles()]);
  const existing = staff.find((member) => member.id === input.id);
  if (input.id && !existing) return { ok: false, error: 'That user no longer exists.' };
  if (existing?.owner) return { ok: false, error: 'The owner account cannot be edited.' };
  if (!roles.some((role) => role.id === input.roleId)) return { ok: false, error: 'Choose an existing role.' };
  if (staff.some((member) => member.id !== input.id && member.email.toLocaleLowerCase() === email)) {
    return { ok: false, error: 'A user with that email already exists.' };
  }

  const member: Staff = {
    ...existing,
    ...input,
    id: existing?.id ?? `s-${crypto.randomUUID()}`,
    name,
    email,
    phone: input.phone?.trim() || undefined,
    department: input.department?.trim() || undefined,
    shift: input.shift?.trim() || undefined,
    lastActive: existing?.lastActive,
  };
  await moreStore.saveStaff(member);
  revalidatePath('/admin/modules/staff');
  revalidatePath('/admin/modules/roles');
  return { ok: true, member };
}

export async function deleteAdminStaff(id: string) {
  await requireAdmin();
  const staff = await moreStore.staff();
  const member = staff.find((item) => item.id === id);
  if (!member) return { ok: false, error: 'That user no longer exists.' };
  if (member.owner) return { ok: false, error: 'The owner account cannot be deleted.' };
  await moreStore.deleteStaff(id);
  revalidatePath('/admin/modules/staff');
  revalidatePath('/admin/modules/roles');
  return { ok: true };
}

export async function saveAdminReview(input: { id: string; reply: string; featured: boolean; status: 'new' | 'replied' | 'flagged' }) {
  await requireAdmin();
  if (!['new', 'replied', 'flagged'].includes(input.status)) return { ok: false, error: 'Choose a valid review status.' };
  if (typeof input.reply !== 'string' || input.reply.length > 1000) return { ok: false, error: 'Replies must be 1,000 characters or fewer.' };
  const review = (await moreStore.reviews()).find((item) => item.id === input.id);
  if (!review) return { ok: false, error: 'That review no longer exists.' };
  const reply = input.reply.trim();
  await moreStore.saveReview({
    ...review,
    reply: reply || undefined,
    featured: Boolean(input.featured),
    status: input.status,
  });
  revalidatePath('/admin/modules/reviews');
  revalidatePath('/');
  return { ok: true };
}
