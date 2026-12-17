import 'server-only';

import { requireAdmin } from '@/lib/admin/guard';
import { backendFetch } from '@/lib/backend-api';

export type Rate = {
  suite: string;
  singleRate: number;
  doubleRate: number;
  units: number;
  active: boolean;
};

export const ratesStore = {
  async list(accessToken?: string): Promise<Rate[]> {
    const token = accessToken ?? (await requireAdmin()).accessToken;
    return backendFetch<Rate[]>('/admin/rooms', { token });
  },

  async saveAll(next: Rate[], accessToken?: string): Promise<Rate[]> {
    const token = accessToken ?? (await requireAdmin()).accessToken;
    return backendFetch<Rate[]>('/admin/rooms', {
      method: 'PUT',
      token,
      body: JSON.stringify({ rates: next }),
    });
  },
};
