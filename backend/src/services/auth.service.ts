import { createHash, randomUUID, timingSafeEqual } from 'node:crypto';
import { invalidateAuthSessionCache } from '../middlewares/auth.middleware';
import { getDatabasePool } from '../config/database';
import { env } from '../config/env';
import { ROLES, type UserRole } from '../constants/roles';
import { User } from '../models/user.model';
import { ApiError } from '../utils/ApiError';
import { createRandomToken, hashAuthToken } from '../utils/authTokens';
import { signLocalJwt } from '../utils/jwt';
import { hashPassword, verifyPassword } from '../utils/password';
import { emailService } from './email.service';

interface DbUserRow {
  id: string;
  fullName: string;
  email: string;
  phone: string | null;
  passwordHash: string | null;
  emailVerifiedAt: Date | null;
  role: 'GUEST' | 'STAFF' | 'ADMIN';
  createdAt: Date;
  updatedAt: Date;
}

interface SessionUserRow extends DbUserRow {
  sessionId: string;
  expiresAt: Date;
  revokedAt: Date | null;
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

function refreshExpiry(): Date {
  const days = Number.isFinite(env.refreshTokenExpiresInDays)
    ? Math.max(1, env.refreshTokenExpiresInDays)
    : 30;
  return new Date(Date.now() + days * 86_400_000);
}

async function issueAuthToken(userId: string, purpose: 'VERIFY_EMAIL' | 'RESET_PASSWORD', ttlMs: number): Promise<string> {
  const pool = getDatabasePool();
  const token = createRandomToken();
  await pool.query('DELETE FROM "auth_tokens" WHERE "userId" = $1 AND purpose = $2', [userId, purpose]);
  await pool.query(
    `INSERT INTO "auth_tokens" (id, "userId", purpose, "tokenHash", "expiresAt", "createdAt")
     VALUES ($1, $2, $3, $4, $5, NOW())`,
    [randomUUID(), userId, purpose, hashAuthToken(token), new Date(Date.now() + ttlMs)],
  );
  return token;
}

async function consumeAuthToken(token: string, purpose: 'VERIFY_EMAIL' | 'RESET_PASSWORD'): Promise<string> {
  const pool = getDatabasePool();
  const result = await pool.query<{ userId: string }>(
    `UPDATE "auth_tokens"
     SET "usedAt" = NOW()
     WHERE "tokenHash" = $1 AND purpose = $2 AND "usedAt" IS NULL AND "expiresAt" > NOW()
     RETURNING "userId"`,
    [hashAuthToken(token), purpose],
  );
  const userId = result.rows[0]?.userId;
  if (!userId) {
    throw new ApiError(400, 'This link is invalid or has expired.');
  }
  return userId;
}

async function createSession(
  user: User,
  remember: boolean,
): Promise<{ token: string; refreshToken: string; email: string; user: User }> {
  const pool = getDatabasePool();
  const sessionId = randomUUID();
  const refreshToken = createRandomToken();
  const expiresAt = refreshExpiry();
  if (!remember) {
    expiresAt.setTime(Date.now() + 8 * 3_600_000);
  }

  await pool.query(
    `INSERT INTO "auth_sessions" (id, "userId", "tokenHash", "expiresAt", "createdAt", "updatedAt")
     VALUES ($1, $2, $3, $4, NOW(), NOW())`,
    [sessionId, user.id, hashAuthToken(refreshToken), expiresAt],
  );

  const token = signLocalJwt({
    sub: user.id,
    email: user.email,
    role: user.role,
    sessionId,
  });

  return { token, refreshToken, email: user.email, user };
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
       RETURNING id, "fullName", email, phone, "passwordHash", "emailVerifiedAt", role, "createdAt", "updatedAt"`,
      [id, fullName, email, phone, passwordHash],
    );

    const verificationToken = await issueAuthToken(id, 'VERIFY_EMAIL', 24 * 3_600_000);
    await emailService.sendEmailVerification(email, verificationToken);
    return mapUser(result.rows[0]);
  },

  async login(payload: {
    email: string;
    password: string;
    remember?: boolean;
  }): Promise<{ token: string; refreshToken: string; email: string; user: User }> {
    const email = payload.email.trim().toLowerCase();
    const pool = getDatabasePool();
    const result = await pool.query<DbUserRow>(
      `SELECT id, "fullName", email, phone, "passwordHash", "emailVerifiedAt", role, "createdAt", "updatedAt"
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
        `INSERT INTO "users" (id, "fullName", email, "passwordHash", "emailVerifiedAt", role, "createdAt", "updatedAt")
         VALUES ($1, 'Grace Suites Admin', $2, $3, NOW(), 'ADMIN', NOW(), NOW())
         ON CONFLICT (email) DO UPDATE
           SET "passwordHash" = EXCLUDED."passwordHash",
               "emailVerifiedAt" = COALESCE("users"."emailVerifiedAt", NOW()),
               role = 'ADMIN',
               "updatedAt" = NOW()
         RETURNING id, "fullName", email, phone, "passwordHash", "emailVerifiedAt", role, "createdAt", "updatedAt"`,
        [randomUUID(), email, passwordHash],
      );
      row = inserted.rows[0];
    } else {
      throw new ApiError(401, 'Invalid email or password.');
    }

    if (!row.emailVerifiedAt) {
      throw new ApiError(403, 'Verify your email address before signing in.');
    }

    return createSession(mapUser(row), Boolean(payload.remember));
  },

  async refresh(refreshToken: string): Promise<{ token: string; refreshToken: string; email: string; user: User }> {
    if (!refreshToken) {
      throw new ApiError(401, 'A refresh token is required.');
    }

    const pool = getDatabasePool();
    const result = await pool.query<SessionUserRow>(
      `SELECT s.id AS "sessionId", s."expiresAt", s."revokedAt",
              u.id, u."fullName", u.email, u.phone, u."passwordHash", u."emailVerifiedAt",
              u.role, u."createdAt", u."updatedAt"
       FROM "auth_sessions" s
       JOIN "users" u ON u.id = s."userId"
       WHERE s."tokenHash" = $1
       LIMIT 1`,
      [hashAuthToken(refreshToken)],
    );

    const row = result.rows[0];
    if (!row || row.revokedAt || row.expiresAt.getTime() <= Date.now()) {
      throw new ApiError(401, 'The refresh token is invalid or expired.');
    }

    const newRefreshToken = createRandomToken();
    const newExpiresAt = refreshExpiry();
    const rotated = await pool.query<{ id: string }>(
      `UPDATE "auth_sessions"
       SET "tokenHash" = $1, "expiresAt" = $2, "updatedAt" = NOW()
       WHERE id = $3 AND "tokenHash" = $4 AND "revokedAt" IS NULL AND "expiresAt" > NOW()
       RETURNING id`,
      [hashAuthToken(newRefreshToken), newExpiresAt, row.sessionId, hashAuthToken(refreshToken)],
    );
    if (!rotated.rowCount) {
      throw new ApiError(401, 'The refresh token is invalid or expired.');
    }

    const user = mapUser(row);
    const token = signLocalJwt({
      sub: user.id,
      email: user.email,
      role: user.role,
      sessionId: row.sessionId,
    });
    return { token, refreshToken: newRefreshToken, email: user.email, user };
  },

  async logout(userId: string, sessionId: string, allDevices = false): Promise<void> {
    const pool = getDatabasePool();
    await pool.query(
      `UPDATE "auth_sessions"
       SET "revokedAt" = NOW(), "updatedAt" = NOW()
       WHERE "userId" = $1
         AND ("revokedAt" IS NULL)
         AND ($2::boolean OR id = $3)`,
      [userId, allDevices, sessionId],
    );
    invalidateAuthSessionCache(allDevices ? { userId } : { sessionId });
  },

  async forgotPassword(email: string): Promise<void> {
    const normalized = email.trim().toLowerCase();
    const pool = getDatabasePool();
    const result = await pool.query<{ id: string }>(
      'SELECT id FROM "users" WHERE LOWER(email) = LOWER($1) LIMIT 1',
      [normalized],
    );
    if (result.rows[0]) {
      const token = await issueAuthToken(result.rows[0].id, 'RESET_PASSWORD', 3_600_000);
      await emailService.sendPasswordReset(normalized, token);
    }
  },

  async resetPassword(token: string, password: string): Promise<void> {
    if (password.length < 8 || password.length > 128) {
      throw new ApiError(400, 'Password must be between 8 and 128 characters.');
    }
    const userId = await consumeAuthToken(token, 'RESET_PASSWORD');
    const pool = getDatabasePool();
    const passwordHash = await hashPassword(password);
    await pool.query(
      `UPDATE "users" SET "passwordHash" = $1, "updatedAt" = NOW() WHERE id = $2`,
      [passwordHash, userId],
    );
    await pool.query(
      `UPDATE "auth_sessions" SET "revokedAt" = NOW(), "updatedAt" = NOW()
       WHERE "userId" = $1 AND "revokedAt" IS NULL`,
      [userId],
    );
    invalidateAuthSessionCache({ userId });
  },

  async verifyEmail(token: string): Promise<void> {
    const userId = await consumeAuthToken(token, 'VERIFY_EMAIL');
    await getDatabasePool().query(
      `UPDATE "users" SET "emailVerifiedAt" = NOW(), "updatedAt" = NOW() WHERE id = $1`,
      [userId],
    );
  },

  async resendVerification(email: string): Promise<void> {
    const normalized = email.trim().toLowerCase();
    const pool = getDatabasePool();
    const result = await pool.query<{ id: string; emailVerifiedAt: Date | null }>(
      'SELECT id, "emailVerifiedAt" FROM "users" WHERE LOWER(email) = LOWER($1) LIMIT 1',
      [normalized],
    );
    const row = result.rows[0];
    if (row && !row.emailVerifiedAt) {
      const token = await issueAuthToken(row.id, 'VERIFY_EMAIL', 24 * 3_600_000);
      await emailService.sendEmailVerification(normalized, token);
    }
  },

  async getProfile(userId: string, email?: string): Promise<User | null> {
    const pool = getDatabasePool();
    const result = await pool.query<DbUserRow>(
      `SELECT id, "fullName", email, phone, "passwordHash", "emailVerifiedAt", role, "createdAt", "updatedAt"
       FROM "users"
       WHERE id = $1 OR ($2::text IS NOT NULL AND LOWER(email) = LOWER($2))
       LIMIT 1`,
      [userId, email ?? null],
    );
    const row = result.rows[0];
    return row ? mapUser(row) : null;
  },
};
