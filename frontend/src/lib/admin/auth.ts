export const ADMIN_COOKIE = 'gs_admin_token';
export const ADMIN_REFRESH_COOKIE = 'gs_admin_refresh';

const encoder = new TextEncoder();

export function parseAdminEmails(): Set<string> {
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

export function isAllowlistedAdminEmail(email?: string | null): boolean {
  if (!email) return false;
  return parseAdminEmails().has(email.trim().toLowerCase());
}

export function isAdminRole(role?: unknown): boolean {
  if (typeof role !== 'string') return false;
  const normalized = role.trim().toLowerCase();
  return normalized === 'admin' || normalized === 'staff';
}

function base64UrlToUint8Array(segment: string): Uint8Array {
  const padded = segment.replace(/-/g, '+').replace(/_/g, '/').padEnd(Math.ceil(segment.length / 4) * 4, '=');
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

function decodeJwtSegment<T>(segment: string): T | null {
  try {
    const bytes = base64UrlToUint8Array(segment);
    return JSON.parse(new TextDecoder().decode(bytes)) as T;
  } catch {
    return null;
  }
}

export async function verifyAdminTokenForEdge(
  token?: string,
): Promise<{ sub: string; email: string; role: string } | null> {
  if (!token) return null;
  const parts = token.split('.');
  if (parts.length !== 3) return null;
  const [headerSeg, payloadSeg, sigSeg] = parts;

  const header = decodeJwtSegment<{ alg?: string }>(headerSeg);
  const payload = decodeJwtSegment<{
    sub?: string;
    email?: string;
    role?: string;
    exp?: number;
    nbf?: number;
  }>(payloadSeg);

  if (!header || header.alg !== 'HS256' || !payload?.sub || !payload?.email) {
    return null;
  }

  const now = Math.floor(Date.now() / 1000);
  if (typeof payload.exp === 'number' && payload.exp <= now) return null;
  if (typeof payload.nbf === 'number' && payload.nbf > now) return null;

  const secret = (process.env.JWT_SECRET || process.env.AUTH_SECRET || '').trim();
  if (!secret) return null;

  const key = await crypto.subtle.importKey(
    'raw',
    encoder.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['verify'],
  );
  const sigBytes = base64UrlToUint8Array(sigSeg);
  const signingBytes = encoder.encode(`${headerSeg}.${payloadSeg}`);
  const valid = await crypto.subtle.verify(
    'HMAC',
    key,
    sigBytes.buffer as ArrayBuffer,
    signingBytes,
  );
  if (!valid) return null;

  const authorized = isAdminRole(payload.role) || isAllowlistedAdminEmail(payload.email);
  if (!authorized) return null;

  return {
    sub: payload.sub,
    email: payload.email.trim().toLowerCase(),
    role: payload.role ?? 'admin',
  };
}
