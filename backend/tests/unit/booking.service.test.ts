import { beforeEach, describe, expect, it, vi } from 'vitest';

const { getDatabasePoolMock, clientQueryMock, releaseMock } = vi.hoisted(() => ({
  getDatabasePoolMock: vi.fn(),
  clientQueryMock: vi.fn(),
  releaseMock: vi.fn(),
}));

vi.mock('../../src/config/database', () => ({
  getDatabasePool: getDatabasePoolMock,
}));

import { bookingService } from '../../src/services/booking.service';

describe('bookingService', () => {
  beforeEach(() => {
    clientQueryMock.mockReset();
    releaseMock.mockReset();
    getDatabasePoolMock.mockReturnValue({
      connect: () => Promise.resolve({ query: clientQueryMock, release: releaseMock }),
    });
  });

  it('rejects overlapping reservations when inventory is exhausted and rolls back', async () => {
    clientQueryMock.mockImplementation((query: string) => {
      if (query.includes('FROM "rooms"')) {
        return Promise.resolve({
          rows: [
            {
              id: 'room_deluxe',
              slug: 'deluxe-room',
              name: 'Deluxe Room',
              singleRate: 3500,
              doubleRate: 4000,
              maxGuests: 2,
              inventoryCount: 2,
              isActive: true,
            },
          ],
        });
      }
      if (query.includes('COUNT(*)')) {
        return Promise.resolve({ rows: [{ reserved: '2' }] });
      }
      return Promise.resolve({ rowCount: 0, rows: [] });
    });

    await expect(
      bookingService.createBooking({
        suite: 'Deluxe Room',
        guestName: 'Test Guest',
        guestEmail: 'guest@example.com',
        guestPhone: '+91 98765 43210',
        checkIn: '2027-04-10',
        checkOut: '2027-04-12',
        guests: 2,
        paymentMethod: 'PAY_AT_HOTEL',
      }),
    ).rejects.toMatchObject({ statusCode: 409 });

    expect(clientQueryMock).not.toHaveBeenCalledWith(
      expect.stringContaining('INSERT INTO "bookings"'),
      expect.anything(),
    );
    expect(clientQueryMock).toHaveBeenCalledWith('ROLLBACK');
    expect(releaseMock).toHaveBeenCalledOnce();
  });

  it('prevents confirming a cancelled reservation when no inventory remains', async () => {
    clientQueryMock.mockImplementation((query: string) => {
      if (query.includes('COUNT(*)')) {
        return Promise.resolve({ rows: [{ reserved: '1' }] });
      }
      if (query.includes('FROM "bookings"')) {
        return Promise.resolve({
          rows: [
            {
              id: 'bkg_1',
              reference: 'GS-ABC123',
              roomId: 'room_deluxe',
              status: 'CANCELLED',
              checkInDate: '2027-04-10',
              checkOutDate: '2027-04-12',
            },
          ],
        });
      }
      if (query.includes('FROM "rooms"')) {
        return Promise.resolve({
          rows: [
            {
              id: 'room_deluxe',
              slug: 'deluxe-room',
              name: 'Deluxe Room',
              singleRate: 3500,
              doubleRate: 4000,
              maxGuests: 2,
              inventoryCount: 1,
              isActive: true,
            },
          ],
        });
      }
      return Promise.resolve({ rowCount: 0, rows: [] });
    });

    await expect(
      bookingService.updateReservationStatus('GS-ABC123', 'confirmed'),
    ).rejects.toMatchObject({ statusCode: 409 });

    expect(clientQueryMock).toHaveBeenCalledWith('ROLLBACK');
    expect(releaseMock).toHaveBeenCalledOnce();
  });
});
