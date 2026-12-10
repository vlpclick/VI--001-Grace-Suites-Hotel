import { apiFetch } from '@/lib/api-client';
import { ApiResponse } from '@/types/api.types';
import { Room } from '@/types/room.types';

export const roomService = {
  getAll: () => apiFetch<ApiResponse<Room[]>>('/rooms'),
  getBySlug: (slug: string) => apiFetch<ApiResponse<Room>>(`/rooms/${slug}`),
};
