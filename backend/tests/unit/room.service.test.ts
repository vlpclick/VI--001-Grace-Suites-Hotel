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

  it('returns rooms that fit the party and have no overlapping booking', async () => {
    queryMock.mockResolvedValue({ rows: [{ room_id: 'room_deluxe_101' }] });

    const rooms = await roomService.findAvailableRooms(
      '2027-04-10',
      '2027-04-12',
      2
    );

    expect(rooms.map((room) => room.id)).toEqual(['room_exec_201']);
    expect(queryMock).toHaveBeenCalledWith(
      expect.stringContaining('check_in_date < $3::date'),
      [
        ['room_deluxe_101', 'room_exec_201'],
        '2027-04-10',
        '2027-04-12',
        'cancelled',
      ]
    );
  });

  it('does not query the database when no room can fit the party', async () => {
    const rooms = await roomService.findAvailableRooms(
      '2027-04-10',
      '2027-04-12',
      4
    );

    expect(rooms).toEqual([]);
    expect(queryMock).not.toHaveBeenCalled();
  });
});
