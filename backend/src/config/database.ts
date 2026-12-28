import { randomUUID } from 'node:crypto';
import { Pool } from 'pg';
import { DEFAULT_ROOMS } from '../constants/defaultRooms';
import { hashPassword } from '../utils/password';
import { env } from './env';
import { logger } from './logger';

let pool: Pool | undefined;

function shouldUseSsl(connectionString: string): boolean {
  return /(?:[?&])sslmode=(?:require|verify-full|verify-ca)(?:&|$)/i.test(connectionString)
    || connectionString.includes('ssl=true');
}

function useExplicitSslVerification(connectionString: string): string {
  const url = new URL(connectionString);
  const sslMode = url.searchParams.get('sslmode')?.toLowerCase();
  if (!sslMode || !['require', 'prefer', 'verify-ca'].includes(sslMode)) {
    return connectionString;
  }

  url.searchParams.set('sslmode', 'verify-full');
  return url.toString();
}

async function ensureSchemaAndDefaults(databasePool: Pool): Promise<void> {
  const emailVerificationColumn = await databasePool.query<{ exists: boolean }>(
    `SELECT EXISTS (
       SELECT 1
       FROM information_schema.columns
       WHERE table_schema = current_schema()
         AND table_name = 'users'
         AND column_name = 'emailVerifiedAt'
     ) AS exists`,
  );
  const shouldVerifyExistingUsers = !emailVerificationColumn.rows[0]?.exists;

  await databasePool.query(`
    DO $$ BEGIN
      CREATE TYPE "user_role" AS ENUM ('GUEST', 'STAFF', 'ADMIN');
    EXCEPTION WHEN duplicate_object THEN NULL; END $$;

    DO $$ BEGIN
      CREATE TYPE "reservation_status" AS ENUM ('REQUESTED', 'CONFIRMED', 'CANCELLED');
    EXCEPTION WHEN duplicate_object THEN NULL; END $$;

    DO $$ BEGIN
      CREATE TYPE "payment_method" AS ENUM (
        'PAY_AT_HOTEL', 'PHONEPE', 'GOOGLE_PAY', 'PAYTM', 'UPI',
        'CREDIT_CARD', 'DEBIT_CARD', 'BANK_TRANSFER', 'ONLINE_GATEWAY', 'OTHER'
      );
    EXCEPTION WHEN duplicate_object THEN NULL; END $$;

    DO $$ BEGIN
      CREATE TYPE "payment_status" AS ENUM ('PENDING', 'PAID', 'FAILED', 'REFUNDED');
    EXCEPTION WHEN duplicate_object THEN NULL; END $$;

    CREATE TABLE IF NOT EXISTS "users" (
      "id" TEXT NOT NULL,
      "fullName" TEXT NOT NULL,
      "email" TEXT NOT NULL,
      "phone" TEXT,
      "passwordHash" TEXT,
      "emailVerifiedAt" TIMESTAMP(3),
      "role" "user_role" NOT NULL DEFAULT 'GUEST',
      "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
      "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
      CONSTRAINT "users_pkey" PRIMARY KEY ("id")
    );
    CREATE UNIQUE INDEX IF NOT EXISTS "users_email_key" ON "users"("email");
    CREATE INDEX IF NOT EXISTS "users_email_idx" ON "users"("email");
    ALTER TABLE "users" ADD COLUMN IF NOT EXISTS "emailVerifiedAt" TIMESTAMP(3);

    CREATE TABLE IF NOT EXISTS "auth_sessions" (
      "id" TEXT NOT NULL,
      "userId" TEXT NOT NULL,
      "tokenHash" TEXT NOT NULL,
      "expiresAt" TIMESTAMP(3) NOT NULL,
      "revokedAt" TIMESTAMP(3),
      "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
      "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
      CONSTRAINT "auth_sessions_pkey" PRIMARY KEY ("id"),
      CONSTRAINT "auth_sessions_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE
    );
    CREATE UNIQUE INDEX IF NOT EXISTS "auth_sessions_tokenHash_key" ON "auth_sessions"("tokenHash");
    CREATE INDEX IF NOT EXISTS "auth_sessions_userId_idx" ON "auth_sessions"("userId");

    CREATE TABLE IF NOT EXISTS "auth_tokens" (
      "id" TEXT NOT NULL,
      "userId" TEXT NOT NULL,
      "purpose" TEXT NOT NULL,
      "tokenHash" TEXT NOT NULL,
      "expiresAt" TIMESTAMP(3) NOT NULL,
      "usedAt" TIMESTAMP(3),
      "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
      CONSTRAINT "auth_tokens_pkey" PRIMARY KEY ("id"),
      CONSTRAINT "auth_tokens_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE
    );
    CREATE UNIQUE INDEX IF NOT EXISTS "auth_tokens_tokenHash_key" ON "auth_tokens"("tokenHash");
    CREATE INDEX IF NOT EXISTS "auth_tokens_userId_purpose_idx" ON "auth_tokens"("userId", "purpose");

    CREATE TABLE IF NOT EXISTS "rate_limits" (
      "key" TEXT NOT NULL,
      "windowStart" TIMESTAMP(3) NOT NULL,
      "count" INTEGER NOT NULL,
      "expiresAt" TIMESTAMP(3) NOT NULL,
      CONSTRAINT "rate_limits_pkey" PRIMARY KEY ("key", "windowStart")
    );
    CREATE INDEX IF NOT EXISTS "rate_limits_expiresAt_idx" ON "rate_limits"("expiresAt");

    CREATE TABLE IF NOT EXISTS "rooms" (
      "id" TEXT NOT NULL,
      "slug" TEXT NOT NULL,
      "name" TEXT NOT NULL,
      "type" TEXT NOT NULL,
      "description" TEXT NOT NULL,
      "singleRate" INTEGER NOT NULL,
      "doubleRate" INTEGER NOT NULL,
      "maxGuests" INTEGER NOT NULL DEFAULT 2,
      "inventoryCount" INTEGER NOT NULL DEFAULT 0,
      "sizeSqFt" INTEGER NOT NULL DEFAULT 0,
      "amenities" TEXT[] DEFAULT ARRAY[]::TEXT[],
      "images" TEXT[] DEFAULT ARRAY[]::TEXT[],
      "isActive" BOOLEAN NOT NULL DEFAULT true,
      "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
      "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
      CONSTRAINT "rooms_pkey" PRIMARY KEY ("id")
    );
    CREATE UNIQUE INDEX IF NOT EXISTS "rooms_slug_key" ON "rooms"("slug");
    CREATE UNIQUE INDEX IF NOT EXISTS "rooms_name_key" ON "rooms"("name");

    CREATE TABLE IF NOT EXISTS "bookings" (
      "id" TEXT NOT NULL,
      "reference" TEXT NOT NULL,
      "roomId" TEXT NOT NULL,
      "guestId" TEXT,
      "guestName" TEXT NOT NULL,
      "guestEmail" TEXT NOT NULL,
      "guestPhone" TEXT NOT NULL,
      "checkInDate" DATE NOT NULL,
      "checkOutDate" DATE NOT NULL,
      "guestsCount" INTEGER NOT NULL,
      "totalAmount" DECIMAL(10,2) NOT NULL,
      "status" "reservation_status" NOT NULL DEFAULT 'REQUESTED',
      "specialRequests" TEXT NOT NULL DEFAULT '',
      "cancelledAt" TIMESTAMP(3),
      "cancelReason" TEXT,
      "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
      "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
      CONSTRAINT "bookings_pkey" PRIMARY KEY ("id"),
      CONSTRAINT "bookings_roomId_fkey" FOREIGN KEY ("roomId") REFERENCES "rooms"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
      CONSTRAINT "bookings_guestId_fkey" FOREIGN KEY ("guestId") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE
    );
    CREATE UNIQUE INDEX IF NOT EXISTS "bookings_reference_key" ON "bookings"("reference");
    CREATE INDEX IF NOT EXISTS "bookings_roomId_checkInDate_checkOutDate_status_idx" ON "bookings"("roomId", "checkInDate", "checkOutDate", "status");
    CREATE INDEX IF NOT EXISTS "bookings_guestEmail_reference_idx" ON "bookings"("guestEmail", "reference");

    CREATE TABLE IF NOT EXISTS "payments" (
      "id" TEXT NOT NULL,
      "bookingId" TEXT NOT NULL,
      "amount" DECIMAL(10,2) NOT NULL,
      "currency" TEXT NOT NULL DEFAULT 'INR',
      "method" "payment_method" NOT NULL,
      "status" "payment_status" NOT NULL DEFAULT 'PENDING',
      "paidAt" TIMESTAMP(3),
      "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
      "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
      CONSTRAINT "payments_pkey" PRIMARY KEY ("id"),
      CONSTRAINT "payments_bookingId_fkey" FOREIGN KEY ("bookingId") REFERENCES "bookings"("id") ON DELETE CASCADE ON UPDATE CASCADE
    );
    CREATE UNIQUE INDEX IF NOT EXISTS "payments_bookingId_key" ON "payments"("bookingId");

    CREATE TABLE IF NOT EXISTS "contact_inquiries" (
      "id" TEXT NOT NULL,
      "name" TEXT NOT NULL,
      "email" TEXT NOT NULL,
      "phone" TEXT,
      "subject" TEXT NOT NULL,
      "interest" TEXT,
      "message" TEXT NOT NULL,
      "source" TEXT NOT NULL DEFAULT 'Contact form',
      "status" TEXT NOT NULL DEFAULT 'NEW',
      "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
      "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
      CONSTRAINT "contact_inquiries_pkey" PRIMARY KEY ("id")
    );
    CREATE INDEX IF NOT EXISTS "contact_inquiries_createdAt_idx" ON "contact_inquiries"("createdAt");

    CREATE TABLE IF NOT EXISTS "hotel_info" (
      "id" TEXT NOT NULL DEFAULT 'main',
      "name" TEXT NOT NULL DEFAULT 'Grace Suites Hotel',
      "address" TEXT,
      "phone" TEXT,
      "email" TEXT,
      "currency" TEXT NOT NULL DEFAULT 'INR',
      "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
      "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
      CONSTRAINT "hotel_info_pkey" PRIMARY KEY ("id")
    );
  `);

  if (shouldVerifyExistingUsers) {
    await databasePool.query(
      'UPDATE "users" SET "emailVerifiedAt" = CURRENT_TIMESTAMP WHERE "emailVerifiedAt" IS NULL',
    );
  }

  await databasePool.query(
    `INSERT INTO "hotel_info" (id, name, currency, "createdAt", "updatedAt")
     VALUES ('main', 'Grace Suites Hotel', 'INR', NOW(), NOW())
     ON CONFLICT (id) DO NOTHING`,
  );

  const roomCountRes = await databasePool.query<{ count: string }>('SELECT COUNT(*)::text AS count FROM "rooms"');
  if (Number(roomCountRes.rows[0]?.count ?? 0) === 0) {
    for (const room of DEFAULT_ROOMS) {
      await databasePool.query(
        `INSERT INTO "rooms" (
           id, slug, name, type, description, "singleRate", "doubleRate",
           "maxGuests", "inventoryCount", "sizeSqFt", amenities, images, "isActive",
           "createdAt", "updatedAt"
         )
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, true, NOW(), NOW())
         ON CONFLICT (slug) DO NOTHING`,
        [
          randomUUID(),
          room.slug,
          room.name,
          room.type,
          room.description,
          room.singleRate,
          room.doubleRate,
          room.maxGuests,
          room.inventoryCount,
          room.sizeSqFt,
          room.amenities,
          room.images,
        ],
      );
    }
  }

  if (env.adminEmail && env.adminPassword) {
    const existingAdmin = await databasePool.query<{ id: string }>(
      'SELECT id FROM "users" WHERE LOWER(email) = LOWER($1) LIMIT 1',
      [env.adminEmail],
    );
    if (!existingAdmin.rowCount) {
      const passwordHash = await hashPassword(env.adminPassword);
      await databasePool.query(
        `INSERT INTO "users" (id, "fullName", email, "passwordHash", "emailVerifiedAt", role, "createdAt", "updatedAt")
         VALUES ($1, 'Grace Suites Admin', $2, $3, NOW(), 'ADMIN', NOW(), NOW())`,
        [randomUUID(), env.adminEmail, passwordHash],
      );
    }
  }
}

export async function connectDatabase(): Promise<void> {
  if (!env.databaseUrl) {
    throw new Error('DATABASE_URL must be set to start the backend.');
  }

  const databasePool = new Pool({
    connectionString: useExplicitSslVerification(env.databaseUrl),
    max: 10,
    idleTimeoutMillis: 30_000,
    keepAlive: true,
    ...(shouldUseSsl(env.databaseUrl) ? { ssl: { rejectUnauthorized: false } } : {}),
  });

  try {
    await databasePool.query('SELECT 1');
    await ensureSchemaAndDefaults(databasePool);
  } catch (error) {
    await databasePool.end();
    throw error;
  }

  pool = databasePool;
  logger.info('Database connection initialized.');
}

export async function disconnectDatabase(): Promise<void> {
  if (pool) {
    await pool.end();
    pool = undefined;
  }
  logger.info('Database connection closed.');
}

export function getDatabasePool(): Pool {
  if (!pool) {
    throw new Error('Database connection has not been initialized.');
  }
  return pool;
}

export async function checkDatabaseHealth(): Promise<void> {
  await getDatabasePool().query('SELECT 1');
}
