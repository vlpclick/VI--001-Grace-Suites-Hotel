import fs from 'node:fs';
import path from 'node:path';
import dotenv from 'dotenv';

const backendRoot = path.resolve(__dirname, '../..');
for (const filename of ['.env.local', '.env']) {
  const filePath = path.join(backendRoot, filename);
  if (fs.existsSync(filePath)) {
    dotenv.config({ path: filePath });
  }
}

function parseAdminEmails(): Set<string> {
  const raw = [process.env.ADMIN_EMAILS, process.env.ADMIN_EMAIL]
    .filter((value): value is string => typeof value === 'string' && value.trim().length > 0)
    .join(',');

  return new Set(
    raw
      .split(',')
      .map((email) => email.trim().toLowerCase())
      .filter(Boolean),
  );
}

const nodeEnv = process.env.NODE_ENV ?? 'development';
const jwtSecret = (process.env.JWT_SECRET ?? '').trim() || (nodeEnv === 'production' ? '' : 'change-me-in-production');

if (nodeEnv === 'production') {
  if (jwtSecret.length < 32 || jwtSecret === 'change-me-in-production') {
    throw new Error('JWT_SECRET must be at least 32 characters in production.');
  }
  if (!process.env.DATABASE_URL?.trim()) {
    throw new Error('DATABASE_URL must be configured in production.');
  }
  if (!process.env.APP_URL?.trim()) {
    throw new Error('APP_URL must be configured in production.');
  }
  if (!process.env.RESEND_API_KEY?.trim()) {
    throw new Error('RESEND_API_KEY must be configured in production.');
  }
  if (!process.env.EMAIL_FROM?.trim()) {
    throw new Error('EMAIL_FROM must be configured in production.');
  }
  if (process.env.ADMIN_PASSWORD && process.env.ADMIN_PASSWORD.length < 16) {
    throw new Error('ADMIN_PASSWORD must be at least 16 characters in production.');
  }
}

export const env = {
  nodeEnv,
  port: Number(process.env.PORT ?? 5000),
  corsOrigin: process.env.CORS_ORIGIN ?? 'http://localhost:3000',
  databaseUrl: process.env.DATABASE_URL ?? '',
  jwtSecret,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN ?? '15m',
  refreshTokenExpiresInDays: Number(process.env.REFRESH_TOKEN_EXPIRES_IN_DAYS ?? 30),
  appUrl: (process.env.APP_URL ?? 'http://localhost:3000').replace(/\/$/, ''),
  resendApiKey: (process.env.RESEND_API_KEY ?? '').trim(),
  emailFrom: (process.env.EMAIL_FROM ?? '').trim(),
  adminEmails: parseAdminEmails(),
  adminEmail: (process.env.ADMIN_EMAIL ?? '').trim().toLowerCase(),
  adminPassword: process.env.ADMIN_PASSWORD ?? '',
};
