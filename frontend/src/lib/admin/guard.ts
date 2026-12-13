import { cookies } from 'next/headers';
import { COOKIE, verifyToken } from '@/lib/admin-auth';

/** Every admin server action calls this first. Never rely on the page being hidden. */
export async function requireAdmin() {
  if (!(await verifyToken((await cookies()).get(COOKIE)?.value))) throw new Error('Not signed in');
}
