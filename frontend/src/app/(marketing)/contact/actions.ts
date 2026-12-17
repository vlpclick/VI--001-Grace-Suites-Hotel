'use server';

import { revalidatePath } from 'next/cache';
import { backendFetch } from '@/lib/backend-api';

export async function submitContact(d: {
  name: string;
  email: string;
  phone: string;
  topic: string;
  message: string;
}) {
  if (
    !String(d.name ?? '').trim() ||
    !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(String(d.email ?? '')) ||
    !String(d.message ?? '').trim()
  ) {
    throw new Error('Please check your details.');
  }

  await backendFetch('/contact', {
    method: 'POST',
    body: JSON.stringify({
      name: d.name.trim().slice(0, 120),
      email: d.email.trim().slice(0, 200),
      phone: String(d.phone ?? '').slice(0, 30),
      topic: String(d.topic ?? '').slice(0, 120),
      message: String(d.message).slice(0, 2000),
    }),
  });

  revalidatePath('/admin');
  revalidatePath('/admin/leads');
}
