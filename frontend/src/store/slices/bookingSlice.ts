import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { PaymentMethod } from '@/lib/payment-methods';
import { baseApi } from '../api';

export interface SubmittedBookingSummary {
  guestName: string;
  guestEmail: string;
  guestPhone: string;
  checkIn: string;
  checkOut: string;
  guests: string;
  suite: string;
  specialRequests: string;
  paymentMethod: PaymentMethod;
}

export interface BookingState {
  selectedRoomId: string;
  selectedSuite: string;
  checkIn: string;
  checkOut: string;
  guestsCount: number;
  paymentMethod: PaymentMethod;
  lastReference: string;
  submittedRequest: SubmittedBookingSummary | null;
  status: 'idle' | 'sending' | 'sent' | 'error';
  error: string | null;
}

const initialState: BookingState = {
  selectedRoomId: '',
  selectedSuite: '',
  checkIn: '',
  checkOut: '',
  guestsCount: 2,
  paymentMethod: 'PAY_AT_HOTEL',
  lastReference: '',
  submittedRequest: null,
  status: 'idle',
  error: null,
};

const bookingSlice = createSlice({
  name: 'booking',
  initialState,
  reducers: {
    setSelectedRoomId(state, action: PayloadAction<string>) {
      state.selectedRoomId = action.payload;
    },
    setSelectedSuite(state, action: PayloadAction<string>) {
      state.selectedSuite = action.payload;
    },
    setStayDates(state, action: PayloadAction<{ checkIn: string; checkOut: string }>) {
      state.checkIn = action.payload.checkIn;
      state.checkOut = action.payload.checkOut;
    },
    setGuestsCount(state, action: PayloadAction<number>) {
      state.guestsCount = action.payload;
    },
    setPaymentMethod(state, action: PayloadAction<PaymentMethod>) {
      state.paymentMethod = action.payload;
    },
    setBookingSubmitting(state) {
      state.status = 'sending';
      state.error = null;
    },
    setBookingSuccess(
      state,
      action: PayloadAction<{ reference?: string; request: SubmittedBookingSummary }>,
    ) {
      state.status = 'sent';
      state.lastReference = action.payload.reference ?? '';
      state.submittedRequest = action.payload.request;
      state.error = null;
    },
    setBookingError(state, action: PayloadAction<string>) {
      state.status = 'error';
      state.error = action.payload;
    },
    resetBookingDraft(state) {
      state.checkIn = '';
      state.checkOut = '';
      state.lastReference = '';
      state.submittedRequest = null;
      state.status = 'idle';
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addMatcher(baseApi.endpoints.createBooking.matchPending, (state) => {
        state.status = 'sending';
        state.error = null;
      })
      .addMatcher(baseApi.endpoints.createBooking.matchFulfilled, (state, action) => {
        state.status = 'sent';
        state.lastReference = action.payload.bookingReference;
        state.error = null;
      })
      .addMatcher(baseApi.endpoints.createBooking.matchRejected, (state, action) => {
        state.status = 'error';
        state.error = action.error.message ?? 'Unable to create booking.';
      });
  },
});

export const {
  setSelectedRoomId,
  setSelectedSuite,
  setStayDates,
  setGuestsCount,
  setPaymentMethod,
  setBookingSubmitting,
  setBookingSuccess,
  setBookingError,
  resetBookingDraft,
} = bookingSlice.actions;

export const selectBookingState = (state: { booking: BookingState }) => state.booking;

export default bookingSlice.reducer;
