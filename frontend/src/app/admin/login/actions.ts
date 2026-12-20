'use server';

import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { allow } from '@/components/reservation/rate-limit';
import {
  ADMIN_COOKIE,
  ADMIN_REFRESH_COOKIE,
  isAdminRole,
  isAllowlistedAdminEmail,
} from '@/lib/admin/auth';
import { BackendApiError, backendFetch } from '@/lib/backend-api';
import { headers } from 'next/headers';

export async function signIn(_prev: { error?: string } | undefined, fd: FormData) {
  const hd = await headers();
  const ip = hd.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown';
  if (!allow(`admin-login:${ip}`, 6)) {
    return { error: 'Too many attempts. Please wait a few minutes.' };
  }

  const email = String(fd.get('email') ?? '').trim().toLowerCase();
  const password = String(fd.get('password') ?? '');
  const remember = fd.get('remember') === 'on';

  if (!email || !password) {
    return { error: 'Enter your email and password.' };
  }

  let session: {
    token: string;
    refreshToken: string;
    email: string;
    user: { id: string; email: string; role: string };
  };
  try {
    session = await backendFetch('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password, remember }),
    });
  } catch (error) {
    if (error instanceof BackendApiError && error.statusCode === 401) {
      return { error: 'That email or password is not correct.' };
    }
    return {
      error: error instanceof BackendApiError ? error.message : 'Unable to reach authentication service.',
    };
  }

  if (!isAdminRole(session.user?.role) && !isAllowlistedAdminEmail(session.user?.email)) {
    return { error: 'This account does not have admin console access.' };
  }

  const maxAge = remember ? 60 * 60 * 24 * 14 : 60 * 60 * 8;
  (await cookies()).set(ADMIN_COOKIE, session.token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge,
  });
  (await cookies()).set(ADMIN_REFRESH_COOKIE, session.refreshToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: remember ? 60 * 60 * 24 * 30 : 60 * 60 * 8,
  });

  redirect('/admin');
}

export async function signOut() {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_COOKIE)?.value;
  try {
    if (token) {
      await backendFetch('/auth/logout', {
        method: 'POST',
        token,
        body: JSON.stringify({}),
      });
    }
  } catch (error) {
    console.error('Unable to revoke the admin session.', error);
  } finally {
    cookieStore.delete(ADMIN_COOKIE);
    cookieStore.delete(ADMIN_REFRESH_COOKIE);
  }
  redirect('/admin/login');
}
