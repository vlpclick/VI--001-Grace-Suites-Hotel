'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, animate, motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { CalendarPlus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cancelReservation } from './actions';
import { formatDate, hotelToday, nightsBetween } from './policy';
import type { PublicReservation, ReservationStatus } from './types';
import { CONTACT } from '@/components/contact/contact-data';
import { CHECK_IN_TIME, CHECK_OUT_TIME, ROOM_IMAGE } from '@/components/booking/booking-data';
import { SUITE_LIST } from '@/components/suites/suites-data';
import { CancelPanel } from './CancelPanel';
import { downloadCalendarFile } from './ics';
import { cn, formatCurrency } from '@/lib/utils';
import { PAYMENT_METHOD_OPTIONS } from '@/lib/payment-methods';

const serif = 'font-[family-name:var(--font-display,Georgia,"Times_New_Roman",serif)]';
const ease = [0.22, 1, 0.36, 1] as const;

const dayMonth = (iso: string) =>
  new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', timeZone: 'UTC' }).format(new Date(`${iso}T00:00:00Z`));
const weekday = (iso: string) =>
  new Intl.DateTimeFormat('en-IN', { weekday: 'long', timeZone: 'UTC' }).format(new Date(`${iso}T00:00:00Z`));

const STATUS: Record<ReservationStatus, { label: string; cls: string }> = {
  requested: { label: 'Requested', cls: 'border-primary text-[var(--grace-gold-light)]' },
  confirmed: { label: 'Confirmed', cls: 'border-primary bg-primary text-primary-foreground' },
  cancelled: { label: 'Cancelled', cls: 'border-border text-muted-foreground' },
};

const quietLink =
  'text-sm text-primary underline decoration-primary/40 underline-offset-[6px] transition-colors hover:text-[var(--grace-gold-light)]';

function useCountUp(target: number, reduce: boolean) {
  const [n, setN] = useState(reduce ? target : 0);
  useEffect(() => {
    if (reduce) {
      setN(target);
      return;
    }
    const c = animate(0, target, {
      duration: Math.min(1.8, 0.7 + target * 0.03),
      ease,
      onUpdate: (v) => setN(Math.round(v)),
    });
    return () => c.stop();
  }, [target, reduce]);
  return n;
}

/* ------------------------------ Banner ------------------------------ */

function Banner({ r }: { r: PublicReservation }) {
  const reduce = useReducedMotion() ?? false;
  const section = useRef<HTMLElement>(null);
  const h1 = useRef<HTMLHeadingElement>(null);
  const { scrollYProgress } = useScroll({ target: section, offset: ['start start', 'end start'] });
  const y = useTransform(scrollYProgress, [0, 1], ['-8%', '10%']);
  const textY = useTransform(scrollYProgress, [0, 1], ['0%', '-20%']);
  const textOpacity = useTransform(scrollYProgress, [0, 0.65], [1, 0]);

  useEffect(() => h1.current?.focus({ preventScroll: true }), []);

  const suite = SUITE_LIST.find((s) => s.name === r.suite);
  const today = hotelToday();
  const phase =
    r.status === 'cancelled' ? 'cancelled' : today < r.checkIn ? 'upcoming' : today < r.checkOut ? 'staying' : 'past';
  const days = nightsBetween(today, r.checkIn);
  const count = useCountUp(phase === 'upcoming' ? days : 0, reduce);

  return (
    <section ref={section} className="relative isolate flex min-h-[60svh] items-end overflow-hidden px-[6vw] pt-24 pb-56">
      <motion.div
        aria-hidden
        style={{
          y: reduce ? 0 : y,
          backgroundImage: `url("${suite?.image ?? ROOM_IMAGE}")`,
          backgroundPosition: suite?.position ?? 'center',
        }}
        className={cn(
          'absolute inset-x-0 -top-[15%] -bottom-[15%] -z-20 bg-cover transition-[filter] duration-1000',
          phase === 'cancelled' && 'grayscale',
        )}
      />
      <div
        aria-hidden
        className="absolute inset-0 -z-10 bg-[linear-gradient(0deg,var(--background)_3%,rgb(8_8_8/60%)_50%,rgb(8_8_8/55%))]"
      />

      <motion.div style={reduce ? undefined : { y: textY, opacity: textOpacity }} className="mx-auto w-full max-w-5xl">
        <p className="text-sm text-[#fffdf8]/75">Your stay at Grace Suites</p>
        <h1 ref={h1} tabIndex={-1} className="mt-3 outline-none">
          {phase === 'upcoming' ? (
            <span className="flex flex-wrap items-baseline gap-x-5">
              <span
                aria-hidden
                className={cn(serif, 'text-[clamp(88px,16vw,200px)] leading-[0.9] font-normal tracking-tight text-[var(--grace-gold-light)] tabular-nums')}
              >
                {count}
              </span>
              <span className={cn(serif, 'text-3xl text-[#fffdf8] md:text-5xl')}>
                <span className="sr-only">{days} </span>
                {days === 1 ? 'day' : 'days'} until you arrive
              </span>
            </span>
          ) : (
            <span className={cn(serif, 'block text-[clamp(48px,8vw,104px)] leading-[1] font-normal tracking-tight text-[#fffdf8]')}>
              {phase === 'staying' && 'Welcome. You are staying with us.'}
              {phase === 'past' && 'Thank you for staying.'}
              {phase === 'cancelled' && 'This stay is cancelled.'}
            </span>
          )}
        </h1>
      </motion.div>
    </section>
  );
}

