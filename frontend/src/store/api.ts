import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import type { PublicReservation } from '@/components/reservation/types';
import { SITE_CONFIG } from '@/lib/constants';
import type { ApiResponse } from '@/types/api.types';
import type { Booking, CreateBookingPayload } from '@/types/booking.types';
import type { Room } from '@/types/room.types';
import type { User } from '@/types/user.types';

function unwrapData<T>(response: ApiResponse<T> | T): T {
  if (response && typeof response === 'object' && 'data' in response) {
    return (response as ApiResponse<T>).data;
  }
  return response as T;
}

export const baseApi = createApi({
  reducerPath: 'api',
  baseQuery: fetchBaseQuery({
    baseUrl: SITE_CONFIG.apiBaseUrl,
    credentials: 'include',
    prepareHeaders: (headers) => {
      headers.set('Accept', 'application/json');
      return headers;
    },
  }),
  tagTypes: ['Room', 'Booking', 'Reservation', 'Auth'],
  endpoints: (builder) => ({
    getRooms: builder.query<Room[], void>({
      query: () => '/rooms',
      transformResponse: unwrapData<Room[]>,
      providesTags: (result) =>
        result
          ? [
              ...result.map((room) => ({ type: 'Room' as const, id: room.slug })),
              { type: 'Room', id: 'LIST' },
            ]
          : [{ type: 'Room', id: 'LIST' }],
    }),
    getRoomBySlug: builder.query<Room, string>({
      query: (slug) => `/rooms/${encodeURIComponent(slug)}`,
      transformResponse: unwrapData<Room>,
      providesTags: (_result, _error, slug) => [{ type: 'Room', id: slug }],
    }),
    createBooking: builder.mutation<Booking, CreateBookingPayload>({
      query: (payload) => ({
        url: '/bookings',
        method: 'POST',
        body: payload,
      }),
      transformResponse: unwrapData<Booking>,
      invalidatesTags: ['Booking', { type: 'Room', id: 'LIST' }],
    }),
    lookupReservation: builder.mutation<PublicReservation, { reference: string; email: string }>({
      query: (payload) => ({
        url: '/reservations/lookup',
        method: 'POST',
        body: payload,
      }),
      transformResponse: unwrapData<PublicReservation>,
    }),
    cancelReservation: builder.mutation<
      PublicReservation,
      { reference: string; email: string; reason?: string }
    >({
      query: (payload) => ({
        url: '/reservations/cancel',
        method: 'POST',
        body: payload,
      }),
      transformResponse: unwrapData<PublicReservation>,
      invalidatesTags: ['Reservation', 'Booking', { type: 'Room', id: 'LIST' }],
    }),
    submitContact: builder.mutation<
      { id: string },
      { name: string; email: string; phone?: string; subject: string; message: string }
    >({
      query: (payload) => ({
        url: '/contact',
        method: 'POST',
        body: payload,
      }),
      transformResponse: unwrapData<{ id: string }>,
    }),
    login: builder.mutation<{ token: string; email: string; user: User }, { email: string; password: string }>({
      query: (payload) => ({
        url: '/auth/login',
        method: 'POST',
        body: payload,
      }),
      transformResponse: unwrapData<{ token: string; email: string; user: User }>,
      invalidatesTags: ['Auth'],
    }),
    register: builder.mutation<
      User,
      { fullName: string; email: string; password: string; phone?: string }
    >({
      query: (payload) => ({
        url: '/auth/register',
        method: 'POST',
        body: payload,
      }),
      transformResponse: unwrapData<User>,
    }),
    getMe: builder.query<User, void>({
      query: () => '/guests/me',
      transformResponse: unwrapData<User>,
      providesTags: ['Auth'],
    }),
  }),
});

export const {
  useGetRoomsQuery,
  useGetRoomBySlugQuery,
  useCreateBookingMutation,
  useLookupReservationMutation,
  useCancelReservationMutation,
  useSubmitContactMutation,
  useLoginMutation,
  useRegisterMutation,
  useGetMeQuery,
} = baseApi;
