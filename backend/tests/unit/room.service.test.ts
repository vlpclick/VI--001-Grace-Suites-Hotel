import { beforeEach, describe, expect, it, vi } from 'vitest';

const { getDatabasePoolMock, queryMock } = vi.hoisted(() => ({
  getDatabasePoolMock: vi.fn(),
  queryMock: vi.fn(),
}));

vi.mock('../../src/config/database', () => ({
  getDatabasePool: getDatabasePoolMock,
}));

import { roomService } from '../../src/services/room.service';

describe('room availability', () => {
  beforeEach(() => {
    queryMock.mockReset();
    getDatabasePoolMock.mockReturnValue({ query: queryMock });
  });

  it('returns rooms with remaining inventory and occupancy-matched price', async () => {
    queryMock
      .mockResolvedValueOnce({
        rows: [
          {
            id: 'room_deluxe',
            slug: 'deluxe-room',
            name: 'Deluxe Room',
            type: 'deluxe',
            description: 'Deluxe room',
            singleRate: 3500,
            doubleRate: 4000,
            maxGuests: 2,
            inventoryCount: 2,
            sizeSqFt: 300,
            amenities: [],
            images: [],
            isActive: true,
          },
          {
            id: 'room_exec',
            slug: 'executive-premium-room',
            name: 'Executive Premium Room',
            type: 'executive_premium',
            description: 'Executive room',
            singleRate: 5500,
            doubleRate: 6500,
            maxGuests: 2,
            inventoryCount: 1,
            sizeSqFt: 450,
            amenities: [],
            images: [],
            isActive: true,
          },
        ],
      })
      .mockResolvedValueOnce({
        rows: [
          { roomId: 'room_deluxe', reserved: '1' },
          { roomId: 'room_exec', reserved: '1' },
        ],
      });

    const rooms = await roomService.findAvailableRooms('2027-04-10', '2027-04-12', 2);

    expect(rooms).toHaveLength(1);
    expect(rooms[0]).toMatchObject({
      id: 'room_deluxe',
      pricePerNight: 4000,
      availableCount: 1,
      isAvailable: true,
    });
  });

  it('does not query bookings when no candidate rooms match', async () => {
    queryMock.mockResolvedValueOnce({ rows: [] });

    const rooms = await roomService.findAvailableRooms('2027-04-10', '2027-04-12', 4);

    expect(rooms).toEqual([]);
    expect(queryMock).toHaveBeenCalledTimes(1);
  });
});
