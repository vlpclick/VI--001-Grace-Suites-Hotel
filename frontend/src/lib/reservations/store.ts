import 'server-only';

import { requireAdmin } from '@/lib/admin/guard';
import { backendFetch } from '@/lib/backend-api';
import type { Reservation } from '@/components/reservation/types';

export const store = {
  async list(accessToken?: string): Promise<Reservation[]> {
    const token = accessToken ?? (await requireAdmin()).accessToken;
    return backendFetch<Reservation[]>('/admin/reservations', { token });
  },

  async setStatus(
    reference: string,
    status: 'confirmed' | 'cancelled',
    accessToken?: string,
  ): Promise<Reservation> {
    const token = accessToken ?? (await requireAdmin()).accessToken;
    return backendFetch<Reservation>(`/admin/reservations/${encodeURIComponent(reference)}`, {
      method: 'PATCH',
      token,
      body: JSON.stringify({ status }),
    });
  },
};
