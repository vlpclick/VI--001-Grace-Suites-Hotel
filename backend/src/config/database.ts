import { Pool } from 'pg';
import { env } from './env';
import { logger } from './logger';

let pool: Pool | undefined;

export async function connectDatabase(): Promise<void> {
  if (!env.databaseUrl) {
    throw new Error('DATABASE_URL must be set to start the backend.');
  }

  const databasePool = new Pool({ connectionString: env.databaseUrl });

  try {
    await databasePool.query(`
      CREATE TABLE IF NOT EXISTS bookings (
        id UUID PRIMARY KEY,
        booking_reference VARCHAR(32) NOT NULL UNIQUE,
        room_id VARCHAR(100) NOT NULL,
        guest_name TEXT NOT NULL,
        guest_email TEXT NOT NULL,
        guest_phone TEXT NOT NULL,
        check_in_date DATE NOT NULL,
        check_out_date DATE NOT NULL,
        guests_count INTEGER NOT NULL CHECK (guests_count > 0),
        total_amount NUMERIC(10, 2) NOT NULL CHECK (total_amount >= 0),
        status VARCHAR(32) NOT NULL CHECK (
          status IN ('pending', 'confirmed', 'checked_in', 'checked_out', 'cancelled')
        ),
        special_requests TEXT,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        CHECK (check_out_date > check_in_date)
      )
    `);
    await databasePool.query(`
      CREATE INDEX IF NOT EXISTS bookings_room_dates_idx
      ON bookings (room_id, check_in_date, check_out_date)
      WHERE status <> 'cancelled'
    `);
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
