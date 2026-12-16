import { apiError, apiFailure, apiSuccess } from '@/lib/api-response';
import { prisma } from '@/lib/prisma';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ slug: string }> },
) {
  try {
    const { slug } = await params;
    const room = await prisma.room.findUnique({ where: { slug, isActive: true } });
    if (!room) return apiFailure('Room not found.', 404);

    return apiSuccess(
      {
        id: room.id,
        slug: room.slug,
        name: room.name,
        type: room.type,
        description: room.description,
        pricePerNight: room.singleRate,
        singleRate: room.singleRate,
        doubleRate: room.doubleRate,
        maxGuests: room.maxGuests,
        inventoryCount: room.inventoryCount,
        sizeSqFt: room.sizeSqFt,
        amenities: room.amenities,
        images: room.images,
        isAvailable: room.inventoryCount > 0,
      },
      'Room fetched successfully',
    );
  } catch (error) {
    return apiError(error, 'ROOM_GET');
  }
}
