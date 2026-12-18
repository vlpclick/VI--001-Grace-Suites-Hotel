import 'server-only';

import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { backendFetch, BackendApiError } from '@/lib/backend-api';
import { ADMIN_COOKIE, isAdminRole, isAllowlistedAdminEmail } from './auth';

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

/** Every admin server action and admin page calls this first. Never rely on the page being hidden. */
export async function requireAdmin(): Promise<{ user: AdminUser; accessToken: string }> {
  const token = (await cookies()).get(ADMIN_COOKIE)?.value;
  if (!token) {
    throw new AdminAuthError('Not signed in', 'UNAUTHENTICATED');
  }

  let user: AdminUser;
  try {
    user = await backendFetch<AdminUser>('/guests/me', { token });
  } catch (error) {
    if (error instanceof BackendApiError && error.statusCode === 401) {
      throw new AdminAuthError('Not signed in', 'UNAUTHENTICATED');
    }
    throw new AdminAuthError('Unable to verify session.', 'UNAUTHENTICATED');
  }

  if (!isAdminRole(user?.role) && !isAllowlistedAdminEmail(user?.email)) {
    throw new AdminAuthError('This account does not have admin console access.', 'FORBIDDEN');
  }

  return { user, accessToken: token };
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
