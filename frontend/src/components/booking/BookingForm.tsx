'use client';

import { useEffect, useMemo, useState, type FormEvent } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { SpotlightCard } from '@/components/effects/SpotlightCard';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import {
  resetBookingDraft,
  selectBookingState,
  setBookingError,
  setBookingSubmitting,
  setBookingSuccess,
  setGuestsCount,
  setPaymentMethod,
  setSelectedRoomId,
  setSelectedSuite,
  setStayDates,
} from '@/store/slices/bookingSlice';
import { hydrateSuites, roomsSelectors } from '@/store/slices/roomsSlice';
import { DateRangePicker } from './DateRangePicker';
import {
  ACCEPTED_PAYMENT_METHODS,
  CHECK_IN_TIME,
  CHECK_OUT_TIME,
  ROOM_IMAGE,
  type BookingPaymentMethod,
} from './booking-data';
import { hotelToday } from '@/components/reservation/policy';
import type { Suite } from '@/components/suites/suites-data';

export type BookingRequest = {
  guestName: string;
  guestEmail: string;
  guestPhone: string;
  checkIn: string;
  checkOut: string;
  guests: string;
  suite: string;
  specialRequests: string;
  paymentMethod: BookingPaymentMethod;
};

/* Shared field styling: underline only, gold on focus */
const field =
  'h-11 w-full rounded-none border-0 border-b border-border bg-transparent px-0 text-[15px] text-foreground shadow-none ' +
  'placeholder:text-muted-foreground/60 transition-colors duration-200 ' +
  'focus-visible:border-primary focus-visible:ring-0 focus-visible:outline-none dark:bg-transparent';

const labelCls = 'text-[13px] font-normal text-muted-foreground';

const serif = 'font-[family-name:var(--font-display,Georgia,"Times_New_Roman",serif)]';

function nightsBetween(a: string, b: string) {
  if (!a || !b) return 0;
  const ms = new Date(b).getTime() - new Date(a).getTime();
  return Math.max(0, Math.round(ms / 86_400_000));
}

