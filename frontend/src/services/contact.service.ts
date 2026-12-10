import { apiFetch } from '@/lib/api-client';
import { ApiResponse } from '@/types/api.types';

export const contactService = {
  submitInquiry: (payload: { name: string; email: string; subject: string; message: string }) =>
    apiFetch<ApiResponse<{ id: string }>>('/contact', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
};
