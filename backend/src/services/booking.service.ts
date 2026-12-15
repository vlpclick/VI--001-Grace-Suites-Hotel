import { randomUUID } from 'crypto';
import { BOOKING_STATUS } from '../constants/bookingStatus';
import { getDatabasePool } from '../config/database';
import { Booking } from '../models/booking.model';
import { roomService } from './room.service';
import { ApiError } from '../utils/ApiError';
import { calculateNights } from '../utils/date.util';

interface BookingRow {
  id: string;
  booking_reference: string;
  room_id: string;
  guest_name: string;
  guest_email: string;
  guest_phone: string;
  check_in_date: string;
  check_out_date: string;
  guests_count: number;
  total_amount: string;
  status: Booking['status'];
  special_requests: string | null;
  created_at: Date;
  updated_at: Date;
}

function mapBooking(row: BookingRow): Booking {
  return {
    id: row.id,
    bookingReference: row.booking_reference,
    roomId: row.room_id,
    guestName: row.guest_name,
    guestEmail: row.guest_email,
    guestPhone: row.guest_phone,
    checkInDate: new Date(`${row.check_in_date}T00:00:00.000Z`),
    checkOutDate: new Date(`${row.check_out_date}T00:00:00.000Z`),
    guestsCount: row.guests_count,
    totalAmount: Number(row.total_amount),
    status: row.status,
    specialRequests: row.special_requests ?? undefined,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export const bookingService = {
  async createBooking(payload: {
    roomId: string;
    guestName: string;
    guestEmail: string;
    guestPhone: string;
    checkInDate: string;
    checkOutDate: string;
    guestsCount?: number;
    specialRequests?: string;
  }): Promise<Booking> {
    const room = await roomService.getRoomById(payload.roomId);
    if (!room) {
      throw new ApiError(404, 'Room not found');
    }
    if (!room.isAvailable) {
      throw new ApiError(409, 'Room is not available');
    }

    const guestsCount = payload.guestsCount ?? 1;
    if (guestsCount > room.maxGuests) {
      throw new ApiError(400, `This room allows up to ${room.maxGuests} guests`);
    }

    const checkIn = new Date(`${payload.checkInDate}T00:00:00.000Z`);
    const checkOut = new Date(`${payload.checkOutDate}T00:00:00.000Z`);
    const nights = calculateNights(checkIn, checkOut);
    const databasePool = getDatabasePool();
    const client = await databasePool.connect();

    try {
      await client.query('BEGIN');
      await client.query('SELECT pg_advisory_xact_lock(hashtext($1))', [room.id]);

      const conflict = await client.query(
        `SELECT 1
         FROM bookings
         WHERE room_id = $1
           AND status <> $4
           AND check_in_date < $3::date
           AND check_out_date > $2::date
         LIMIT 1`,
        [room.id, payload.checkInDate, payload.checkOutDate, BOOKING_STATUS.CANCELLED]
      );
      if (conflict.rowCount) {
        throw new ApiError(409, 'Room is not available for the selected dates');
      }

      const bookingReference = `GS-${randomUUID().replace(/-/g, '').slice(0, 12).toUpperCase()}`;
      const result = await client.query<BookingRow>(
        `INSERT INTO bookings (
           id, booking_reference, room_id, guest_name, guest_email, guest_phone,
           check_in_date, check_out_date, guests_count, total_amount, status, special_requests
         )
         VALUES ($1, $2, $3, $4, $5, $6, $7::date, $8::date, $9, $10, $11, $12)
         RETURNING *`,
        [
          randomUUID(),
          bookingReference,
          room.id,
          payload.guestName,
          payload.guestEmail,
          payload.guestPhone,
          payload.checkInDate,
          payload.checkOutDate,
          guestsCount,
          nights * room.pricePerNight,
          BOOKING_STATUS.CONFIRMED,
          payload.specialRequests ?? null,
        ]
      );

      await client.query('COMMIT');
      return mapBooking(result.rows[0]);
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  },
};
