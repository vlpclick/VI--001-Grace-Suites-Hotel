import 'server-only';
import { prisma } from '@/lib/prisma';
import { createSuiteList } from '@/components/suites/suites-data';

export async function getSuiteCatalog() {
  const rates = await prisma.room.findMany({
    select: {
      name: true,
      singleRate: true,
      doubleRate: true,
      isActive: true,
    },
  });

  return createSuiteList(rates);
}
