import {
  createHmac,
  createPublicKey,
  timingSafeEqual,
  verify as cryptoVerify,
  type JsonWebKey as CryptoJsonWebKey,
} from 'node:crypto';
import { env } from '../config/env';

export interface JwtPayload {
  sub?: string;
  email?: string;
  role?: string;
  exp?: number;
  nbf?: number;
  iat?: number;
  iss?: string;
  app_metadata?: { role?: string };
  user_metadata?: Record<string, unknown>;
}

interface JwkKey {
  kid?: string;
  kty: string;
  alg?: string;
  use?: string;
  crv?: string;
  x?: string;
  y?: string;
  n?: string;
  e?: string;
}

const JWKS_TTL_MS = 5 * 60_000;
let jwksCache: { keys: JwkKey[]; fetchedAt: number } | null = null;

function parseExpiresInSeconds(value: string): number {
  const match = /^(\d+)([smhd]?)$/i.exec(value.trim());
  if (!match) return 7 * 86_400;
  const amount = Number(match[1]);
  switch ((match[2] || 's').toLowerCase()) {
    case 'm':
      return amount * 60;
    case 'h':
      return amount * 3600;
    case 'd':
      return amount * 86_400;
    default:
      return amount;
  }
}

export function signLocalJwt(payload: Omit<JwtPayload, 'iat' | 'exp'>): string {
  const now = Math.floor(Date.now() / 1000);
  const fullPayload: JwtPayload = {
    ...payload,
    iat: now,
    exp: now + parseExpiresInSeconds(env.jwtExpiresIn),
  };
  const headerSegment = Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' })).toString('base64url');
  const payloadSegment = Buffer.from(JSON.stringify(fullPayload)).toString('base64url');
  const signingInput = `${headerSegment}.${payloadSegment}`;
  const signature = createHmac('sha256', env.jwtSecret).update(signingInput).digest('base64url');
  return `${signingInput}.${signature}`;
}

export function verifyLocalJwt(token: string): JwtPayload | null {
  const parts = token.split('.');
  if (parts.length !== 3) return null;
  const [headerSeg, payloadSeg, sigSeg] = parts;

  try {
    const header = JSON.parse(Buffer.from(headerSeg, 'base64url').toString('utf8')) as { alg?: string };
    if (header.alg !== 'HS256') return null;

    const expectedSig = createHmac('sha256', env.jwtSecret).update(`${headerSeg}.${payloadSeg}`).digest();
    const actualSig = Buffer.from(sigSeg, 'base64url');
    if (expectedSig.length !== actualSig.length || !timingSafeEqual(expectedSig, actualSig)) {
      return null;
    }

    const payload = JSON.parse(Buffer.from(payloadSeg, 'base64url').toString('utf8')) as JwtPayload;
    const now = Math.floor(Date.now() / 1000);
    if (typeof payload.exp === 'number' && payload.exp <= now) return null;
    if (typeof payload.nbf === 'number' && payload.nbf > now) return null;
    return payload;
  } catch {
    return null;
  }
}

async function fetchJwks(forceRefresh = false): Promise<JwkKey[]> {
  if (!env.supabaseJwksUrl) return [];
  if (!forceRefresh && jwksCache && Date.now() - jwksCache.fetchedAt < JWKS_TTL_MS) {
    return jwksCache.keys;
  }

  const response = await fetch(env.supabaseJwksUrl, {
    headers: { Accept: 'application/json' },
  });
  if (!response.ok) {
    throw new Error(`Failed to fetch JWKS (${response.status})`);
  }
  const data = (await response.json()) as { keys?: JwkKey[] };
  const keys = Array.isArray(data.keys) ? data.keys : [];
  jwksCache = { keys, fetchedAt: Date.now() };
  return keys;
}

export async function verifySupabaseJwt(token: string): Promise<JwtPayload | null> {
  if (!env.supabaseJwksUrl) return null;
  const parts = token.split('.');
  if (parts.length !== 3) return null;
  const [headerSeg, payloadSeg, sigSeg] = parts;

  try {
    const header = JSON.parse(Buffer.from(headerSeg, 'base64url').toString('utf8')) as {
      alg?: string;
      kid?: string;
    };
    if (!header.alg || header.alg === 'HS256') return null;

    let keys = await fetchJwks(false);
    let jwk = header.kid ? keys.find((k) => k.kid === header.kid) : keys[0];
    if (!jwk && header.kid) {
      keys = await fetchJwks(true);
      jwk = keys.find((k) => k.kid === header.kid);
    }
    if (!jwk) return null;

    const publicKey = createPublicKey({ key: jwk as unknown as CryptoJsonWebKey, format: 'jwk' });
    const signingInput = Buffer.from(`${headerSeg}.${payloadSeg}`);
    const signature = Buffer.from(sigSeg, 'base64url');

    let valid = false;
    if (header.alg === 'ES256') {
      valid = cryptoVerify('sha256', signingInput, { key: publicKey, dsaEncoding: 'ieee-p1363' }, signature);
    } else if (header.alg === 'RS256') {
      valid = cryptoVerify('sha256', signingInput, publicKey, signature);
    } else if (header.alg === 'EdDSA') {
      valid = cryptoVerify(null, signingInput, publicKey, signature);
    }

    if (!valid) return null;

    const payload = JSON.parse(Buffer.from(payloadSeg, 'base64url').toString('utf8')) as JwtPayload;
    const now = Math.floor(Date.now() / 1000);
    if (typeof payload.exp === 'number' && payload.exp <= now) return null;
    if (typeof payload.nbf === 'number' && payload.nbf > now) return null;
    if (env.supabaseUrl && payload.iss && payload.iss !== `${env.supabaseUrl}/auth/v1`) {
      return null;
    }
    return payload;
  } catch {
    return null;
  }
}
