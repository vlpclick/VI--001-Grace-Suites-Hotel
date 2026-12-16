import { prisma } from '@/lib/prisma';

export type Rate = {
  suite: string;
  singleRate: number;
  doubleRate: number;
  units: number;
  active: boolean;
};

export const ratesStore = {
  async list(): Promise<Rate[]> {
    const rooms = await prisma.room.findMany({ orderBy: { singleRate: 'asc' } });
    return rooms.map((room) => ({
      suite: room.name,
      singleRate: room.singleRate,
      doubleRate: room.doubleRate,
      units: room.inventoryCount,
      active: room.isActive,
    }));
  },

  async saveAll(next: Rate[]) {
    await prisma.$transaction(
      next.map((rate) =>
        prisma.room.update({
          where: { name: rate.suite },
          data: {
            singleRate: rate.singleRate,
            doubleRate: rate.doubleRate,
            inventoryCount: rate.units,
            isActive: rate.active,
          },
        }),
      ),
    );
  },
};
