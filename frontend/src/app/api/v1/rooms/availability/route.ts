import { ReservationStatus } from '@prisma/client';
import { apiError, apiFailure, apiSuccess } from '@/lib/api-response';
import { prisma } from '@/lib/prisma';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

function isDateOnly(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const checkInDate = params.get('checkInDate') ?? '';
  const checkOutDate = params.get('checkOutDate') ?? '';
  const guestsCount = Number(params.get('guestsCount') ?? '1');

  if (
    !isDateOnly(checkInDate) ||
    !isDateOnly(checkOutDate) ||
    checkOutDate <= checkInDate ||
    !Number.isSafeInteger(guestsCount) ||
    guestsCount < 1 ||
    guestsCount > 2
  ) {
    return apiFailure('Provide valid dates and a guest count of 1 or 2.', 400);
  }

  try {
    const start = new Date(`${checkInDate}T00:00:00.000Z`);
    const end = new Date(`${checkOutDate}T00:00:00.000Z`);
    const rooms = await prisma.room.findMany({
      where: { isActive: true, maxGuests: { gte: guestsCount }, inventoryCount: { gt: 0 } },
      orderBy: { singleRate: 'asc' },
    });

    const availableRooms = await Promise.all(
      rooms.map(async (room) => {
        const reserved = await prisma.booking.count({
          where: {
            roomId: room.id,
            status: { not: ReservationStatus.CANCELLED },
            checkInDate: { lt: end },
            checkOutDate: { gt: start },
          },
        });
        const availableCount = Math.max(0, room.inventoryCount - reserved);
        const rate = guestsCount === 1 ? room.singleRate : room.doubleRate;
        if (availableCount === 0) return null;
        return {
          id: room.id,
          slug: room.slug,
          name: room.name,
          type: room.type,
          description: room.description,
          pricePerNight: rate,
          singleRate: room.singleRate,
          doubleRate: room.doubleRate,
          maxGuests: room.maxGuests,
          availableCount,
          sizeSqFt: room.sizeSqFt,
          amenities: room.amenities,
          images: room.images,
          isAvailable: true,
        };
      }),
    );

    return apiSuccess(
      availableRooms.filter((room) => room !== null),
      'Available rooms fetched successfully',
    );
  } catch (error) {
    return apiError(error, 'ROOM_AVAILABILITY_GET');
  }
}
