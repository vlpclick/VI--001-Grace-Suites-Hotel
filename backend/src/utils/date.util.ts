export const CHECK_IN_TIME_24 = '14:00';
export const HOTEL_UTC_OFFSET = '+05:30';
export const CANCEL_CUTOFF_HOURS = 48;

export function isValidDateOnly(value: unknown): value is string {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }

  const date = new Date(`${value}T00:00:00.000Z`);
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

export function isValidDateRange(checkIn: unknown, checkOut: unknown): boolean {
  return (
    isValidDateOnly(checkIn) &&
    isValidDateOnly(checkOut) &&
    checkOut > checkIn
  );
}

export function calculateNights(checkIn: Date, checkOut: Date): number {
  const msPerDay = 1000 * 60 * 60 * 24;
  const diff = checkOut.getTime() - checkIn.getTime();
  return Math.max(0, Math.ceil(diff / msPerDay));
}

export function hotelToday(now = new Date()): string {
  return new Date(now.getTime() + 5.5 * 3_600_000).toISOString().slice(0, 10);
}

export function checkInInstant(checkIn: string): Date {
  return new Date(`${checkIn}T${CHECK_IN_TIME_24}:00${HOTEL_UTC_OFFSET}`);
}

export function cancelEligibility(
  reservation: { status: string; checkIn: string },
  now = new Date(),
): { ok: true } | { ok: false; reason: string } {
  if (reservation.status.toLowerCase() === 'cancelled') {
    return { ok: false, reason: 'This reservation is already cancelled.' };
  }
  const hoursLeft = (checkInInstant(reservation.checkIn).getTime() - now.getTime()) / 3_600_000;
  if (hoursLeft <= 0) {
    return { ok: false, reason: 'This stay has already started.' };
  }
  if (hoursLeft < CANCEL_CUTOFF_HOURS) {
    return {
      ok: false,
      reason: `Online cancellation closes ${CANCEL_CUTOFF_HOURS} hours before check-in. Please call us and we will help.`,
    };
  }
  return { ok: true };
}
