import 'server-only';

import { redirect } from 'next/navigation';
import type { User } from '@supabase/supabase-js';
import { backendFetch } from '@/lib/backend-api';
import { createClient } from '@/lib/supabase/server';
import { isAdminMetadataRole, isAllowlistedAdminEmail } from './auth';

export class AdminAuthError extends Error {
  constructor(
    message: string,
    public readonly code: 'UNAUTHENTICATED' | 'FORBIDDEN',
  ) {
    super(message);
    this.name = 'AdminAuthError';
  }
}

async function hasBackendAdminRole(accessToken?: string): Promise<boolean> {
  if (!accessToken) return false;
  try {
    const profile = await backendFetch<{ role?: string }>('/guests/me', { token: accessToken });
    const role = profile?.role?.trim().toLowerCase();
    return role === 'admin' || role === 'staff';
  } catch {
    return false;
  }
}

export async function isAuthorizedAdmin(user: User | null, accessToken?: string): Promise<boolean> {
  if (!user) return false;
  if (isAdminMetadataRole(user.app_metadata) || isAllowlistedAdminEmail(user.email)) {
    return true;
  }
  return hasBackendAdminRole(accessToken);
}

/** Every admin server action and admin page calls this first. Never rely on the page being hidden. */
export async function requireAdmin(): Promise<{ user: User; accessToken: string }> {
  const supabase = await createClient();
  const [
    {
      data: { user },
      error: userError,
    },
    {
      data: { session },
    },
  ] = await Promise.all([supabase.auth.getUser(), supabase.auth.getSession()]);

  if (userError || !user || !session?.access_token) {
    throw new AdminAuthError('Not signed in', 'UNAUTHENTICATED');
  }

  if (!(await isAuthorizedAdmin(user, session.access_token))) {
    throw new AdminAuthError('This account does not have admin console access.', 'FORBIDDEN');
  }

  return { user, accessToken: session.access_token };
}

export async function requireAdminPage(): Promise<{ user: User; accessToken: string }> {
  try {
    return await requireAdmin();
  } catch (error) {
    if (error instanceof AdminAuthError && error.code === 'FORBIDDEN') {
      redirect('/admin/login?error=unauthorized');
    }
    redirect('/admin/login');
  }
}
