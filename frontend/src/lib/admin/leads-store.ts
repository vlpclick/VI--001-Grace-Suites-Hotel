import 'server-only';

import { requireAdmin } from '@/lib/admin/guard';
import { backendFetch } from '@/lib/backend-api';
import type { Lead, LeadStatus } from '@/lib/admin/store';

export const leadsStore = {
  async list(accessToken?: string): Promise<Lead[]> {
    const token = accessToken ?? (await requireAdmin()).accessToken;
    return backendFetch<Lead[]>('/admin/leads', { token });
  },

  async updateStatus(id: string, status: LeadStatus, accessToken?: string): Promise<Lead> {
    const token = accessToken ?? (await requireAdmin()).accessToken;
    return backendFetch<Lead>(`/admin/leads/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      token,
      body: JSON.stringify({ status }),
    });
  },
};
