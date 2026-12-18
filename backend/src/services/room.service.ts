import { randomUUID } from 'node:crypto';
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
  id?: string;
  slug?: string;
  suite: string;
  singleRate: number;
  doubleRate: number;
  units: number;
  active: boolean;
  description?: string;
  image?: string;
  images?: string[];
}

export interface CatalogSyncItem {
  slug: string;
  name: string;
  type: string;
  description: string;
  singleRate: number;
  doubleRate: number;
  maxGuests?: number;
  sizeSqFt?: number;
  amenities?: string[];
  images?: string[];
}

function isValidImagePath(value: unknown): value is string {
  if (typeof value !== 'string') return false;
  const trimmed = value.trim();
  if (!trimmed || trimmed.length > 300) return false;
  return (
    trimmed.startsWith('/images/') ||
    trimmed.startsWith('https://') ||
    trimmed.startsWith('http://')
  );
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
      id: room.id,
      slug: room.slug,
      suite: room.name,
      singleRate: room.singleRate,
      doubleRate: room.doubleRate,
      units: room.inventoryCount,
      active: room.isActive,
      description: room.description,
      image: room.images[0] ?? '/images/gallery/684714058.jpg',
      images: room.images,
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
    const existingByName = new Map(existingRates.map((r) => [r.suite, r]));
    const seen = new Set<string>();
    const clean: Array<AdminRateRecord & { nextImages: string[]; nextDescription: string }> = [];

    for (const r of next) {
      const suite = typeof r?.suite === 'string' ? r.suite.trim() : '';
      const normalized = suite.toLowerCase();
      if (!suite || suite.length > 80 || /[\u0000-\u001f]/.test(suite)) {
        throw new ApiError(400, 'Invalid room name.');
      }
      if (seen.has(normalized)) {
        throw new ApiError(400, 'Room names must be unique.');
      }
      const existing = existingByName.get(suite);
      if (!existing) {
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

      const nextDescription =
        typeof r.description === 'string'
          ? r.description.trim().slice(0, 1000)
          : (existing.description ?? '');

      let nextImages = existing.images ?? [];
      if (r.image !== undefined) {
        if (!isValidImagePath(r.image)) {
          throw new ApiError(400, 'Image URL must start with /images/ or https://.');
        }
        const trimmedImg = r.image.trim();
        const rest = nextImages.filter((img) => img !== trimmedImg);
        nextImages = [trimmedImg, ...rest];
      }

      seen.add(normalized);
      clean.push({
        suite,
        singleRate: r.singleRate,
        doubleRate: r.doubleRate,
        units: r.units,
        active: r.active,
        nextDescription,
        nextImages,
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
               description = $6,
               images = $7,
               "updatedAt" = NOW()
           WHERE name = $1`,
          [
            rate.suite,
            rate.singleRate,
            rate.doubleRate,
            rate.units,
            rate.active,
            rate.nextDescription,
            rate.nextImages,
          ],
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

  async syncCatalog(items: CatalogSyncItem[]): Promise<AdminRateRecord[]> {
    if (!Array.isArray(items) || items.length === 0 || items.length > 20) {
      throw new ApiError(400, 'Provide a valid room catalog.');
    }

    const client = await getDatabasePool().connect();
    try {
      await client.query('BEGIN');

      const keptSlugs: string[] = [];
      for (const item of items) {
        const slug = String(item.slug ?? '').trim();
        const name = String(item.name ?? '').trim();
        if (!slug || !name) {
          throw new ApiError(400, 'Each catalog room must include slug and name.');
        }
        keptSlugs.push(slug);

        const existingRes = await client.query<{ id: string }>(
          'SELECT id FROM "rooms" WHERE slug = $1 OR name = $2 LIMIT 1',
          [slug, name],
        );
        const existingId = existingRes.rows[0]?.id;

        if (existingId) {
          await client.query(
            `UPDATE "rooms"
             SET slug = $2,
                 name = $3,
                 type = $4,
                 description = $5,
                 "singleRate" = $6,
                 "doubleRate" = $7,
                 "maxGuests" = $8,
                 "sizeSqFt" = $9,
                 amenities = $10,
                 images = $11,
                 "isActive" = true,
                 "updatedAt" = NOW()
             WHERE id = $1`,
            [
              existingId,
              slug,
              name,
              item.type,
              item.description,
              item.singleRate,
              item.doubleRate,
              item.maxGuests ?? 2,
              item.sizeSqFt ?? 0,
              item.amenities ?? [],
              item.images ?? [],
            ],
          );
        } else {
          await client.query(
            `INSERT INTO "rooms" (
               id, slug, name, type, description, "singleRate", "doubleRate",
               "maxGuests", "inventoryCount", "sizeSqFt", amenities, images, "isActive",
               "createdAt", "updatedAt"
             )
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8, 0, $9, $10, $11, true, NOW(), NOW())`,
            [
              randomUUID(),
              slug,
              name,
              item.type,
              item.description,
              item.singleRate,
              item.doubleRate,
              item.maxGuests ?? 2,
              item.sizeSqFt ?? 0,
              item.amenities ?? [],
              item.images ?? [],
            ],
          );
        }
      }

      // Remove unreferenced legacy rooms; deactivate any legacy room that already has bookings.
      const legacyRes = await client.query<{ id: string; bookingCount: string }>(
        `SELECT r.id, COUNT(b.id)::text AS "bookingCount"
         FROM "rooms" r
         LEFT JOIN "bookings" b ON b."roomId" = r.id
         WHERE NOT (r.slug = ANY($1::text[]))
         GROUP BY r.id`,
        [keptSlugs],
      );

      for (const legacy of legacyRes.rows) {
        if (Number(legacy.bookingCount) === 0) {
          await client.query('DELETE FROM "rooms" WHERE id = $1', [legacy.id]);
        } else {
          await client.query(
            'UPDATE "rooms" SET "isActive" = false, "updatedAt" = NOW() WHERE id = $1',
            [legacy.id],
          );
        }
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
