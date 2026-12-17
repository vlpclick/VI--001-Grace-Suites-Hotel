'use server';

import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { allow } from '@/components/reservation/rate-limit';
import { isAuthorizedAdmin } from '@/lib/admin/guard';
import { createClient } from '@/lib/supabase/server';

export async function signIn(_prev: { error?: string } | undefined, fd: FormData) {
  const hd = await headers();
  const ip = hd.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown';
  if (!allow(`admin-login:${ip}`, 6)) return { error: 'Too many attempts. Please wait a few minutes.' };

  const email = String(fd.get('email') ?? '').trim().toLowerCase();
  const password = String(fd.get('password') ?? '');
  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error || !data.user) return { error: 'That email or password is not correct.' };

  if (!(await isAuthorizedAdmin(data.user, data.session?.access_token))) {
    await supabase.auth.signOut();
    return { error: 'This account does not have admin console access.' };
  }

  redirect('/admin');
}

export async function signOut() {
  const supabase = await createClient();
  const { error } = await supabase.auth.signOut();
  if (error) throw error;
  redirect('/admin/login');
}
