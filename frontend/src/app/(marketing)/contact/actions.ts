'use server';

import { revalidatePath } from 'next/cache';
import { headers } from 'next/headers';
import { leadsStore } from '@/lib/admin/leads-store';
import { allow } from '@/components/reservation/rate-limit';

export async function submitContact(d: { name: string; email: string; phone: string; topic: string; message: string }) {
  const h = await headers();
  const ip = h.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown';
  if (!allow(`contact:${ip}`, 5)) throw new Error('Too many messages. Please try again later.');
  if (!String(d.name ?? '').trim() || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(String(d.email ?? '')) || !String(d.message ?? '').trim()) {
    throw new Error('Please check your details.');
  }
  await leadsStore.add({
    name: d.name.trim().slice(0, 120),
    email: d.email.trim().slice(0, 200),
    phone: String(d.phone ?? '').slice(0, 30),
    interest: String(d.topic ?? '').slice(0, 120),
    message: String(d.message).slice(0, 2000),
    source: 'Contact form',
  });
  revalidatePath('/admin');
  revalidatePath('/admin/leads');
  // TODO: email your front desk when a new lead arrives
}
