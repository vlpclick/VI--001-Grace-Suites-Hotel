import { ROOM_TYPES } from '../constants/roomTypes';
import { BOOKING_STATUS } from '../constants/bookingStatus';
import { getDatabasePool } from '../config/database';
import { Room } from '../models/room.model';

const SAMPLE_ROOMS: Room[] = [
  {
    id: 'room_deluxe_101',
    slug: 'grace-deluxe-king',
    name: 'Grace Deluxe King',
    type: ROOM_TYPES.DELUXE,
    description: 'Warm, sunlit sanctuary with plush king bedding and city skyline views.',
    pricePerNight: 240,
    maxGuests: 2,
    sizeSqFt: 420,
    amenities: ['King Bed', 'High-Speed Wi-Fi', 'Rain Shower', '24/7 Room Service'],
    images: ['/images/rooms/deluxe-king.jpg'],
    isAvailable: true,
  },
  {
    id: 'room_exec_201',
    slug: 'grace-executive-suite',
    name: 'Grace Executive Suite',
    type: ROOM_TYPES.EXECUTIVE_SUITE,
    description: 'Spacious suite featuring a private lounge, dining nook, and soaking tub.',
    pricePerNight: 410,
    maxGuests: 3,
    sizeSqFt: 680,
    amenities: ['King Bed', 'Private Lounge', 'Soaking Tub', 'Complimentary Breakfast'],
    images: ['/images/rooms/executive-suite.jpg'],
    isAvailable: true,
  },
];

export const roomService = {
  async listRooms(): Promise<Room[]> {
    return SAMPLE_ROOMS;
  },

  async getRoomBySlug(slug: string): Promise<Room | undefined> {
    return SAMPLE_ROOMS.find((room) => room.slug === slug);
  },

  async getRoomById(id: string): Promise<Room | undefined> {
    return SAMPLE_ROOMS.find((room) => room.id === id);
  },

  async findAvailableRooms(
    checkInDate: string,
    checkOutDate: string,
    guestsCount: number
  ): Promise<Room[]> {
    const candidateRooms = SAMPLE_ROOMS.filter(
      (room) => room.isAvailable && room.maxGuests >= guestsCount
    );
    if (candidateRooms.length === 0) {
      return [];
    }

    const result = await getDatabasePool().query<{ room_id: string }>(
      `SELECT DISTINCT room_id
       FROM bookings
       WHERE room_id = ANY($1::varchar[])
         AND status <> $4
         AND check_in_date < $3::date
         AND check_out_date > $2::date`,
      [
        candidateRooms.map((room) => room.id),
        checkInDate,
        checkOutDate,
        BOOKING_STATUS.CANCELLED,
      ]
    );
    const unavailableRoomIds = new Set(result.rows.map((row) => row.room_id));

    return candidateRooms.filter((room) => !unavailableRoomIds.has(room.id));
  },
};
