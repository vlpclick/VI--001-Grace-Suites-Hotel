import { configureStore } from '@reduxjs/toolkit';
import { baseApi } from './api';
import authReducer from './slices/authSlice';
import bookingReducer from './slices/bookingSlice';
import roomsReducer from './slices/roomsSlice';

export function makeStore() {
  return configureStore({
    reducer: {
      [baseApi.reducerPath]: baseApi.reducer,
      rooms: roomsReducer,
      booking: bookingReducer,
      auth: authReducer,
    },
    middleware: (getDefaultMiddleware) => getDefaultMiddleware().concat(baseApi.middleware),
  });
}

export type AppStore = ReturnType<typeof makeStore>;
export type RootState = ReturnType<AppStore['getState']>;
export type AppDispatch = AppStore['dispatch'];
