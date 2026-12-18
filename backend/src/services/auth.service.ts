import { createHash, randomUUID, timingSafeEqual } from 'node:crypto';
import { getDatabasePool } from '../config/database';
import { env } from '../config/env';
import { ROLES, type UserRole } from '../constants/roles';
import { User } from '../models/user.model';
import { ApiError } from '../utils/ApiError';
import { signLocalJwt } from '../utils/jwt';
import { hashPassword, verifyPassword } from '../utils/password';

interface DbUserRow {
  id: string;
  fullName: string;
  email: string;
  phone: string | null;
  passwordHash: string | null;
  role: 'GUEST' | 'STAFF' | 'ADMIN';
  createdAt: Date;
  updatedAt: Date;
}

const sha256 = (value: string) => createHash('sha256').update(value).digest();
const safeTextEq = (a: string, b: string) => timingSafeEqual(sha256(a), sha256(b));

function mapRole(role: DbUserRow['role'], email: string): UserRole {
  if (env.adminEmails.has(email.toLowerCase())) return ROLES.ADMIN;
  if (role === 'ADMIN') return ROLES.ADMIN;
  if (role === 'STAFF') return ROLES.STAFF;
  return ROLES.GUEST;
}

function mapUser(row: DbUserRow): User {
  return {
    id: row.id,
    fullName: row.fullName,
    email: row.email,
    phone: row.phone ?? undefined,
    role: mapRole(row.role, row.email),
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}

export const authService = {
  async register(payload: {
    fullName: string;
    email: string;
    password: string;
    phone?: string;
  }): Promise<User> {
    const email = payload.email.trim().toLowerCase();
    const fullName = payload.fullName.trim();
    const phone = payload.phone?.trim() || null;

    if (fullName.length < 2 || fullName.length > 120) {
      throw new ApiError(400, 'Full name must be between 2 and 120 characters.');
    }
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) || email.length > 200) {
      throw new ApiError(400, 'Provide a valid email address.');
    }
    if (payload.password.length < 8 || payload.password.length > 128) {
      throw new ApiError(400, 'Password must be between 8 and 128 characters.');
    }

    const pool = getDatabasePool();
    const existing = await pool.query<{ id: string }>(
      'SELECT id FROM "users" WHERE LOWER(email) = LOWER($1) LIMIT 1',
      [email],
    );
    if (existing.rowCount) {
      throw new ApiError(409, 'An account with that email already exists.');
    }

    const passwordHash = await hashPassword(payload.password);
    const id = randomUUID();
    const result = await pool.query<DbUserRow>(
      `INSERT INTO "users" (id, "fullName", email, phone, "passwordHash", role, "createdAt", "updatedAt")
       VALUES ($1, $2, $3, $4, $5, 'GUEST', NOW(), NOW())
       RETURNING id, "fullName", email, phone, "passwordHash", role, "createdAt", "updatedAt"`,
      [id, fullName, email, phone, passwordHash],
    );

    return mapUser(result.rows[0]);
  },

  async login(payload: {
    email: string;
    password: string;
    remember?: boolean;
  }): Promise<{ token: string; email: string; user: User }> {
    const email = payload.email.trim().toLowerCase();
    const pool = getDatabasePool();

    const result = await pool.query<DbUserRow>(
      `SELECT id, "fullName", email, phone, "passwordHash", role, "createdAt", "updatedAt"
       FROM "users"
       WHERE LOWER(email) = LOWER($1)
       LIMIT 1`,
      [email],
    );

    let row = result.rows[0];
    const matchesEnvAdmin =
      Boolean(env.adminEmail && env.adminPassword) &&
      safeTextEq(email, env.adminEmail) &&
      safeTextEq(payload.password, env.adminPassword);

    if (row && row.passwordHash) {
      const valid = await verifyPassword(payload.password, row.passwordHash);
      if (!valid && !matchesEnvAdmin) {
        throw new ApiError(401, 'Invalid email or password.');
      }
    } else if (matchesEnvAdmin) {
      const passwordHash = await hashPassword(env.adminPassword);
      const inserted = await pool.query<DbUserRow>(
        `INSERT INTO "users" (id, "fullName", email, "passwordHash", role, "createdAt", "updatedAt")
         VALUES ($1, 'Grace Suites Admin', $2, $3, 'ADMIN', NOW(), NOW())
         ON CONFLICT (email) DO UPDATE
           SET "passwordHash" = EXCLUDED."passwordHash",
               role = 'ADMIN',
               "updatedAt" = NOW()
         RETURNING id, "fullName", email, phone, "passwordHash", role, "createdAt", "updatedAt"`,
        [randomUUID(), email, passwordHash],
      );
      row = inserted.rows[0];
    } else {
      throw new ApiError(401, 'Invalid email or password.');
    }

    const user = mapUser(row);
    const expiresInSeconds = payload.remember ? 60 * 60 * 24 * 14 : undefined;
    const token = signLocalJwt(
      {
        sub: user.id,
        email: user.email,
        role: user.role,
      },
      expiresInSeconds,
    );

    return {
      token,
      email: user.email,
      user,
    };
  },

  async getProfile(userId: string, email?: string): Promise<User | null> {
    const pool = getDatabasePool();
    const result = await pool.query<DbUserRow>(
      `SELECT id, "fullName", email, phone, "passwordHash", role, "createdAt", "updatedAt"
       FROM "users"
       WHERE id = $1 OR ($2::text IS NOT NULL AND LOWER(email) = LOWER($2))
       LIMIT 1`,
      [userId, email ?? null],
    );

    const row = result.rows[0];
    return row ? mapUser(row) : null;
  },
};
