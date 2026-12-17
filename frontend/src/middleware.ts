import { NextResponse, type NextRequest } from 'next/server';
import { isAdminMetadataRole, isAllowlistedAdminEmail, parseAdminEmails } from '@/lib/admin/auth';
import { updateSession } from '@/lib/supabase/middleware';

export async function middleware(req: NextRequest) {
  const { response, user } = await updateSession(req);
  const isLoginRoute = req.nextUrl.pathname === '/admin/login';

  const hasEdgeAdminSignal =
    Boolean(user) &&
    (isAdminMetadataRole(user?.app_metadata) || isAllowlistedAdminEmail(user?.email));

  if (isLoginRoute) {
    if (hasEdgeAdminSignal) {
      const url = req.nextUrl.clone();
      url.pathname = '/admin';
      url.search = '';
      return NextResponse.redirect(url);
    }
    return response;
  }

  if (user) {
    const allowlistConfigured = parseAdminEmails().size > 0;
    if (hasEdgeAdminSignal || !allowlistConfigured) {
      // Final DB/role enforcement also runs in requireAdmin() on every admin page & action.
      return response;
    }

    const url = req.nextUrl.clone();
    url.pathname = '/admin/login';
    url.searchParams.set('error', 'unauthorized');
    const redirectResponse = NextResponse.redirect(url);
    response.cookies.getAll().forEach((cookie) => {
      redirectResponse.cookies.set(cookie);
    });
    return redirectResponse;
  }

  const url = req.nextUrl.clone();
  url.pathname = '/admin/login';
  const redirectResponse = NextResponse.redirect(url);
  response.cookies.getAll().forEach((cookie) => {
    redirectResponse.cookies.set(cookie);
  });
  return redirectResponse;
}

export const config = { matcher: ['/admin/:path*'] };
