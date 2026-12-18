import 'server-only';

import { cache } from 'react';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { backendFetch, BackendApiError } from '@/lib/backend-api';
import {
  ADMIN_COOKIE,
  isAdminRole,
  isAllowlistedAdminEmail,
  verifyAdminTokenForEdge,
} from './auth';

export interface AdminUser {
  id: string;
  email: string;
  fullName?: string;
  role: string;
}

export class AdminAuthError extends Error {
  constructor(
    message: string,
    public readonly code: 'UNAUTHENTICATED' | 'FORBIDDEN',
  ) {
    super(message);
    this.name = 'AdminAuthError';
  }
}

const SESSION_CACHE_TTL_MS = 30_000;
const sessionCache = new Map<string, { user: AdminUser; expiresAt: number }>();

const getVerifiedAdminSession = cache(async (): Promise<{ user: AdminUser; accessToken: string }> => {
  const token = (await cookies()).get(ADMIN_COOKIE)?.value;
  if (!token) {
    throw new AdminAuthError('Not signed in', 'UNAUTHENTICATED');
  }

  const edgePayload = await verifyAdminTokenForEdge(token);
  if (!edgePayload) {
    sessionCache.delete(token);
    throw new AdminAuthError('Not signed in', 'UNAUTHENTICATED');
  }

  const now = Date.now();
  const cached = sessionCache.get(token);
  if (cached && cached.expiresAt > now) {
    return { user: cached.user, accessToken: token };
  }

  let user: AdminUser;
  try {
    user = await backendFetch<AdminUser>('/guests/me', { token });
  } catch (error) {
    sessionCache.delete(token);
    if (error instanceof BackendApiError && error.statusCode === 401) {
      throw new AdminAuthError('Not signed in', 'UNAUTHENTICATED');
    }
    throw new AdminAuthError('Unable to verify session.', 'UNAUTHENTICATED');
  }

  if (!isAdminRole(user?.role) && !isAllowlistedAdminEmail(user?.email)) {
    sessionCache.delete(token);
    throw new AdminAuthError('This account does not have admin console access.', 'FORBIDDEN');
  }

  sessionCache.set(token, { user, expiresAt: now + SESSION_CACHE_TTL_MS });
  if (sessionCache.size > 200) {
    const firstKey = sessionCache.keys().next().value;
    if (firstKey) sessionCache.delete(firstKey);
  }

  return { user, accessToken: token };
});

/** Every admin server action and admin page calls this first. Never rely on the page being hidden. */
export async function requireAdmin(): Promise<{ user: AdminUser; accessToken: string }> {
  return getVerifiedAdminSession();
}

export async function requireAdminPage(): Promise<{ user: AdminUser; accessToken: string }> {
  try {
    return await requireAdmin();
  } catch (error) {
    if (error instanceof AdminAuthError && error.code === 'FORBIDDEN') {
      redirect('/admin/login?error=unauthorized');
    }
    redirect('/admin/login');
  }
}
