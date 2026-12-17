import { randomUUID, timingSafeEqual } from 'node:crypto';
import { getDatabasePool } from '../config/database';
import {
  STATUS_TO_PUBLIC,
  type DbBookingStatus,
  type PublicReservationStatus,
} from '../constants/bookingStatus';
import { isPaymentMethod, type PaymentMethod } from '../constants/paymentMethods';
import { ApiError } from '../utils/ApiError';
import {
  calculateNights,
  cancelEligibility,
  hotelToday,
  isValidDateOnly,
} from '../utils/date.util';

interface BookingJoinRow {
  id: string;
  reference: string;
  roomId: string;
  roomName: string;
  guestId: string | null;
  guestName: string;
  guestEmail: string;
  guestPhone: string;
  checkInDate: Date | string;
  checkOutDate: Date | string;
  guestsCount: number;
  totalAmount: string | number;
  status: DbBookingStatus;
  specialRequests: string;
  cancelledAt: Date | null;
  cancelReason: string | null;
  paymentMethod: PaymentMethod | null;
  createdAt: Date;
  updatedAt: Date;
}

interface LockedRoomRow {
  id: string;
  slug: string;
  name: string;
  singleRate: number;
  doubleRate: number;
  maxGuests: number;
  inventoryCount: number;
  isActive: boolean;
}

export interface ReservationRecord {
  id: string;
  reference: string;
  bookingReference: string;
  roomId: string;
  status: PublicReservationStatus;
  guestName: string;
  guestEmail: string;
  guestPhone: string;
  checkIn: string;
  checkOut: string;
  guests: number;
  suite: string;
  totalAmount: number;
  paymentMethod: PaymentMethod;
  specialRequests: string;
  createdAt: string;
  cancelledAt?: string;
  cancelReason?: string;
}

export interface PublicReservation {
  reference: string;
  status: PublicReservationStatus;
  guestName: string;
  emailMasked: string;
  checkIn: string;
  checkOut: string;
  nights: number;
  guests: number;
  suite: string;
  totalAmount: number;
  paymentMethod: PaymentMethod;
  specialRequests: string;
  createdAt: string;
  cancelledAt?: string;
  cancelReason?: string;
  canCancel: boolean;
  cancelBlockedReason?: string;
}

function toDateOnlyString(value: Date | string): string {
  if (value instanceof Date) {
    return value.toISOString().slice(0, 10);
  }
  return String(value).slice(0, 10);
}

function mapReservation(row: BookingJoinRow): ReservationRecord {
  return {
    id: row.id,
    reference: row.reference,
    bookingReference: row.reference,
    roomId: row.roomId,
    status: STATUS_TO_PUBLIC[row.status],
    guestName: row.guestName,
    guestEmail: row.guestEmail,
    guestPhone: row.guestPhone,
    checkIn: toDateOnlyString(row.checkInDate),
    checkOut: toDateOnlyString(row.checkOutDate),
    guests: row.guestsCount,
    suite: row.roomName,
    totalAmount: Number(row.totalAmount),
    paymentMethod: row.paymentMethod ?? 'PAY_AT_HOTEL',
    specialRequests: row.specialRequests,
    createdAt: row.createdAt instanceof Date ? row.createdAt.toISOString() : String(row.createdAt),
    ...(row.cancelledAt
      ? { cancelledAt: row.cancelledAt instanceof Date ? row.cancelledAt.toISOString() : String(row.cancelledAt) }
      : {}),
    ...(row.cancelReason ? { cancelReason: row.cancelReason } : {}),
  };
}

function normaliseReference(ref: string): string {
  const cleaned = ref.trim().toUpperCase().replace(/\s+/g, '');
  return cleaned.startsWith('GS') && !cleaned.startsWith('GS-')
    ? `GS-${cleaned.slice(2)}`
    : cleaned;
}

function sameText(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  return bufA.length === bufB.length && timingSafeEqual(bufA, bufB);
}

function maskEmail(email: string): string {
  const [name, domain = ''] = email.split('@');
  return `${name.slice(0, 1)}***@${domain}`;
}

