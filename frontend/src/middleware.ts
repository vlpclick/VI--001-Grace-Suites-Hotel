import { NextResponse, type NextRequest } from 'next/server';
import { ADMIN_COOKIE, verifyAdminTokenForEdge } from '@/lib/admin/auth';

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

  const url = req.nextUrl.clone();
  url.pathname = '/admin/login';
  return NextResponse.redirect(url);
}

export const config = { matcher: ['/admin/:path*'] };
