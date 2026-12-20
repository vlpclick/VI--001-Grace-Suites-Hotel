import { createHmac, timingSafeEqual } from 'node:crypto';
import { env } from '../config/env';

export interface JwtPayload {
  sub?: string;
  email?: string;
  role?: string;
  sessionId?: string;
  exp?: number;
  nbf?: number;
  iat?: number;
}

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

export function signLocalJwt(
  payload: Omit<JwtPayload, 'iat' | 'exp'>,
  expiresInSeconds?: number,
): string {
  const now = Math.floor(Date.now() / 1000);
  const ttl = expiresInSeconds ?? parseExpiresInSeconds(env.jwtExpiresIn);
  const fullPayload: JwtPayload = {
    ...payload,
    iat: now,
    exp: now + ttl,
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
