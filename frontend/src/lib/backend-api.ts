import 'server-only';

import { headers } from 'next/headers';

export class BackendApiError extends Error {
  constructor(
    message: string,
    public readonly statusCode: number,
  ) {
    super(message);
    this.name = 'BackendApiError';
  }
}

function getBackendBaseUrl(): string {
  return (process.env.BACKEND_URL || process.env.NEXT_PUBLIC_BACKEND_URL || 'http://127.0.0.1:5001')
    .trim()
    .replace(/\/+$/, '');
}

interface BackendEnvelope<T> {
  success: boolean;
  statusCode: number;
  message: string;
  data: T;
}

export async function backendFetch<T>(
  path: string,
  options: RequestInit & { token?: string } = {},
): Promise<T> {
  const { token, headers: extraHeaders, ...init } = options;
  const reqHeaders = new Headers(extraHeaders);

  if (!reqHeaders.has('Content-Type') && init.body) {
    reqHeaders.set('Content-Type', 'application/json');
  }
  if (token) {
    reqHeaders.set('Authorization', `Bearer ${token}`);
  }

  try {
    const incoming = await headers();
    const forwardedFor = incoming.get('x-forwarded-for');
    const realIp = incoming.get('x-real-ip');
    if (forwardedFor && !reqHeaders.has('x-forwarded-for')) {
      reqHeaders.set('x-forwarded-for', forwardedFor);
    }
    if (realIp && !reqHeaders.has('x-real-ip')) {
      reqHeaders.set('x-real-ip', realIp);
    }
  } catch {
    // headers() is unavailable outside a request context.
  }

  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  const targetUrl = `${getBackendBaseUrl()}/api/v1${normalizedPath}`;

  let response: Response;
  try {
    response = await fetch(targetUrl, {
      ...init,
      headers: reqHeaders,
      cache: 'no-store',
    });
  } catch {
    throw new BackendApiError(
      `Backend API is unreachable at ${getBackendBaseUrl()}. Make sure the Express backend server is running.`,
      503,
    );
  }

  const payload = (await response.json().catch(() => null)) as BackendEnvelope<T> | null;
  if (!response.ok || !payload?.success) {
    throw new BackendApiError(
      payload?.message || `Backend request failed (${response.status}).`,
      payload?.statusCode || response.status || 503,
    );
  }

  return payload.data;
}
