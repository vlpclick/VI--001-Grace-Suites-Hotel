import { NextResponse, type NextRequest } from 'next/server';
import {
  ADMIN_COOKIE,
  ADMIN_REFRESH_COOKIE,
  verifyAdminTokenForEdge,
} from '@/lib/admin/auth';

interface RefreshResponse {
  success: boolean;
  data?: {
    token: string;
    refreshToken: string;
  };
}

function backendBaseUrl(): string {
  return (
    process.env.BACKEND_URL ||
    process.env.NEXT_PUBLIC_BACKEND_URL ||
    'http://127.0.0.1:5001'
  ).replace(/\/+$/, '');
}

export async function middleware(req: NextRequest) {
  const token = req.cookies.get(ADMIN_COOKIE)?.value;
  const verified = await verifyAdminTokenForEdge(token);
  const isLoginRoute = req.nextUrl.pathname === '/admin/login';

  if (isLoginRoute) {
    if (verified) {
      const url = req.nextUrl.clone();
      url.pathname = '/admin';
      url.search = '';
      return NextResponse.redirect(url);
    }
    return NextResponse.next();
  }

  if (verified) {
    return NextResponse.next();
  }

  const refreshToken = req.cookies.get(ADMIN_REFRESH_COOKIE)?.value;
  if (refreshToken) {
    try {
      const response = await fetch(`${backendBaseUrl()}/api/v1/auth/refresh`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refreshToken }),
        cache: 'no-store',
      });
      if (response.ok) {
        const body = (await response.json()) as RefreshResponse;
        if (body.success && body.data?.token && body.data.refreshToken) {
          const nextResponse = NextResponse.next();
          nextResponse.cookies.set(ADMIN_COOKIE, body.data.token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'lax',
            path: '/',
            maxAge: 60 * 15,
          });
          nextResponse.cookies.set(ADMIN_REFRESH_COOKIE, body.data.refreshToken, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'lax',
            path: '/',
            maxAge: 60 * 60 * 24 * 30,
          });
          return nextResponse;
        }
      }
    } catch (error) {
      console.error('Unable to refresh the admin session.', error);
    }
  }

  const url = req.nextUrl.clone();
  url.pathname = '/admin/login';
  const redirectResponse = NextResponse.redirect(url);
  redirectResponse.cookies.delete(ADMIN_COOKIE);
  redirectResponse.cookies.delete(ADMIN_REFRESH_COOKIE);
  return redirectResponse;
}

export const config = { matcher: ['/admin/:path*'] };