export function BookingForm({
  suites,
  onSubmit,
}: {
  suites: Suite[];
  /** Send the request to your API / server action. Throw to show an error. */
  onSubmit?: (
    data: BookingRequest,
  ) => Promise<{ reference?: string } | void> | { reference?: string } | void;
}) {
  const dispatch = useAppDispatch();
  const booking = useAppSelector(selectBookingState);
  const mappedRooms = useAppSelector(roomsSelectors.selectAll);

  const presetSuite = useSearchParams().get('suite') ?? '';
  const minDate = useMemo(hotelToday, []);

  useEffect(() => {
    dispatch(hydrateSuites(suites));
  }, [dispatch, suites]);

  useEffect(() => {
    if (presetSuite && suites.some((suite) => suite.name === presetSuite)) {
      const matched = suites.find((suite) => suite.name === presetSuite);
      dispatch(setSelectedSuite(presetSuite));
      if (matched) dispatch(setSelectedRoomId(matched.slug));
    }
  }, [dispatch, presetSuite, suites]);

  const { checkIn, checkOut, status, submittedRequest: submitted, lastReference: reference } = booking;

  const nights = nightsBetween(checkIn, checkOut);

  const [datesError, setDatesError] = useState('');

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!checkIn || !checkOut) {
      setDatesError('Please choose your check-in and check-out dates.');
      return;
    }
    setDatesError('');
    const fd = new FormData(e.currentTarget);
    const data = Object.fromEntries(fd.entries()) as unknown as BookingRequest;

    dispatch(setBookingSubmitting());
    try {
      const result = await onSubmit?.(data);
      const nextRef = result && 'reference' in result && result.reference ? result.reference : '';
      dispatch(setBookingSuccess({ reference: nextRef, request: data }));
    } catch (err) {
      dispatch(
        setBookingError(
          err instanceof Error ? err.message : 'We could not send your request.',
        ),
      );
    }
  }

  return (
    <section
      aria-labelledby="booking-title"
      className="mx-auto grid w-full max-w-5xl overflow-hidden border border-primary/45 bg-[#120e0b] text-foreground md:grid-cols-[5fr_7fr]"
    >
      {/* ---------- Left: the room, and what to expect ---------- */}
      <aside
        className="relative flex min-h-[260px] flex-col justify-end p-8 md:min-h-full md:p-10"
        style={{
          backgroundImage: `linear-gradient(0deg, rgb(8 8 8 / 88%), rgb(8 8 8 / 25%) 65%), url("${ROOM_IMAGE}")`,
          backgroundSize: 'cover',
          backgroundPosition: '40% center',
        }}
      >
        <p className={cn(serif, 'text-3xl leading-tight text-[#fffdf8] md:text-4xl')}>
          Kanpur, Uttar Pradesh
        </p>
        <dl className="mt-6 grid grid-cols-2 gap-6 border-t border-primary/45 pt-5 text-sm">
          <div>
            <dt className="text-muted-foreground">Check-in from</dt>
            <dd className="mt-1 text-[#fffdf8]">{CHECK_IN_TIME}</dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Check-out by</dt>
            <dd className="mt-1 text-[#fffdf8]">{CHECK_OUT_TIME}</dd>
          </div>
        </dl>
      </aside>

      {/* ---------- Right: the form ---------- */}
      <SpotlightCard spotlightColor="rgba(198, 161, 91, 0.16)" className="h-full p-8 md:p-12">
        {status === 'sent' && submitted ? (
          <div role="status" className="grid h-full content-center gap-5 py-10">
            <h2 className={cn(serif, 'text-4xl font-normal text-[var(--grace-gold-light)]')}>
              Request received
            </h2>
            <p className="max-w-[44ch] text-[15px] leading-7 text-muted-foreground">
              Thank you, {submitted.guestName.split(' ')[0]}. We will check availability for{' '}
              {submitted.suite} and email you at{' '}
              <span className="text-foreground">{submitted.guestEmail}</span> to confirm.
            </p>
            {reference && (
              <div className="grid gap-1 border border-primary/45 px-5 py-4">
                <p className="text-sm text-muted-foreground">Your reservation reference</p>
                <p className={cn(serif, 'text-3xl tracking-[0.06em] text-[var(--grace-gold-light)]')}>{reference}</p>
                <p className="text-sm text-muted-foreground">
                  Keep this to check or cancel your reservation.{' '}
                  <Link
                    href={`/reservation?ref=${encodeURIComponent(reference)}`}
                    className="text-primary underline decoration-primary/40 underline-offset-[6px]"
                  >
                    Manage this reservation
                  </Link>
                </p>
              </div>
            )}
            <Button
              type="button"
              variant="ghost"
              onClick={() => {
                dispatch(resetBookingDraft());
              }}
              className="w-fit rounded-none px-0 text-primary hover:bg-transparent hover:text-[var(--grace-gold-light)]"
            >
              Make another request
            </Button>
          </div>
        ) : (
          <>
            <header className="mb-9">
              <h2
                id="booking-title"
                className={cn(serif, 'text-4xl font-normal tracking-tight md:text-[44px]')}
              >
                Reserve your stay
              </h2>
              <p className="mt-3 max-w-[46ch] text-[15px] leading-7 text-muted-foreground">
                Choose your dates and tell us about your visit. We will confirm availability and
                the rate by email.
              </p>
            </header>

            <form onSubmit={handleSubmit} className="grid gap-x-8 gap-y-6 sm:grid-cols-2">
              {/* Dates first: they decide everything else */}
              <DateRangePicker
                checkIn={checkIn}
                checkOut={checkOut}
                minDate={minDate}
                error={datesError}
                onChange={(ci, co) => {
                  dispatch(setStayDates({ checkIn: ci, checkOut: co }));
                  if (ci && co) setDatesError('');
                }}
              />

              <div className="grid gap-1">
                <Label htmlFor="suite" className={labelCls}>
                  Suite
                </Label>
                <select
                  id="suite"
                  name="suite"
                  required
                  value={booking.selectedSuite}
                  onChange={(e) => {
                    const suiteName = e.target.value;
                    dispatch(setSelectedSuite(suiteName));
                    const matched = mappedRooms.find((room) => room.name === suiteName);
                    dispatch(setSelectedRoomId(matched?.slug ?? ''));
                  }}
                  className={cn(field, 'cursor-pointer')}
                >
                  <option value="" disabled className="bg-[#120e0b]">
                    Select a suite
                  </option>
                  {(mappedRooms.length > 0
                    ? mappedRooms.map((r) => ({
                        name: r.name,
                        singleRate: r.singleRate ?? r.pricePerNight,
                        doubleRate: r.doubleRate ?? r.pricePerNight,
                      }))
                    : suites
                  ).map((s) => (
                    <option key={s.name} value={s.name} className="bg-[#120e0b]">
                      {s.name} — ₹{s.singleRate.toLocaleString('en-IN')} single / ₹
                      {s.doubleRate.toLocaleString('en-IN')} double
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid gap-1">
                <Label htmlFor="guests" className={labelCls}>
                  Guests
                </Label>
                <select
                  id="guests"
                  name="guests"
                  value={String(booking.guestsCount)}
                  onChange={(e) => dispatch(setGuestsCount(Number(e.target.value)))}
                  className={cn(field, 'cursor-pointer')}
                >
                  {[1, 2].map((n) => (
                    <option key={n} value={n} className="bg-[#120e0b]">
                      {n} {n === 1 ? 'guest' : 'guests'}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid gap-1 sm:col-span-2">
                <Label htmlFor="paymentMethod" className={labelCls}>
                  Preferred payment method
                </Label>
                <select
                  id="paymentMethod"
                  name="paymentMethod"
                  value={booking.paymentMethod}
                  onChange={(e) => dispatch(setPaymentMethod(e.target.value as BookingPaymentMethod))}
                  className={cn(field, 'cursor-pointer')}
                >
                  {ACCEPTED_PAYMENT_METHODS.map((method) => (
                    <option key={method.value} value={method.value} className="bg-[#120e0b]">
                      {method.label}
                    </option>
                  ))}
                </select>
                <p className="mt-1 text-xs text-muted-foreground">
                  Your preference is recorded with the request. No online payment is processed now.
                </p>
              </div>

              <div className="grid gap-1 sm:col-span-2">
                <Label htmlFor="guestName" className={labelCls}>
                  Full name
                </Label>
                <Input
                  id="guestName"
                  name="guestName"
                  autoComplete="name"
                  placeholder="Clara Vance"
                  required
                  className={field}
                />
              </div>

              <div className="grid gap-1">
                <Label htmlFor="guestEmail" className={labelCls}>
                  Email
                </Label>
                <Input
                  id="guestEmail"
                  name="guestEmail"
                  type="email"
                  autoComplete="email"
                  placeholder="clara@example.com"
                  required
                  className={field}
                />
              </div>
              <div className="grid gap-1">
                <Label htmlFor="guestPhone" className={labelCls}>
                  Phone
                </Label>
                <Input
                  id="guestPhone"
                  name="guestPhone"
                  type="tel"
                  autoComplete="tel"
                  placeholder="+91 98765 43210"
                  required
                  className={field}
                />
              </div>

              <div className="grid gap-1 sm:col-span-2">
                <Label htmlFor="specialRequests" className={labelCls}>
                  Special requests <span className="text-muted-foreground/60">(optional)</span>
                </Label>
                <Textarea
                  id="specialRequests"
                  name="specialRequests"
                  rows={2}
                  placeholder="Late check-in, high floor, airport transfer"
                  className={cn(field, 'h-auto min-h-[64px] resize-none py-2 dark:bg-transparent')}
                />
              </div>

              {/* Live summary + submit */}
              <div className="mt-2 grid gap-4 sm:col-span-2">
                <p aria-live="polite" className="min-h-6 text-sm text-muted-foreground">
                  {nights > 0 ? (
                    <>
                      <span className={cn(serif, 'text-xl text-[var(--grace-gold-light)]')}>
                        {nights} {nights === 1 ? 'night' : 'nights'}
                      </span>
                    </>
                  ) : (
                    'Pick your dates to see the length of your stay.'
                  )}
                </p>

                {status === 'error' && (
                  <p role="alert" className="text-sm text-destructive">
                    We could not send your request. Check your connection and try again.
                  </p>
                )}

                <Button
                  type="submit"
                  disabled={status === 'sending'}
                  className="h-12 w-full rounded-none border border-primary bg-primary text-[11px] tracking-[0.16em] text-primary-foreground uppercase transition-colors hover:bg-[var(--grace-gold-light)] focus-visible:ring-2 focus-visible:ring-[var(--grace-gold-light)] focus-visible:ring-offset-2 focus-visible:ring-offset-[#120e0b] disabled:opacity-60"
                >
                  {status === 'sending' ? 'Sending request' : 'Request reservation'}
                </Button>
                <p className="text-center text-xs text-muted-foreground">
                  This is a reservation request. We will confirm availability and the final amount.
                </p>
              </div>
            </form>
          </>
        )}
      </SpotlightCard>
    </section>
  );
}
