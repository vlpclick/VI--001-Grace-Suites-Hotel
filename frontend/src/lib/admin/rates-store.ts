import 'server-only';

import { requireAdmin } from '@/lib/admin/guard';
import { backendFetch } from '@/lib/backend-api';
import roomCatalog from '@/data/room-catalog.json';

export type Rate = {
  id?: string;
  slug?: string;
  suite: string;
  singleRate: number;
  doubleRate: number;
  units: number;
  active: boolean;
  description?: string;
  image?: string;
  images?: string[];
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

  async syncCatalog(accessToken?: string): Promise<Rate[]> {
    const token = accessToken ?? (await requireAdmin()).accessToken;
    return backendFetch<Rate[]>('/admin/rooms/sync', {
      method: 'POST',
      token,
      body: JSON.stringify({ rooms: roomCatalog }),
    });
  },
};
