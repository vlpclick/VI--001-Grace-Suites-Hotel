import { beforeEach, describe, expect, it, vi } from 'vitest';

const {
  getDatabasePoolMock,
  getRoomByIdMock,
  clientQueryMock,
  releaseMock,
} = vi.hoisted(() => ({
  getDatabasePoolMock: vi.fn(),
  getRoomByIdMock: vi.fn(),
  clientQueryMock: vi.fn(),
  releaseMock: vi.fn(),
}));

vi.mock('../../src/config/database', () => ({
  getDatabasePool: getDatabasePoolMock,
}));

vi.mock('../../src/services/room.service', () => ({
  roomService: { getRoomById: getRoomByIdMock },
}));

import { bookingService } from '../../src/services/booking.service';

describe('booking creation', () => {
  beforeEach(() => {
    clientQueryMock.mockReset();
    releaseMock.mockReset();
    getRoomByIdMock.mockResolvedValue({
      id: 'room_deluxe_101',
      isAvailable: true,
      maxGuests: 2,
      pricePerNight: 240,
    });
    clientQueryMock.mockImplementation((query: string) => {
      if (query.includes('SELECT 1')) {
        return Promise.resolve({ rowCount: 1, rows: [{}] });
      }
      return Promise.resolve({ rowCount: 0, rows: [] });
    });
    getDatabasePoolMock.mockReturnValue({
      connect: () =>
        Promise.resolve({ query: clientQueryMock, release: releaseMock }),
    });
  });

  it('rejects overlapping reservations and rolls back the transaction', async () => {
    await expect(
      bookingService.createBooking({
        roomId: 'room_deluxe_101',
        guestName: 'Test Guest',
        guestEmail: 'guest@example.com',
        guestPhone: '+1 555 0100',
        checkInDate: '2027-04-10',
        checkOutDate: '2027-04-12',
      })
    ).rejects.toMatchObject({ statusCode: 409 });

    expect(clientQueryMock).not.toHaveBeenCalledWith(
      expect.stringContaining('INSERT INTO bookings'),
      expect.anything()
    );
    expect(clientQueryMock).toHaveBeenCalledWith('ROLLBACK');
    expect(releaseMock).toHaveBeenCalledOnce();
  });
});
