'use client';

import { useAppDispatch, useAppSelector } from '@/store/hooks';
import {
  resetBookingDraft,
  selectBookingState,
  setGuestsCount,
  setPaymentMethod,
  setSelectedRoomId,
  setSelectedSuite,
  setStayDates,
} from '@/store/slices/bookingSlice';
import type { PaymentMethod } from '@/lib/payment-methods';

export function useBooking() {
  const dispatch = useAppDispatch();
  const booking = useAppSelector(selectBookingState);

  return {
    selectedRoomId: booking.selectedRoomId,
    setSelectedRoomId: (roomId: string) => dispatch(setSelectedRoomId(roomId)),
    selectedSuite: booking.selectedSuite,
    setSelectedSuite: (suite: string) => dispatch(setSelectedSuite(suite)),
    checkIn: booking.checkIn,
    checkOut: booking.checkOut,
    setStayDates: (checkIn: string, checkOut: string) =>
      dispatch(setStayDates({ checkIn, checkOut })),
    guestsCount: booking.guestsCount,
    setGuestsCount: (guests: number) => dispatch(setGuestsCount(guests)),
    paymentMethod: booking.paymentMethod,
    setPaymentMethod: (method: PaymentMethod) => dispatch(setPaymentMethod(method)),
    status: booking.status,
    lastReference: booking.lastReference,
    resetBooking: () => dispatch(resetBookingDraft()),
  };
}
