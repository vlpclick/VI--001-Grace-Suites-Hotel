import { apiError, apiFailure, apiSuccess } from '@/lib/api-response';
import { prisma } from '@/lib/prisma';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const hotel = await prisma.hotelInfo.findUnique({ where: { id: 'main' } });
    if (!hotel) {
      return apiFailure('Hotel information is not configured.', 404);
    }

    return apiSuccess(hotel, 'Hotel information fetched successfully');
  } catch (error) {
    return apiError(error, 'HOTEL_GET');
  }
}
