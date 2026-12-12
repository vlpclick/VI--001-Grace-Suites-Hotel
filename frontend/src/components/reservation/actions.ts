'use server';

import { headers } from 'next/headers';
import { randomInt, timingSafeEqual } from 'node:crypto';
import { store } from './store';
import { allow } from './rate-limit';
import { cancelEligibility, hotelToday, nightsBetween } from './policy';
import type { ActionResult, PublicReservation, Reservation } from './types';

const NOT_FOUND =
  'We could not find a reservation with those details. Check the reference and email, then try again.';
const TOO_MANY = 'Too many attempts. Please wait a few minutes, or call us and we will help.';

/* ---------- helpers ---------- */

async function clientKey() {
  const h = await headers();
  return h.get('x-forwarded-for')?.split(',')[0]?.trim() || h.get('x-real-ip') || 'unknown';
}

function normaliseReference(ref: string) {
  const r = ref.trim().toUpperCase().replace(/\s+/g, '');
  return r.startsWith('GS') && !r.startsWith('GS-') ? `GS-${r.slice(2)}` : r;
}

function sameText(a: string, b: string) {
  const A = Buffer.from(a);
  const B = Buffer.from(b);
  return A.length === B.length && timingSafeEqual(A, B);
}

/** A reservation is only returned to someone who knows BOTH the reference and the email. */
async function verify(reference: string, email: string): Promise<Reservation | null> {
  const r = await store.get(normaliseReference(reference));
  if (!r || !sameText(r.guestEmail.trim().toLowerCase(), email.trim().toLowerCase())) return null;
  return r;
}

function maskEmail(email: string) {
  const [name, domain = ''] = email.split('@');
  return `${name.slice(0, 1)}***@${domain}`;
}

function toPublic(r: Reservation): PublicReservation {
  const { guestEmail, guestPhone, ...rest } = r;
  void guestPhone;
  const eligibility = cancelEligibility(r);
  return {
    ...rest,
    emailMasked: maskEmail(guestEmail),
    nights: nightsBetween(r.checkIn, r.checkOut),
    canCancel: eligibility.ok,
    cancelBlockedReason: eligibility.ok ? undefined : eligibility.reason,
  };
}

const ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; // no 0/O/1/I/L

async function newReference() {
  for (;;) {
    let s = '';
    for (let i = 0; i < 6; i++) s += ALPHABET[randomInt(ALPHABET.length)];
    const ref = `GS-${s}`;
    if (!(await store.exists(ref))) return ref;
  }
}

/* ---------- actions ---------- */

export async function lookupReservation(input: {
  reference: string;
  email: string;
}): Promise<ActionResult<PublicReservation>> {
  if (!allow(`lookup:${await clientKey()}`)) return { ok: false, error: TOO_MANY };
  const r = await verify(String(input.reference ?? ''), String(input.email ?? ''));
  // Same message whether the reference or the email was wrong, so nothing leaks
  return r ? { ok: true, data: toPublic(r) } : { ok: false, error: NOT_FOUND };
}

export async function cancelReservation(input: {
  reference: string;
  email: string;
  reason?: string;
}): Promise<ActionResult<PublicReservation>> {
  if (!allow(`cancel:${await clientKey()}`, 5)) return { ok: false, error: TOO_MANY };
  const r = await verify(String(input.reference ?? ''), String(input.email ?? ''));
  if (!r) return { ok: false, error: NOT_FOUND };

  // Rules are checked here, on the server, not only in the browser
  const eligibility = cancelEligibility(r);
  if (!eligibility.ok) return { ok: false, error: eligibility.reason };

  const updated: Reservation = {
    ...r,
    status: 'cancelled',
    cancelledAt: new Date().toISOString(),
    cancelReason: input.reason ? String(input.reason).slice(0, 200) : undefined,
  };
  await store.save(updated);
  // TODO: email the guest a cancellation confirmation and notify your front desk
  return { ok: true, data: toPublic(updated) };
}

/** Called by the booking form. Returns the reference the guest uses to manage this booking. */
export async function createReservation(data: {
  guestName: string;
  guestEmail: string;
  guestPhone: string;
  checkIn: string;
  checkOut: string;
  guests: string;
  suite: string;
  specialRequests: string;
}): Promise<{ reference: string }> {
  if (!allow(`create:${await clientKey()}`, 10)) throw new Error(TOO_MANY);

  const email = String(data.guestEmail ?? '').trim();
  const today = hotelToday();
  const valid =
    String(data.guestName ?? '').trim().length > 1 &&
    /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) &&
    /^\d{4}-\d{2}-\d{2}$/.test(data.checkIn) &&
    /^\d{4}-\d{2}-\d{2}$/.test(data.checkOut) &&
    data.checkIn >= today &&
    data.checkOut > data.checkIn;
  if (!valid) throw new Error('Please check your details and dates.');

  const reservation: Reservation = {
    reference: await newReference(),
    status: 'requested',
    guestName: data.guestName.trim().slice(0, 120),
    guestEmail: email.slice(0, 200),
    guestPhone: String(data.guestPhone ?? '').slice(0, 30),
    checkIn: data.checkIn,
    checkOut: data.checkOut,
    guests: Math.min(12, Math.max(1, Number(data.guests) || 1)),
    suite: String(data.suite ?? '').slice(0, 80),
    specialRequests: String(data.specialRequests ?? '').slice(0, 1000),
    createdAt: new Date().toISOString(),
  };
  await store.save(reservation);
  // TODO: email the guest their reference and notify your front desk
  return { reference: reservation.reference };
}
