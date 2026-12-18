/* Cancellation rules. Pure functions, so the server enforces them and the UI can explain them.
   TODO: set these to your real policy. */

export const CHECK_IN_TIME_24 = '13:00'; // keep in step with CHECK_IN_TIME in booking-data
export const HOTEL_UTC_OFFSET = '+05:30'; // India Standard Time
export const CANCEL_CUTOFF_HOURS = 48; // online cancellation closes this long before check-in

export const CANCEL_REASONS = [
  'My plans changed',
  'I found a different place',
  'I booked the wrong dates',
  'Something else',
];

export function nightsBetween(checkIn: string, checkOut: string) {
  const ms = new Date(`${checkOut}T00:00:00Z`).getTime() - new Date(`${checkIn}T00:00:00Z`).getTime();
  return Math.max(0, Math.round(ms / 86_400_000));
}

export function checkInInstant(checkIn: string) {
  return new Date(`${checkIn}T${CHECK_IN_TIME_24}:00${HOTEL_UTC_OFFSET}`);
}

export function cancelEligibility(
  r: { status: string; checkIn: string },
  now = new Date(),
): { ok: true } | { ok: false; reason: string } {
  if (r.status === 'cancelled') return { ok: false, reason: 'This reservation is already cancelled.' };
  const hoursLeft = (checkInInstant(r.checkIn).getTime() - now.getTime()) / 3_600_000;
  if (hoursLeft <= 0) return { ok: false, reason: 'This stay has already started.' };
  if (hoursLeft < CANCEL_CUTOFF_HOURS) {
    return {
      ok: false,
      reason: `Online cancellation closes ${CANCEL_CUTOFF_HOURS} hours before check-in. Please call us and we will help.`,
    };
  }
  return { ok: true };
}

export function formatDate(iso: string) {
  return new Intl.DateTimeFormat('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(`${iso}T00:00:00Z`));
}

/** Today's date at the hotel (India), as YYYY-MM-DD. */
export function hotelToday(now = new Date()) {
  return new Date(now.getTime() + 5.5 * 3_600_000).toISOString().slice(0, 10);
}
