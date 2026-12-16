import {
  PaymentMethod as PrismaPaymentMethod,
  PaymentStatus,
  ReservationStatus as PrismaReservationStatus,
  type Prisma,
} from '@prisma/client';
import { randomUUID } from 'node:crypto';
import { hotelToday, nightsBetween } from '@/components/reservation/policy';
import { isPaymentMethod, type PaymentMethod } from '@/lib/payment-methods';
import { prisma } from '@/lib/prisma';
import type { Reservation, ReservationStatus } from '@/components/reservation/types';

type StoredBooking = Prisma.BookingGetPayload<{
  include: { room: true; payment: true };
}>;

const paymentMethodToPrisma: Record<PaymentMethod, PrismaPaymentMethod> = {
  PAY_AT_HOTEL: PrismaPaymentMethod.PAY_AT_HOTEL,
  PHONEPE: PrismaPaymentMethod.PHONEPE,
  GOOGLE_PAY: PrismaPaymentMethod.GOOGLE_PAY,
  PAYTM: PrismaPaymentMethod.PAYTM,
  UPI: PrismaPaymentMethod.UPI,
  CREDIT_CARD: PrismaPaymentMethod.CREDIT_CARD,
  DEBIT_CARD: PrismaPaymentMethod.DEBIT_CARD,
  BANK_TRANSFER: PrismaPaymentMethod.BANK_TRANSFER,
  ONLINE_GATEWAY: PrismaPaymentMethod.ONLINE_GATEWAY,
  OTHER: PrismaPaymentMethod.OTHER,
};

const paymentMethodFromPrisma: Record<PrismaPaymentMethod, PaymentMethod> = {
  [PrismaPaymentMethod.PAY_AT_HOTEL]: 'PAY_AT_HOTEL',
  [PrismaPaymentMethod.PHONEPE]: 'PHONEPE',
  [PrismaPaymentMethod.GOOGLE_PAY]: 'GOOGLE_PAY',
  [PrismaPaymentMethod.PAYTM]: 'PAYTM',
  [PrismaPaymentMethod.UPI]: 'UPI',
  [PrismaPaymentMethod.CREDIT_CARD]: 'CREDIT_CARD',
  [PrismaPaymentMethod.DEBIT_CARD]: 'DEBIT_CARD',
  [PrismaPaymentMethod.BANK_TRANSFER]: 'BANK_TRANSFER',
  [PrismaPaymentMethod.ONLINE_GATEWAY]: 'ONLINE_GATEWAY',
  [PrismaPaymentMethod.OTHER]: 'OTHER',
};

const statusToPrisma: Record<ReservationStatus, PrismaReservationStatus> = {
  requested: PrismaReservationStatus.REQUESTED,
  confirmed: PrismaReservationStatus.CONFIRMED,
  cancelled: PrismaReservationStatus.CANCELLED,
};

const statusFromPrisma: Record<PrismaReservationStatus, ReservationStatus> = {
  [PrismaReservationStatus.REQUESTED]: 'requested',
  [PrismaReservationStatus.CONFIRMED]: 'confirmed',
  [PrismaReservationStatus.CANCELLED]: 'cancelled',
};

export class ReservationStoreError extends Error {
  constructor(
    message: string,
    public readonly statusCode: number,
  ) {
    super(message);
    this.name = 'ReservationStoreError';
  }
}

function mapBooking(booking: StoredBooking): Reservation {
  return {
    reference: booking.reference,
    status: statusFromPrisma[booking.status],
    guestName: booking.guestName,
    guestEmail: booking.guestEmail,
    guestPhone: booking.guestPhone,
    checkIn: booking.checkInDate.toISOString().slice(0, 10),
    checkOut: booking.checkOutDate.toISOString().slice(0, 10),
    guests: booking.guestsCount,
    suite: booking.room.name,
    totalAmount: Number(booking.totalAmount),
    paymentMethod: paymentMethodFromPrisma[booking.payment?.method ?? PrismaPaymentMethod.PAY_AT_HOTEL],
    specialRequests: booking.specialRequests,
    createdAt: booking.createdAt.toISOString(),
    ...(booking.cancelledAt ? { cancelledAt: booking.cancelledAt.toISOString() } : {}),
    ...(booking.cancelReason ? { cancelReason: booking.cancelReason } : {}),
  };
}

function isValidDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

export async function createReservationRecord(input: {
  guestName: string;
  guestEmail: string;
  guestPhone: string;
  checkIn: string;
  checkOut: string;
  guests: number;
  suite: string;
  specialRequests: string;
  paymentMethod: PaymentMethod;
}): Promise<Reservation> {
  const guestName = input.guestName.trim().slice(0, 120);
  const guestEmail = input.guestEmail.trim().toLowerCase().slice(0, 200);
  const guestPhone = input.guestPhone.trim().slice(0, 30);
  const suite = input.suite.trim();
  const specialRequests = input.specialRequests.trim().slice(0, 1000);

  if (
    guestName.length < 2 ||
    !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(guestEmail) ||
    !guestPhone ||
    suite.length < 1 ||
    !isValidDate(input.checkIn) ||
    !isValidDate(input.checkOut) ||
    input.checkIn < hotelToday() ||
    input.checkOut <= input.checkIn
  ) {
    throw new ReservationStoreError('Please check your details and dates.', 400);
  }
  if (input.guests !== 1 && input.guests !== 2) {
    throw new ReservationStoreError('Choose a single or double occupancy rate.', 400);
  }
  if (!isPaymentMethod(input.paymentMethod)) {
    throw new ReservationStoreError('Choose a valid payment method.', 400);
  }

  const reference = `GS-${randomUUID().replace(/-/g, '').slice(0, 12).toUpperCase()}`;
  const checkInDate = new Date(`${input.checkIn}T00:00:00.000Z`);
  const checkOutDate = new Date(`${input.checkOut}T00:00:00.000Z`);

  return prisma.$transaction(async (tx) => {
    const room = await tx.room.findFirst({ where: { name: suite, isActive: true } });
    if (!room) {
      throw new ReservationStoreError('The selected room type is not available.', 404);
    }
    if (input.guests > room.maxGuests) {
      throw new ReservationStoreError('The selected room does not support that guest count.', 400);
    }

    await tx.$queryRaw`SELECT id FROM rooms WHERE id = ${room.id} FOR UPDATE`;

    const overlappingReservations = await tx.booking.count({
      where: {
        roomId: room.id,
        status: { not: PrismaReservationStatus.CANCELLED },
        checkInDate: { lt: checkOutDate },
        checkOutDate: { gt: checkInDate },
      },
    });
    if (overlappingReservations >= room.inventoryCount) {
      throw new ReservationStoreError('No rooms of this type are available for those dates.', 409);
    }

    const nights = nightsBetween(input.checkIn, input.checkOut);
    const nightlyRate = input.guests === 1 ? room.singleRate : room.doubleRate;
    const totalAmount = nightlyRate * nights;
    const booking = await tx.booking.create({
      data: {
        reference,
        roomId: room.id,
        guestName,
        guestEmail,
        guestPhone,
        checkInDate,
        checkOutDate,
        guestsCount: input.guests,
        totalAmount,
        status: PrismaReservationStatus.REQUESTED,
        specialRequests,
        payment: {
          create: {
            amount: totalAmount,
            currency: 'INR',
            method: paymentMethodToPrisma[input.paymentMethod],
            status: PaymentStatus.PENDING,
          },
        },
      },
      include: { room: true, payment: true },
    });

    return mapBooking(booking);
  });
}

export const store = {
  async get(reference: string): Promise<Reservation | null> {
    const booking = await prisma.booking.findUnique({
      where: { reference },
      include: { room: true, payment: true },
    });
    return booking ? mapBooking(booking) : null;
  },

  async save(reservation: Reservation): Promise<void> {
    await prisma.booking.update({
      where: { reference: reservation.reference },
      data: {
        status: statusToPrisma[reservation.status],
        cancelledAt: reservation.cancelledAt ? new Date(reservation.cancelledAt) : null,
        cancelReason: reservation.cancelReason ?? null,
      },
    });
  },

  async list(): Promise<Reservation[]> {
    const bookings = await prisma.booking.findMany({
      include: { room: true, payment: true },
      orderBy: { createdAt: 'desc' },
    });
    return bookings.map(mapBooking);
  },

  async exists(reference: string): Promise<boolean> {
    return (await prisma.booking.count({ where: { reference } })) > 0;
  },
};
