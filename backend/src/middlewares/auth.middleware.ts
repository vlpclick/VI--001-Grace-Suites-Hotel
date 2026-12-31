import { NextFunction, Request, Response } from 'express';
import { getDatabasePool } from '../config/database';
import { env } from '../config/env';
import { ROLES, type UserRole } from '../constants/roles';
import { ApiError } from '../utils/ApiError';
import { verifyLocalJwt } from '../utils/jwt';

export interface AuthenticatedRequest extends Request {
  user?: {
    id: string;
    email: string;
    role: UserRole;
    sessionId: string;
  };
}

function normalizeRole(value: unknown): UserRole | null {
  if (typeof value !== 'string') return null;
  const lower = value.trim().toLowerCase();
  if (lower === 'admin') return ROLES.ADMIN;
  if (lower === 'staff') return ROLES.STAFF;
  if (lower === 'guest') return ROLES.GUEST;
  return null;
}

const SESSION_CACHE_TTL_MS = 15_000;
const MAX_SESSION_CACHE_SIZE = 500;
const authSessionCache = new Map<
  string,
  { user: { id: string; email: string; role: UserRole; sessionId: string }; expiresAt: number }
>();

/** Immediately evicts cached auth sessions on logout or password reset. */
export function invalidateAuthSessionCache(target: { sessionId?: string; userId?: string }): void {
  if (target.sessionId) {
    for (const [key, entry] of authSessionCache) {
      if (entry.user.sessionId === target.sessionId) {
        authSessionCache.delete(key);
      }
    }
  }
  if (target.userId) {
    for (const [key, entry] of authSessionCache) {
      if (entry.user.id === target.userId) {
        authSessionCache.delete(key);
      }
    }
  }
}

async function lookupDbUser(
  email: string,
  id: string,
  sessionId: string,
): Promise<{ id: string; email: string; role: UserRole; sessionId: string } | null> {
  const cacheKey = `${sessionId}:${id}`;
  const now = Date.now();
  const cached = authSessionCache.get(cacheKey);
  if (cached && cached.expiresAt > now && cached.user.email === email) {
    return cached.user;
  }

  const pool = getDatabasePool();
  const result = await pool.query<{ id: string; email: string; role: string; sessionId: string }>(
    `SELECT u.id, u.email, u.role, s.id AS "sessionId"
     FROM "users" u
     JOIN "auth_sessions" s
       ON s.id = $3
      AND s."userId" = u.id
      AND s."revokedAt" IS NULL
      AND s."expiresAt" > NOW()
     WHERE u.id = $1 OR LOWER(u.email) = LOWER($2)
     LIMIT 1`,
    [id, email, sessionId],
  );

  const row = result.rows[0];
  if (!row) {
    authSessionCache.delete(cacheKey);
    return null;
  }

  const user = {
    id: row.id,
    email: row.email.toLowerCase(),
    role: normalizeRole(row.role) ?? ROLES.GUEST,
    sessionId: row.sessionId,
  };

  authSessionCache.set(cacheKey, { user, expiresAt: now + SESSION_CACHE_TTL_MS });
  if (authSessionCache.size > MAX_SESSION_CACHE_SIZE) {
    const oldestKey = authSessionCache.keys().next().value;
    if (oldestKey) authSessionCache.delete(oldestKey);
  }

  return user;
}

export async function authenticate(
  req: AuthenticatedRequest,
  _res: Response,
  next: NextFunction,
): Promise<void> {
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith('Bearer ')) {
    next(new ApiError(401, 'Authentication token is required.'));
    return;
  }

  const token = authHeader.slice('Bearer '.length).trim();
  if (!token) {
    next(new ApiError(401, 'Authentication token is required.'));
    return;
  }

  try {
    const localPayload = verifyLocalJwt(token);
    if (!localPayload || !localPayload.sub || !localPayload.email || !localPayload.sessionId) {
      next(new ApiError(401, 'Invalid or expired authentication token.'));
      return;
    }

    const email = localPayload.email.trim().toLowerCase();
    const dbUser = await lookupDbUser(email, localPayload.sub, localPayload.sessionId);
    if (!dbUser) {
      next(new ApiError(401, 'Authenticated user account no longer exists.'));
      return;
    }

    req.user = {
      id: dbUser.id,
      email: dbUser.email,
      role: env.adminEmails.has(dbUser.email) ? ROLES.ADMIN : dbUser.role,
      sessionId: dbUser.sessionId,
    };
    next();
  } catch (error) {
    next(error);
  }
}