function toPublicReservation(reservation: ReservationRecord): PublicReservation {
  const { guestEmail, guestPhone, id, bookingReference, roomId, ...rest } = reservation;
  void guestPhone;
  void id;
  void bookingReference;
  void roomId;

  const eligibility = cancelEligibility(reservation);
  const checkIn = new Date(`${reservation.checkIn}T00:00:00.000Z`);
  const checkOut = new Date(`${reservation.checkOut}T00:00:00.000Z`);
  return {
    ...rest,
    emailMasked: maskEmail(guestEmail),
    nights: calculateNights(checkIn, checkOut),
    canCancel: eligibility.ok,
    cancelBlockedReason: eligibility.ok ? undefined : eligibility.reason,
  };
}

export const bookingService = {
  async createBooking(payload: {
    roomId?: string;
    roomSlug?: string;
    suite?: string;
    guestName?: string;
    name?: string;
    guestEmail?: string;
    email?: string;
    guestPhone?: string;
    phone?: string;
    checkInDate?: string;
    checkIn?: string;
    checkOutDate?: string;
    checkOut?: string;
    guestsCount?: number;
    guests?: number;
    paymentMethod?: PaymentMethod;
    specialRequests?: string;
  }): Promise<ReservationRecord> {
    const roomIdentifier = (payload.roomId ?? payload.roomSlug ?? payload.suite ?? '').trim();
    const guestName = (payload.guestName ?? payload.name ?? '').trim().slice(0, 120);
    const guestEmail = (payload.guestEmail ?? payload.email ?? '').trim().toLowerCase().slice(0, 200);
    const guestPhone = (payload.guestPhone ?? payload.phone ?? '').trim().slice(0, 30);
    const checkIn = (payload.checkInDate ?? payload.checkIn ?? '').trim();
    const checkOut = (payload.checkOutDate ?? payload.checkOut ?? '').trim();
    const guests = Number(payload.guestsCount ?? payload.guests ?? 1);
    const paymentMethod = payload.paymentMethod ?? 'PAY_AT_HOTEL';
    const specialRequests = (payload.specialRequests ?? '').trim().slice(0, 1000);

    if (
      !roomIdentifier ||
      guestName.length < 2 ||
      !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(guestEmail) ||
      !guestPhone ||
      !isValidDateOnly(checkIn) ||
      !isValidDateOnly(checkOut) ||
      checkIn < hotelToday() ||
      checkOut <= checkIn
    ) {
      throw new ApiError(400, 'Please check your details and dates.');
    }

    if (guests !== 1 && guests !== 2) {
      throw new ApiError(400, 'Choose a single or double occupancy rate.');
    }

    if (!isPaymentMethod(paymentMethod)) {
      throw new ApiError(400, 'Choose a valid payment method.');
    }

    const checkInDate = new Date(`${checkIn}T00:00:00.000Z`);
    const checkOutDate = new Date(`${checkOut}T00:00:00.000Z`);
    const nights = calculateNights(checkInDate, checkOutDate);
    const client = await getDatabasePool().connect();

    try {
      await client.query('BEGIN');

      const roomResult = await client.query<LockedRoomRow>(
        `SELECT id, slug, name, "singleRate", "doubleRate", "maxGuests", "inventoryCount", "isActive"
         FROM "rooms"
         WHERE (id = $1 OR slug = $1 OR name = $1) AND "isActive" = true
         LIMIT 1
         FOR UPDATE`,
        [roomIdentifier],
      );

      const room = roomResult.rows[0];
      if (!room) {
        throw new ApiError(404, 'The selected room type was not found.');
      }

      if (guests > room.maxGuests) {
        throw new ApiError(400, `This room allows up to ${room.maxGuests} guests.`);
      }

      const overlapResult = await client.query<{ reserved: string }>(
        `SELECT COUNT(*)::text AS reserved
         FROM "bookings"
         WHERE "roomId" = $1
           AND status <> 'CANCELLED'
           AND "checkInDate" < $3::date
           AND "checkOutDate" > $2::date`,
        [room.id, checkIn, checkOut],
      );

      const overlapping = Number(overlapResult.rows[0]?.reserved ?? 0);
      if (overlapping >= room.inventoryCount) {
        throw new ApiError(409, 'No rooms of this type are available for those dates.');
      }

      const nightlyRate = guests === 1 ? room.singleRate : room.doubleRate;
      const totalAmount = nights * nightlyRate;
      const bookingId = randomUUID();
      const paymentId = randomUUID();
      const reference = `GS-${randomUUID().replace(/-/g, '').slice(0, 12).toUpperCase()}`;

      const insertedBooking = await client.query<Omit<BookingJoinRow, 'roomName' | 'paymentMethod'>>(
        `INSERT INTO "bookings" (
           id, reference, "roomId", "guestName", "guestEmail", "guestPhone",
           "checkInDate", "checkOutDate", "guestsCount", "totalAmount",
           status, "specialRequests", "createdAt", "updatedAt"
         )
         VALUES ($1, $2, $3, $4, $5, $6, $7::date, $8::date, $9, $10, 'REQUESTED', $11, NOW(), NOW())
         RETURNING id, reference, "roomId", "guestId", "guestName", "guestEmail", "guestPhone",
                   "checkInDate", "checkOutDate", "guestsCount", "totalAmount", status,
                   "specialRequests", "cancelledAt", "cancelReason", "createdAt", "updatedAt"`,
        [
          bookingId,
          reference,
          room.id,
          guestName,
          guestEmail,
          guestPhone,
          checkIn,
          checkOut,
          guests,
          totalAmount,
          specialRequests,
        ],
      );

      await client.query(
        `INSERT INTO "payments" (id, "bookingId", amount, currency, method, status, "createdAt", "updatedAt")
         VALUES ($1, $2, $3, 'INR', $4, 'PENDING', NOW(), NOW())`,
        [paymentId, bookingId, totalAmount, paymentMethod],
      );

      await client.query('COMMIT');
      return mapReservation({
        ...insertedBooking.rows[0],
        roomName: room.name,
        paymentMethod,
      });
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  },

  async getByReference(reference: string): Promise<ReservationRecord | null> {
    const result = await getDatabasePool().query<BookingJoinRow>(
      `SELECT b.id, b.reference, b."roomId", r.name AS "roomName", b."guestId",
              b."guestName", b."guestEmail", b."guestPhone", b."checkInDate", b."checkOutDate",
              b."guestsCount", b."totalAmount", b.status, b."specialRequests",
              b."cancelledAt", b."cancelReason", p.method AS "paymentMethod",
              b."createdAt", b."updatedAt"
       FROM "bookings" b
       INNER JOIN "rooms" r ON r.id = b."roomId"
       LEFT JOIN "payments" p ON p."bookingId" = b.id
       WHERE b.reference = $1
       LIMIT 1`,
      [normaliseReference(reference)],
    );

    return result.rows[0] ? mapReservation(result.rows[0]) : null;
  },

  async verifyGuestReservation(reference: string, email: string): Promise<ReservationRecord | null> {
    const reservation = await this.getByReference(reference);
    if (!reservation) return null;
    if (!sameText(reservation.guestEmail.trim().toLowerCase(), email.trim().toLowerCase())) {
      return null;
    }
    return reservation;
  },

  async lookupPublicReservation(reference: string, email: string): Promise<PublicReservation> {
    const reservation = await this.verifyGuestReservation(reference, email);
    if (!reservation) {
      throw new ApiError(
        404,
        'We could not find a reservation with those details. Check the reference and email, then try again.',
      );
    }
    return toPublicReservation(reservation);
  },

  async cancelPublicReservation(
    reference: string,
    email: string,
    reason?: string,
  ): Promise<PublicReservation> {
    const reservation = await this.verifyGuestReservation(reference, email);
    if (!reservation) {
      throw new ApiError(
        404,
        'We could not find a reservation with those details. Check the reference and email, then try again.',
      );
    }

    const eligibility = cancelEligibility(reservation);
    if (!eligibility.ok) {
      throw new ApiError(400, eligibility.reason);
    }

    const cleanReason = reason ? reason.trim().slice(0, 200) : null;
    await getDatabasePool().query(
      `UPDATE "bookings"
       SET status = 'CANCELLED',
           "cancelledAt" = NOW(),
           "cancelReason" = $2,
           "updatedAt" = NOW()
       WHERE reference = $1`,
      [reservation.reference, cleanReason],
    );

    const updated = await this.getByReference(reservation.reference);
    if (!updated) {
      throw new ApiError(404, 'Reservation not found.');
    }
    return toPublicReservation(updated);
  },

  async listAllReservations(): Promise<ReservationRecord[]> {
    const result = await getDatabasePool().query<BookingJoinRow>(
      `SELECT b.id, b.reference, b."roomId", r.name AS "roomName", b."guestId",
              b."guestName", b."guestEmail", b."guestPhone", b."checkInDate", b."checkOutDate",
              b."guestsCount", b."totalAmount", b.status, b."specialRequests",
              b."cancelledAt", b."cancelReason", p.method AS "paymentMethod",
              b."createdAt", b."updatedAt"
       FROM "bookings" b
       INNER JOIN "rooms" r ON r.id = b."roomId"
       LEFT JOIN "payments" p ON p."bookingId" = b.id
       ORDER BY b."createdAt" DESC`,
    );
    return result.rows.map(mapReservation);
  },

  async listReservationsForGuest(email: string): Promise<ReservationRecord[]> {
    const result = await getDatabasePool().query<BookingJoinRow>(
      `SELECT b.id, b.reference, b."roomId", r.name AS "roomName", b."guestId",
              b."guestName", b."guestEmail", b."guestPhone", b."checkInDate", b."checkOutDate",
              b."guestsCount", b."totalAmount", b.status, b."specialRequests",
              b."cancelledAt", b."cancelReason", p.method AS "paymentMethod",
              b."createdAt", b."updatedAt"
       FROM "bookings" b
       INNER JOIN "rooms" r ON r.id = b."roomId"
       LEFT JOIN "payments" p ON p."bookingId" = b.id
       WHERE LOWER(b."guestEmail") = LOWER($1)
       ORDER BY b."checkInDate" DESC`,
      [email.trim().toLowerCase()],
    );
    return result.rows.map(mapReservation);
  },

  async updateReservationStatus(
    reference: string,
    status: 'confirmed' | 'cancelled',
  ): Promise<ReservationRecord> {
    if (status !== 'confirmed' && status !== 'cancelled') {
      throw new ApiError(400, 'Status must be confirmed or cancelled.');
    }

    const normalizedRef = normaliseReference(reference);
    const client = await getDatabasePool().connect();

    try {
      await client.query('BEGIN');

      const bookingResult = await client.query<{
        id: string;
        reference: string;
        roomId: string;
        status: DbBookingStatus;
        checkInDate: Date | string;
        checkOutDate: Date | string;
      }>(
        `SELECT id, reference, "roomId", status, "checkInDate", "checkOutDate"
         FROM "bookings"
         WHERE reference = $1
         LIMIT 1
         FOR UPDATE`,
        [normalizedRef],
      );

      const booking = bookingResult.rows[0];
      if (!booking) {
        throw new ApiError(404, 'Reservation not found.');
      }

      if (status === 'confirmed' && booking.status === 'CANCELLED') {
        const roomResult = await client.query<LockedRoomRow>(
          `SELECT id, slug, name, "singleRate", "doubleRate", "maxGuests", "inventoryCount", "isActive"
           FROM "rooms"
           WHERE id = $1
           LIMIT 1
           FOR UPDATE`,
          [booking.roomId],
        );

        const room = roomResult.rows[0];
        if (!room || !room.isActive) {
          throw new ApiError(409, 'This room category is currently unavailable.');
        }

        const overlapResult = await client.query<{ reserved: string }>(
          `SELECT COUNT(*)::text AS reserved
           FROM "bookings"
           WHERE "roomId" = $1
             AND status <> 'CANCELLED'
             AND id <> $2
             AND "checkInDate" < $4::date
             AND "checkOutDate" > $3::date`,
          [
            booking.roomId,
            booking.id,
            toDateOnlyString(booking.checkInDate),
            toDateOnlyString(booking.checkOutDate),
          ],
        );

        const overlapping = Number(overlapResult.rows[0]?.reserved ?? 0);
        if (overlapping >= room.inventoryCount) {
          throw new ApiError(409, 'Cannot confirm: no rooms remain for these dates.');
        }
      }

      if (status === 'cancelled') {
        await client.query(
          `UPDATE "bookings"
           SET status = 'CANCELLED',
               "cancelledAt" = COALESCE("cancelledAt", NOW()),
               "cancelReason" = COALESCE("cancelReason", 'Cancelled by hotel'),
               "updatedAt" = NOW()
           WHERE id = $1`,
          [booking.id],
        );
      } else {
        await client.query(
          `UPDATE "bookings"
           SET status = 'CONFIRMED',
               "cancelledAt" = NULL,
               "cancelReason" = NULL,
               "updatedAt" = NOW()
           WHERE id = $1`,
          [booking.id],
        );
      }

      await client.query('COMMIT');
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }

    const updated = await this.getByReference(normalizedRef);
    if (!updated) {
      throw new ApiError(404, 'Reservation not found.');
    }
    return updated;
  },
};
