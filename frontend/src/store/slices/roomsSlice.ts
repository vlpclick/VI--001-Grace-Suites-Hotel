import { createEntityAdapter, createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { Suite } from '@/components/suites/suites-data';
import type { Room, RoomType } from '@/types/room.types';
import { baseApi } from '../api';

function toRoomType(slug: string): RoomType {
  if (slug === 'executive-premium') return 'executive_premium';
  if (slug === 'executive-premium-suite') return 'executive_premium_suite';
  if (slug === 'mvr-executive-premium-suite') return 'mvr_executive_premium_suite';
  return 'executive_premium';
}

export function mapSuiteToRoom(suite: Suite): Room {
  return {
    id: suite.slug,
    slug: suite.slug,
    name: suite.name,
    type: toRoomType(suite.slug),
    description: suite.description,
    pricePerNight: suite.singleRate,
    singleRate: suite.singleRate,
    doubleRate: suite.doubleRate,
    maxGuests: 2,
    sizeSqFt: Number.parseInt(suite.size, 10) || 0,
    amenities: suite.features,
    images: suite.images.length > 0 ? suite.images : [suite.image],
    isAvailable: suite.active,
  };
}

export const roomsAdapter = createEntityAdapter<Room, string>({
  selectId: (room) => room.slug,
  sortComparer: (a, b) => (a.singleRate ?? a.pricePerNight) - (b.singleRate ?? b.pricePerNight),
});

interface RoomsState extends ReturnType<typeof roomsAdapter.getInitialState> {
  selectedSlug: string | null;
  lastSyncedAt: string | null;
}

const initialState: RoomsState = roomsAdapter.getInitialState({
  selectedSlug: null,
  lastSyncedAt: null,
});

const roomsSlice = createSlice({
  name: 'rooms',
  initialState,
  reducers: {
    hydrateSuites(state, action: PayloadAction<Suite[]>) {
      roomsAdapter.setAll(state, action.payload.map(mapSuiteToRoom));
      state.lastSyncedAt = new Date().toISOString();
    },
    upsertRooms(state, action: PayloadAction<Room[]>) {
      roomsAdapter.upsertMany(state, action.payload);
      state.lastSyncedAt = new Date().toISOString();
    },
    selectRoomBySlugAction(state, action: PayloadAction<string | null>) {
      state.selectedSlug = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addMatcher(baseApi.endpoints.getRooms.matchFulfilled, (state, action) => {
        roomsAdapter.setAll(state, action.payload);
        state.lastSyncedAt = new Date().toISOString();
      })
      .addMatcher(baseApi.endpoints.getRoomBySlug.matchFulfilled, (state, action) => {
        roomsAdapter.upsertOne(state, action.payload);
        state.lastSyncedAt = new Date().toISOString();
      });
  },
});

export const { hydrateSuites, upsertRooms, selectRoomBySlugAction } = roomsSlice.actions;

export const roomsSelectors = roomsAdapter.getSelectors(
  (state: { rooms: RoomsState }) => state.rooms,
);

export const selectSelectedRoomSlug = (state: { rooms: RoomsState }) => state.rooms.selectedSlug;
export const selectSelectedRoom = (state: { rooms: RoomsState }) =>
  state.rooms.selectedSlug ? state.rooms.entities[state.rooms.selectedSlug] ?? null : null;

export default roomsSlice.reducer;
