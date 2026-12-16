import { apiError, apiSuccess } from '@/lib/api-response';
import { prisma } from '@/lib/prisma';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    await prisma.$queryRaw`SELECT 1`;
    return apiSuccess({ database: 'connected' }, 'API is healthy');
  } catch (error) {
    return apiError(error, 'HEALTH_GET');
  }
}