/* ----------------------------- Timeline ----------------------------- */

function StayTimeline({ r }: { r: PublicReservation }) {
  const dots = Math.min(r.nights, 14) + 1;
  return (
    <div className="mt-10 grid grid-cols-[auto_1fr_auto] items-center gap-4 sm:gap-8">
      <div>
        <p className="text-sm text-muted-foreground">Check-in</p>
        <p className={cn(serif, 'mt-1 text-3xl sm:text-4xl')}>{dayMonth(r.checkIn)}</p>
        <p className="mt-1 text-xs text-muted-foreground sm:text-sm">
          {weekday(r.checkIn)}, from {CHECK_IN_TIME}
        </p>
      </div>

      <div className="relative h-14" aria-hidden>
        <p className={cn(serif, 'absolute inset-x-0 top-0 text-center text-lg text-[var(--grace-gold-light)]')}>
          {r.nights} {r.nights === 1 ? 'night' : 'nights'}
        </p>
        <span className="absolute inset-x-0 top-[70%] h-px bg-border" />
        <motion.span
          initial={{ scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{ duration: 1.2, delay: 0.5, ease }}
          className="absolute inset-x-0 top-[70%] h-px origin-left bg-primary"
        />
        <div className="absolute inset-x-0 top-[70%] flex -translate-y-1/2 items-center justify-between">
          {Array.from({ length: dots }, (_, i) => (
            <motion.span
              key={i}
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ duration: 0.4, delay: 0.5 + (i / dots) * 1.1, ease }}
              className={cn('rounded-full bg-primary', i === 0 || i === dots - 1 ? 'size-3' : 'size-1.5')}
            />
          ))}
        </div>
      </div>

      <div className="text-right">
        <p className="text-sm text-muted-foreground">Check-out</p>
        <p className={cn(serif, 'mt-1 text-3xl sm:text-4xl')}>{dayMonth(r.checkOut)}</p>
        <p className="mt-1 text-xs text-muted-foreground sm:text-sm">
          {weekday(r.checkOut)}, by {CHECK_OUT_TIME}
        </p>
      </div>
    </div>
  );
}

/* ------------------------------- Pass ------------------------------- */

