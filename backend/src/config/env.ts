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

function resolveSupabaseJwksUrl(): string {
  if (process.env.SUPABASE_JWKS_URL?.trim()) {
    return process.env.SUPABASE_JWKS_URL.trim();
  }
  const supabaseUrl = (process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL || '').trim().replace(/\/+$/, '');
  return supabaseUrl ? `${supabaseUrl}/auth/v1/.well-known/jwks.json` : '';
}

export const env = {
  nodeEnv: process.env.NODE_ENV ?? 'development',
  port: Number(process.env.PORT ?? 5000),
  corsOrigin: process.env.CORS_ORIGIN ?? 'http://localhost:3000',
  databaseUrl: process.env.DATABASE_URL ?? '',
  jwtSecret: process.env.JWT_SECRET ?? 'change-me-in-production',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN ?? '7d',
  supabaseUrl: (process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL || '').trim().replace(/\/+$/, ''),
  supabaseJwksUrl: resolveSupabaseJwksUrl(),
  adminEmails: parseAdminEmails(),
};
