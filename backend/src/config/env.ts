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

if (nodeEnv === 'production' && (!jwtSecret || jwtSecret === 'change-me-in-production')) {
  throw new Error('JWT_SECRET must be configured with a strong secret in production.');
}

export const env = {
  nodeEnv,
  port: Number(process.env.PORT ?? 5001),
  corsOrigin: process.env.CORS_ORIGIN ?? 'http://localhost:3000',
  databaseUrl: process.env.DATABASE_URL ?? '',
  jwtSecret,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN ?? '7d',
  adminEmails: parseAdminEmails(),
  adminEmail: (process.env.ADMIN_EMAIL ?? '').trim().toLowerCase(),
  adminPassword: process.env.ADMIN_PASSWORD ?? '',
};
