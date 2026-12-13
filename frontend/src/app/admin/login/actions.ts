'use server';

import { cookies, headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { createHash, timingSafeEqual } from 'node:crypto';
import { COOKIE, makeToken } from '@/lib/admin-auth';
import { allow } from '@/components/reservation/rate-limit';

const h = (s: string) => createHash('sha256').update(s).digest();
const same = (a: string, b: string) => timingSafeEqual(h(a), h(b));

export async function signIn(_prev: { error?: string } | undefined, fd: FormData) {
  const hd = await headers();
  const ip = hd.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown';
  if (!allow(`admin-login:${ip}`, 6)) return { error: 'Too many attempts. Please wait a few minutes.' };

  const email = String(fd.get('email') ?? '').trim().toLowerCase();
  const password = String(fd.get('password') ?? '');
  const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD;
  const ok =
    !!process.env.AUTH_SECRET &&
    !!adminEmail &&
    !!adminPassword &&
    same(email, adminEmail) &&
    same(password, adminPassword);
  if (!ok) return { error: 'That email or password is not correct.' };

  const age = fd.get('remember') === 'on' ? 60 * 60 * 24 * 14 : 60 * 60 * 8;
  (await cookies()).set(COOKIE, await makeToken(age), {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: age,
  });
  redirect('/admin');
}

export async function signOut() {
  (await cookies()).delete(COOKIE);
  redirect('/admin/login');
}
