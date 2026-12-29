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

export interface BackendFetchOptions extends RequestInit {
  token?: string;
  /** Request timeout in milliseconds before aborting (default 8000ms). */
  timeoutMs?: number;
  /** Skip reading Next.js request headers so static/ISR routes stay cacheable. */
  skipForwardedHeaders?: boolean;
  /** Next.js fetch cache revalidation config. */
  next?: {
    revalidate?: number | false;
    tags?: string[];
  };
}

export async function backendFetch<T>(
  path: string,
  options: BackendFetchOptions = {},
): Promise<T> {
  const {
    token,
    timeoutMs = 8000,
    skipForwardedHeaders = false,
    headers: extraHeaders,
    ...init
  } = options;
  const reqHeaders = new Headers(extraHeaders);

  if (!reqHeaders.has('Content-Type') && init.body) {
    reqHeaders.set('Content-Type', 'application/json');
  }
  if (token) {
    reqHeaders.set('Authorization', `Bearer ${token}`);
  }

  if (!skipForwardedHeaders) {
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
  }

  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  const targetUrl = `${getBackendBaseUrl()}/api/v1${normalizedPath}`;
  const timeoutSignal = timeoutMs > 0 ? AbortSignal.timeout(timeoutMs) : undefined;
  const signal =
    init.signal && timeoutSignal && typeof AbortSignal.any === 'function'
      ? AbortSignal.any([init.signal, timeoutSignal])
      : (init.signal ?? timeoutSignal);

  const hasNextCacheConfig = 'next' in init && init.next !== undefined;
  const fetchInit: RequestInit & { next?: { revalidate?: number | false; tags?: string[] } } = {
    ...init,
    headers: reqHeaders,
    signal,
    ...(init.cache === undefined && !hasNextCacheConfig ? { cache: 'no-store' as const } : {}),
  };

  let response: Response;
  try {
    response = await fetch(targetUrl, fetchInit);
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
