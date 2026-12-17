import { getDatabasePool } from '../config/database';
import { RoomType } from '../constants/roomTypes';
import { Room } from '../models/room.model';
import { ApiError } from '../utils/ApiError';

export interface DbRoomRow {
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
}

export interface RoomResponse extends Room {
  singleRate: number;
  doubleRate: number;
  inventoryCount: number;
  isActive: boolean;
  availableCount?: number;
}

export interface AdminRateRecord {
  suite: string;
  singleRate: number;
  doubleRate: number;
  units: number;
  active: boolean;
}

function mapRoom(row: DbRoomRow, guestsCount?: number, availableCount?: number): RoomResponse {
  const pricePerNight = guestsCount === 2 ? row.doubleRate : row.singleRate;
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    type: row.type as RoomType,
    description: row.description,
    pricePerNight,
    singleRate: row.singleRate,
    doubleRate: row.doubleRate,
    maxGuests: row.maxGuests,
    inventoryCount: row.inventoryCount,
    sizeSqFt: row.sizeSqFt,
    amenities: row.amenities ?? [],
    images: row.images ?? [],
    isActive: row.isActive,
    isAvailable: availableCount !== undefined ? availableCount > 0 : row.isActive && row.inventoryCount > 0,
    ...(availableCount !== undefined ? { availableCount } : {}),
  };
}

export const roomService = {
  async listRooms(includeInactive = false): Promise<RoomResponse[]> {
    const query = includeInactive
      ? `SELECT id, slug, name, type, description, "singleRate", "doubleRate", "maxGuests", "inventoryCount", "sizeSqFt", amenities, images, "isActive"
         FROM "rooms"
         ORDER BY "singleRate" ASC`
      : `SELECT id, slug, name, type, description, "singleRate", "doubleRate", "maxGuests", "inventoryCount", "sizeSqFt", amenities, images, "isActive"
         FROM "rooms"
         WHERE "isActive" = true
         ORDER BY "singleRate" ASC`;

    const result = await getDatabasePool().query<DbRoomRow>(query);
    return result.rows.map((row) => mapRoom(row));
  },

  async listRates(): Promise<AdminRateRecord[]> {
    const rooms = await this.listRooms(true);
    return rooms.map((room) => ({
      suite: room.name,
      singleRate: room.singleRate,
      doubleRate: room.doubleRate,
      units: room.inventoryCount,
      active: room.isActive,
    }));
  },

  async getRoomBySlug(slug: string): Promise<RoomResponse | undefined> {
    const result = await getDatabasePool().query<DbRoomRow>(
      `SELECT id, slug, name, type, description, "singleRate", "doubleRate", "maxGuests", "inventoryCount", "sizeSqFt", amenities, images, "isActive"
       FROM "rooms"
       WHERE slug = $1 AND "isActive" = true
       LIMIT 1`,
      [slug],
    );
    return result.rows[0] ? mapRoom(result.rows[0]) : undefined;
  },

  async getRoomById(identifier: string): Promise<RoomResponse | undefined> {
    const result = await getDatabasePool().query<DbRoomRow>(
      `SELECT id, slug, name, type, description, "singleRate", "doubleRate", "maxGuests", "inventoryCount", "sizeSqFt", amenities, images, "isActive"
       FROM "rooms"
       WHERE (id = $1 OR slug = $1 OR name = $1) AND "isActive" = true
       LIMIT 1`,
      [identifier],
    );
    return result.rows[0] ? mapRoom(result.rows[0]) : undefined;
  },

  async findAvailableRooms(
    checkInDate: string,
    checkOutDate: string,
    guestsCount: number,
  ): Promise<RoomResponse[]> {
    const pool = getDatabasePool();
    const roomsResult = await pool.query<DbRoomRow>(
      `SELECT id, slug, name, type, description, "singleRate", "doubleRate", "maxGuests", "inventoryCount", "sizeSqFt", amenities, images, "isActive"
       FROM "rooms"
       WHERE "isActive" = true AND "maxGuests" >= $1 AND "inventoryCount" > 0
       ORDER BY "singleRate" ASC`,
      [guestsCount],
    );

    const candidateRooms = roomsResult.rows;
    if (candidateRooms.length === 0) {
      return [];
    }

    const countsResult = await pool.query<{ roomId: string; reserved: string }>(
      `SELECT "roomId", COUNT(*)::text AS reserved
       FROM "bookings"
       WHERE "roomId" = ANY($1::text[])
         AND status <> 'CANCELLED'
         AND "checkInDate" < $3::date
         AND "checkOutDate" > $2::date
       GROUP BY "roomId"`,
      [candidateRooms.map((room) => room.id), checkInDate, checkOutDate],
    );

    const reservedByRoom = new Map(
      countsResult.rows.map((row) => [row.roomId, Number(row.reserved)]),
    );

    return candidateRooms
      .map((room) => {
        const reserved = reservedByRoom.get(room.id) ?? 0;
        const availableCount = Math.max(0, room.inventoryCount - reserved);
        return availableCount > 0 ? mapRoom(room, guestsCount, availableCount) : null;
      })
      .filter((room): room is RoomResponse => room !== null);
  },

  async updateRates(next: AdminRateRecord[]): Promise<AdminRateRecord[]> {
    if (!Array.isArray(next) || next.length === 0 || next.length > 100) {
      throw new ApiError(400, 'Invalid room list.');
    }

    const existingRates = await this.listRates();
    const existingSet = new Set(existingRates.map((r) => r.suite));
    const seen = new Set<string>();
    const clean: AdminRateRecord[] = [];

    for (const r of next) {
      const suite = typeof r?.suite === 'string' ? r.suite.trim() : '';
      const normalized = suite.toLowerCase();
      if (!suite || suite.length > 80 || /[\u0000-\u001f]/.test(suite)) {
        throw new ApiError(400, 'Invalid room name.');
      }
      if (seen.has(normalized)) {
        throw new ApiError(400, 'Room names must be unique.');
      }
      if (!existingSet.has(suite)) {
        throw new ApiError(400, 'Only configured room categories can be edited.');
      }
      if (
        !Number.isSafeInteger(r.singleRate) ||
        r.singleRate < 0 ||
        r.singleRate > 1_000_000 ||
        !Number.isSafeInteger(r.doubleRate) ||
        r.doubleRate < 0 ||
        r.doubleRate > 1_000_000 ||
        !Number.isSafeInteger(r.units) ||
        r.units < 0 ||
        r.units > 500 ||
        typeof r.active !== 'boolean'
      ) {
        throw new ApiError(400, 'Rates and room inventory must be valid non-negative whole numbers.');
      }

      seen.add(normalized);
      clean.push({
        suite,
        singleRate: r.singleRate,
        doubleRate: r.doubleRate,
        units: r.units,
        active: r.active,
      });
    }

    const client = await getDatabasePool().connect();
    try {
      await client.query('BEGIN');
      for (const rate of clean) {
        await client.query(
          `UPDATE "rooms"
           SET "singleRate" = $2,
               "doubleRate" = $3,
               "inventoryCount" = $4,
               "isActive" = $5,
               "updatedAt" = NOW()
           WHERE name = $1`,
          [rate.suite, rate.singleRate, rate.doubleRate, rate.units, rate.active],
        );
      }
      await client.query('COMMIT');
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }

    return this.listRates();
  },
};
