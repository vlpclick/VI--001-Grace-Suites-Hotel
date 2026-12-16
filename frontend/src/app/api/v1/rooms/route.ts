import { apiError, apiSuccess } from '@/lib/api-response';
import { prisma } from '@/lib/prisma';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

function toRoomResponse(room: {
  id: string;
  slug: string;
  name: string;
  type: string;
  description: string;
  singleRate: number;
  doubleRate: number;
  maxGuests: number;
  inventoryCount: number;
  sizeSqFt: number;
  amenities: string[];
  images: string[];
  isActive: boolean;
}) {
  return {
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
    isAvailable: room.isActive && room.inventoryCount > 0,
  };
}

export async function GET() {
  try {
    const rooms = await prisma.room.findMany({
      where: { isActive: true },
      orderBy: { singleRate: 'asc' },
    });
    return apiSuccess(rooms.map(toRoomResponse), 'Rooms fetched successfully');
  } catch (error) {
    return apiError(error, 'ROOMS_GET');
  }
}
