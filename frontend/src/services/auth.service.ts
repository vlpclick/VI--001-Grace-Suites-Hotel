import { apiFetch } from '@/lib/api-client';
import { ApiResponse } from '@/types/api.types';
import { User } from '@/types/user.types';

export const authService = {
  login: (payload: { email: string; password: string }) =>
    apiFetch<ApiResponse<{ token: string; email: string; user: User }>>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  register: (payload: { fullName: string; email: string; password: string; phone?: string }) =>
    apiFetch<ApiResponse<User>>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  me: (token: string) =>
    apiFetch<ApiResponse<User>>('/guests/me', {
      headers: { Authorization: `Bearer ${token}` },
    }),
};