export function ReservationView({
  r,
  creds,
  justCancelled,
  onCancelled,
  onReset,
}: {
  r: PublicReservation;
  creds: { reference: string; email: string };
  justCancelled: boolean;
  onCancelled: (r: PublicReservation) => void;
  onReset: () => void;
}) {
  const reduce = useReducedMotion();
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const cancelled = r.status === 'cancelled';
  const suite = SUITE_LIST.find((s) => s.name === r.suite);

  async function confirm(reason: string) {
    setBusy(true);
    setError('');
    try {
      const res = await cancelReservation({ ...creds, reason });
      if (res.ok) onCancelled(res.data);
      else setError(res.error);
    } catch {
      setError('Something went wrong. Please try again.');
    } finally {
      setBusy(false);
    }
  }

  const notch = 'absolute size-6 rounded-full border border-primary/45 bg-background';

  return (
    <>
      <Banner r={r} />

      <section className="relative z-10 -mt-44 px-[6vw] pb-[clamp(64px,8vw,112px)]">
        <p role="status" className="sr-only">
          {justCancelled ? 'Your reservation has been cancelled.' : ''}
        </p>

        <motion.article
          aria-label={`Reservation ${r.reference}`}
          initial={reduce ? false : { opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.15, ease }}
          className="relative mx-auto grid max-w-5xl overflow-hidden border border-primary/45 bg-[#120e0b] md:grid-cols-[1fr_270px]"
        >
          <motion.span
            aria-hidden
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: 1, delay: 0.3, ease }}
            className="absolute inset-x-0 top-0 z-10 h-px origin-left bg-primary"
          />

          {/* ---- Main ---- */}
          <div className="relative p-8 sm:p-10 md:p-12">
            <div className={cn('flex items-center gap-5', cancelled && 'opacity-50')}>
              {suite && (
                <div
                  aria-hidden
                  className="size-16 flex-none border border-primary/45 bg-cover"
                  style={{ backgroundImage: `url("${suite.image}")`, backgroundPosition: suite.position }}
                />
              )}
              <div>
                <p className="text-sm text-muted-foreground">Your suite</p>
                <h2 className={cn(serif, 'text-3xl font-normal tracking-tight sm:text-4xl')}>{r.suite}</h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  {r.guests} {r.guests === 1 ? 'guest' : 'guests'}, booked by {r.guestName}
                </p>
              </div>
            </div>

            <div className={cn(cancelled && 'opacity-50')}>
              <StayTimeline r={r} />

              <dl className="mt-10 grid gap-x-10 gap-y-6 border-t border-border pt-8 sm:grid-cols-2">
                <div>
                  <dt className="text-sm text-muted-foreground">Email</dt>
                  <dd className={cn(serif, 'mt-1 text-xl')}>{r.emailMasked}</dd>
                </div>
                <div>
                  <dt className="text-sm text-muted-foreground">Requested on</dt>
                  <dd className={cn(serif, 'mt-1 text-xl')}>{formatDate(r.createdAt.slice(0, 10))}</dd>
                </div>
                {r.specialRequests && (
                  <div className="sm:col-span-2">
                    <dt className="text-sm text-muted-foreground">Special requests</dt>
                    <dd className={cn(serif, 'mt-1 text-xl')}>{r.specialRequests}</dd>
                  </div>
                )}
                <div>
                  <dt className="text-sm text-muted-foreground">Estimated total</dt>
                  <dd className={cn(serif, 'mt-1 text-xl')}>{formatCurrency(r.totalAmount)}</dd>
                </div>
                <div>
                  <dt className="text-sm text-muted-foreground">Preferred payment method</dt>
                  <dd className={cn(serif, 'mt-1 text-xl')}>
                    {PAYMENT_METHOD_OPTIONS.find((method) => method.value === r.paymentMethod)?.label ?? 'Pay at the hotel'}
                  </dd>
                </div>
              </dl>
            </div>

            {/* Actions */}
            <div className="mt-10 border-t border-border pt-8">
              {cancelled ? (
                <p className="text-sm leading-6 text-muted-foreground">
                  Cancelled{r.cancelledAt ? ` on ${formatDate(r.cancelledAt.slice(0, 10))}` : ''}. Want to stay with us
                  another time?{' '}
                  <Link href="/booking" className={quietLink}>
                    Make a new reservation
                  </Link>
                </p>
              ) : (
                <>
                  <div className="flex flex-wrap items-center gap-x-6 gap-y-4">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => downloadCalendarFile(r)}
                      className="h-12 rounded-none border-primary/60 bg-transparent px-6 text-[11px] tracking-[0.16em] text-foreground uppercase hover:bg-primary hover:text-primary-foreground"
                    >
                      <CalendarPlus className="mr-2 size-4" aria-hidden />
                      Add to calendar
                    </Button>

                    {r.canCancel && !confirming && (
                      <Button
                        type="button"
                        variant="ghost"
                        onClick={() => setConfirming(true)}
                        className="h-12 rounded-none px-2 text-[11px] tracking-[0.16em] text-muted-foreground uppercase hover:bg-transparent hover:text-destructive"
                      >
                        Cancel reservation
                      </Button>
                    )}

                    <p className="text-sm text-muted-foreground">
                      Change of plans?{' '}
                      <Link href="/contact" className={quietLink}>
                        Contact us
                      </Link>
                    </p>
                  </div>

                  {!r.canCancel && (
                    <p className="mt-6 max-w-[56ch] text-sm leading-6 text-muted-foreground">
                      {r.cancelBlockedReason}{' '}
                      <a href={`tel:${CONTACT.phone.replace(/\s/g, '')}`} className={quietLink}>
                        {CONTACT.phone}
                      </a>
                    </p>
                  )}

                  <AnimatePresence initial={false}>
                    {confirming && (
                      <CancelPanel
                        summary={`${r.suite}, ${dayMonth(r.checkIn)} to ${dayMonth(r.checkOut)}`}
                        busy={busy}
                        error={error}
                        onKeep={() => {
                          setConfirming(false);
                          setError('');
                        }}
                        onConfirm={confirm}
                      />
                    )}
                  </AnimatePresence>
                </>
              )}
            </div>

            {/* Ink stamp */}
            {cancelled && (
              <div aria-hidden className="pointer-events-none absolute inset-0 z-10 grid place-items-center">
                <motion.div
                  initial={reduce ? false : { scale: 1.8, opacity: 0, rotate: -3 }}
                  animate={{ scale: 1, opacity: 1, rotate: -10 }}
                  transition={{ type: 'spring', stiffness: 260, damping: 16, delay: justCancelled ? 0.15 : 0.7 }}
                  className={cn(
                    serif,
                    'border-[3px] border-destructive/80 px-7 py-2 text-4xl tracking-[0.22em] text-destructive/80 uppercase sm:text-5xl',
                  )}
                >
                  Cancelled
                </motion.div>
              </div>
            )}
          </div>

          {/* ---- Stub ---- */}
          <div className="relative flex flex-col justify-between gap-10 border-t border-dashed border-primary/45 bg-black/20 p-8 md:border-t-0 md:border-l md:p-9">
            <span aria-hidden className={cn(notch, '-top-3 -left-3 md:hidden')} />
            <span aria-hidden className={cn(notch, '-top-3 -right-3 md:hidden')} />
            <span aria-hidden className={cn(notch, 'hidden -top-3 -left-3 md:block')} />
            <span aria-hidden className={cn(notch, 'hidden -bottom-3 -left-3 md:block')} />

            <div>
              <span className={cn('inline-block border px-4 py-1.5 text-xs tracking-[0.12em] uppercase', STATUS[r.status].cls)}>
                {STATUS[r.status].label}
              </span>
              <p className="mt-8 text-sm text-muted-foreground">Reservation reference</p>
              <p className={cn(serif, 'mt-1 text-4xl leading-tight tracking-[0.05em] break-words text-[#fffdf8]', cancelled && 'opacity-50')}>
                {r.reference}
              </p>
              <p className="mt-4 text-sm leading-6 text-muted-foreground">
                Quote this reference when you call us or arrive.
              </p>
            </div>

            <button type="button" onClick={onReset} className={cn(quietLink, 'w-fit text-left')}>
              Look up a different reservation
            </button>
          </div>
        </motion.article>
      </section>
    </>
  );
}
