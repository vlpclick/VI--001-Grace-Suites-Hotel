import { Pool } from 'pg';
import { env } from './env';
import { logger } from './logger';

let pool: Pool | undefined;

function shouldUseSsl(connectionString: string): boolean {
  return (
    connectionString.includes('supabase.com') ||
    connectionString.includes('supabase.co') ||
    connectionString.includes('sslmode=require')
  );
}

export async function connectDatabase(): Promise<void> {
  if (!env.databaseUrl) {
    throw new Error('DATABASE_URL must be set to start the backend.');
  }

  const databasePool = new Pool({
    connectionString: env.databaseUrl,
    ...(shouldUseSsl(env.databaseUrl) ? { ssl: { rejectUnauthorized: false } } : {}),
  });

  try {
    await databasePool.query('SELECT 1');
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
