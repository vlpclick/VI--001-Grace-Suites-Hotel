import { NextFunction, Request, Response } from 'express';
import { getDatabasePool } from '../config/database';
import { ApiError } from '../utils/ApiError';

interface RateLimitOptions {
  windowMs?: number;
  max?: number;
  keyPrefix?: string;
}

const DEFAULT_WINDOW_MS = 10 * 60_000;
const DEFAULT_MAX_KEYS = 10_000;
const buckets = new Map<string, number[]>();

function pruneBuckets(now: number, windowMs: number) {
  for (const [key, timestamps] of buckets.entries()) {
    const recent = timestamps.filter((t) => now - t < windowMs);
    if (recent.length === 0) {
      buckets.delete(key);
    } else {
      buckets.set(key, recent);
    }
  }

  while (buckets.size > DEFAULT_MAX_KEYS) {
    const oldestKey = buckets.keys().next().value;
    if (!oldestKey) break;
    buckets.delete(oldestKey);
  }
}

export function allowRateLimitKey(key: string, max: number, windowMs: number): boolean {
  const now = Date.now();
  if (buckets.size >= DEFAULT_MAX_KEYS) {
    pruneBuckets(now, windowMs);
  }

  const recent = (buckets.get(key) ?? []).filter((t) => now - t < windowMs);
  if (recent.length >= max) {
    buckets.set(key, recent);
    return false;
  }

  recent.push(now);
  buckets.set(key, recent);
  return true;
}

export function createRateLimiter({
  windowMs = DEFAULT_WINDOW_MS,
  max = 120,
  keyPrefix = 'global',
}: RateLimitOptions = {}) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    const clientIp = req.ip || 'unknown';

    if (!allowRateLimitKey(`${keyPrefix}:${clientIp}`, max, windowMs)) {
      next(new ApiError(429, 'Too many requests. Please wait a few minutes and try again.'));
      return;
    }
    next();
  };
}

export function createDatabaseRateLimiter({
  windowMs = DEFAULT_WINDOW_MS,
  max = 120,
  keyPrefix = 'global',
}: RateLimitOptions = {}) {
  return async (req: Request, _res: Response, next: NextFunction): Promise<void> => {
    try {
      const now = Date.now();
      const windowStart = new Date(Math.floor(now / windowMs) * windowMs);
      const expiresAt = new Date(windowStart.getTime() + windowMs);
      const key = `${keyPrefix}:${req.ip || 'unknown'}`;
      const result = await getDatabasePool().query<{ count: number }>(
        `WITH upsert AS (
           INSERT INTO "rate_limits" ("key", "windowStart", count, "expiresAt")
           VALUES ($1, $2, 1, $3)
           ON CONFLICT ("key", "windowStart") DO UPDATE
             SET count = "rate_limits".count + 1,
                 "expiresAt" = GREATEST("rate_limits"."expiresAt", EXCLUDED."expiresAt")
           RETURNING count
         ),
         cleanup AS (
           DELETE FROM "rate_limits" WHERE "expiresAt" < NOW() RETURNING 1
         )
         SELECT count FROM upsert`,
        [key, windowStart, expiresAt],
      );

      if ((result.rows[0]?.count ?? 0) > max) {
        next(new ApiError(429, 'Too many requests. Please wait a few minutes and try again.'));
        return;
      }
      next();
    } catch (error) {
      next(error);
    }
  };
}

export const rateLimiter = createRateLimiter({
  windowMs: 10 * 60_000,
  max: 200,
  keyPrefix: 'api',
});

export function clearRateLimitBucketsForTest() {
  buckets.clear();
}
