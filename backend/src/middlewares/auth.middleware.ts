import { NextFunction, Request, Response } from 'express';
import { getDatabasePool } from '../config/database';
import { env } from '../config/env';
import { ROLES, type UserRole } from '../constants/roles';
import { ApiError } from '../utils/ApiError';
import { verifyLocalJwt, verifySupabaseJwt } from '../utils/jwt';

export interface AuthenticatedRequest extends Request {
  user?: {
    id: string;
    email: string;
    role: UserRole;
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

async function lookupDbUser(email: string, id?: string): Promise<{ id: string; email: string; role: UserRole } | null> {
  try {
    const pool = getDatabasePool();
    const result = id
      ? await pool.query<{ id: string; email: string; role: string }>(
          'SELECT id, email, role FROM "users" WHERE id = $1 OR LOWER(email) = LOWER($2) LIMIT 1',
          [id, email],
        )
      : await pool.query<{ id: string; email: string; role: string }>(
          'SELECT id, email, role FROM "users" WHERE LOWER(email) = LOWER($1) LIMIT 1',
          [email],
        );

    const row = result.rows[0];
    if (!row) return null;
    return {
      id: row.id,
      email: row.email.toLowerCase(),
      role: normalizeRole(row.role) ?? ROLES.GUEST,
    };
  } catch {
    return null;
  }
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
    const supabasePayload = await verifySupabaseJwt(token);
    if (supabasePayload) {
      const email = (supabasePayload.email ?? '').trim().toLowerCase();
      const metadataRole = normalizeRole(supabasePayload.app_metadata?.role);
      const allowlistedRole = email && env.adminEmails.has(email) ? ROLES.ADMIN : null;
      const dbUser = email ? await lookupDbUser(email) : null;

      const resolvedRole =
        metadataRole === ROLES.ADMIN || allowlistedRole === ROLES.ADMIN
          ? ROLES.ADMIN
          : metadataRole === ROLES.STAFF
            ? ROLES.STAFF
            : dbUser?.role ?? ROLES.GUEST;

      req.user = {
        id: dbUser?.id ?? supabasePayload.sub ?? email,
        email,
        role: resolvedRole,
      };
      next();
      return;
    }

    const localPayload = verifyLocalJwt(token);
    if (!localPayload || !localPayload.sub || !localPayload.email) {
      next(new ApiError(401, 'Invalid or expired authentication token.'));
      return;
    }

    const email = localPayload.email.trim().toLowerCase();
    const dbUser = await lookupDbUser(email, localPayload.sub);
    if (!dbUser) {
      next(new ApiError(401, 'Authenticated user account no longer exists.'));
      return;
    }

    req.user = {
      id: dbUser.id,
      email: dbUser.email,
      role: env.adminEmails.has(dbUser.email) ? ROLES.ADMIN : dbUser.role,
    };
    next();
  } catch (error) {
    next(error);
  }
}
