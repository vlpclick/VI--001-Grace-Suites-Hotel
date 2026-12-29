'use server';

import { revalidatePath, revalidateTag } from 'next/cache';
import { requireAdmin } from '@/lib/admin/guard';
import { LEAD_STATUSES, type LeadStatus } from '@/lib/admin/store';
import { leadsStore } from '@/lib/admin/leads-store';
import { ratesStore, type Rate } from '@/lib/admin/rates-store';
import { MODULES, type Level, type Module } from '@/lib/admin/constants';
import { moreStore, type Role, type Staff } from '@/lib/admin/more-store';
import { BackendApiError } from '@/lib/backend-api';
import { store } from '@/lib/reservations/store';

export async function setLeadStatus(id: string, status: LeadStatus) {
  const { accessToken } = await requireAdmin();
  if (!LEAD_STATUSES.includes(status)) return { ok: false };
  try {
    await leadsStore.updateStatus(id, status, accessToken);
    revalidatePath('/admin');
    revalidatePath('/admin/leads');
    return { ok: true };
  } catch {
    return { ok: false };
  }
}

export async function saveRates(next: Rate[]) {
  const { accessToken } = await requireAdmin();
  if (!Array.isArray(next) || next.length > 100) {
    return { ok: false, message: 'Invalid room list.' };
  }

  try {
    const rates = await ratesStore.saveAll(next, accessToken);
    revalidateTag('suite-catalog');
    revalidatePath('/admin/rooms');
    revalidatePath('/suites');
    revalidatePath('/booking');
    revalidatePath('/rooms/[slug]', 'page');
    revalidatePath('/');
    return { ok: true, rates };
  } catch (error) {
    return {
      ok: false,
      message: error instanceof BackendApiError ? error.message : 'Could not save. Please try again.',
    };
  }
}

export async function syncRoomsCatalog() {
  const { accessToken } = await requireAdmin();
  try {
    const rates = await ratesStore.syncCatalog(accessToken);
    revalidateTag('suite-catalog');
    revalidatePath('/admin/rooms');
    revalidatePath('/suites');
    revalidatePath('/booking');
    revalidatePath('/rooms/[slug]', 'page');
    revalidatePath('/');
    return { ok: true as const, rates };
  } catch (error) {
    return {
      ok: false as const,
      message: error instanceof BackendApiError ? error.message : 'Could not sync room catalog.',
    };
  }
}

export async function setReservationStatus(reference: string, status: 'confirmed' | 'cancelled') {
  const { accessToken } = await requireAdmin();
  try {
    await store.setStatus(reference, status, accessToken);
    revalidatePath('/admin');
    revalidatePath('/admin/reservations');
    return { ok: true };
  } catch (error) {
    return {
      ok: false,
      message: error instanceof BackendApiError ? error.message : 'Could not update that reservation.',
    };
  }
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
  if (!name || name.length > 60 || description.length > 240) {
    return { ok: false as const, error: 'Enter a role name and a description under 240 characters.' };
  }
  if (!input.perms || Object.values(input.perms).some((level) => !['none', 'view', 'edit'].includes(level))) {
    return { ok: false as const, error: 'One or more permission levels are invalid.' };
  }

  const roles = await moreStore.roles();
  const existing = input.id ? roles.find((role) => role.id === input.id) : undefined;
  if (input.id && !existing) return { ok: false as const, error: 'That role no longer exists.' };
  if (existing?.locked) return { ok: false as const, error: 'System roles cannot be edited.' };
  if (roles.some((role) => role.id !== input.id && role.name.toLocaleLowerCase() === name.toLocaleLowerCase())) {
    return { ok: false as const, error: 'A role with that name already exists.' };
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
  return { ok: true as const, role };
}

export async function deleteAdminRole(id: string) {
  await requireAdmin();
  const [roles, staff] = await Promise.all([moreStore.roles(), moreStore.staff()]);
  const role = roles.find((item) => item.id === id);
  if (!role) return { ok: false as const, error: 'That role no longer exists.' };
  if (role.locked) return { ok: false as const, error: 'System roles cannot be deleted.' };
  if (staff.some((member) => member.roleId === id)) {
    return { ok: false as const, error: 'Reassign staff before deleting this role.' };
  }
  await moreStore.deleteRole(id);
  revalidatePath('/admin/modules/roles');
  revalidatePath('/admin/modules');
  return { ok: true as const };
}

export async function saveAdminStaff(input: Omit<Staff, 'id' | 'lastActive' | 'owner'> & { id?: string }) {
  await requireAdmin();
  const name = input.name.trim();
  const email = input.email.trim().toLocaleLowerCase();
  if (!name || name.length > 100 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { ok: false as const, error: 'Enter a name and a valid email address.' };
  }
  if (!['active', 'invited', 'deactivated'].includes(input.status)) {
    return { ok: false as const, error: 'Choose a valid account status.' };
  }

  const [staff, roles] = await Promise.all([moreStore.staff(), moreStore.roles()]);
  const existing = input.id ? staff.find((member) => member.id === input.id) : undefined;
  if (input.id && !existing) return { ok: false as const, error: 'That user no longer exists.' };
  if (existing?.owner) return { ok: false as const, error: 'The owner account cannot be edited.' };
  if (!roles.some((role) => role.id === input.roleId)) return { ok: false as const, error: 'Choose an existing role.' };
  if (staff.some((member) => member.id !== input.id && member.email.toLocaleLowerCase() === email)) {
    return { ok: false as const, error: 'A user with that email already exists.' };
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
  return { ok: true as const, member };
}

export async function deleteAdminStaff(id: string) {
  await requireAdmin();
  const staff = await moreStore.staff();
  const member = staff.find((item) => item.id === id);
  if (!member) return { ok: false as const, error: 'That user no longer exists.' };
  if (member.owner) return { ok: false as const, error: 'The owner account cannot be deleted.' };
  await moreStore.deleteStaff(id);
  revalidatePath('/admin/modules/staff');
  revalidatePath('/admin/modules/roles');
  return { ok: true as const };
}

export async function saveAdminReview(input: {
  id: string;
  reply: string;
  featured: boolean;
  status: 'new' | 'replied' | 'flagged';
}) {
  await requireAdmin();
  if (!['new', 'replied', 'flagged'].includes(input.status)) {
    return { ok: false as const, error: 'Choose a valid review status.' };
  }
  if (typeof input.reply !== 'string' || input.reply.length > 1000) {
    return { ok: false as const, error: 'Replies must be 1,000 characters or fewer.' };
  }
  const review = (await moreStore.reviews()).find((item) => item.id === input.id);
  if (!review) return { ok: false as const, error: 'That review no longer exists.' };
  const reply = input.reply.trim();
  await moreStore.saveReview({
    ...review,
    reply: reply || undefined,
    featured: Boolean(input.featured),
    status: input.status,
  });
  revalidatePath('/admin/modules/reviews');
  revalidatePath('/');
  return { ok: true as const };
}
