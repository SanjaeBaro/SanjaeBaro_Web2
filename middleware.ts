import { NextRequest, NextResponse } from 'next/server';
import { getAuthPayload } from '@/lib/auth/cookies';
import { apiRateLimit } from '@/lib/security/rate-limit';

// 인증이 필요한 경로
const protectedPaths = ['/survey', '/upload', '/analysis', '/payment'];
const authPaths = ['/login', '/register'];

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const authPayload = getAuthPayload(request);

  // Rate Limiting 적용
  const rateLimitResult = apiRateLimit(request);
  if (!rateLimitResult.allowed) {
    return NextResponse.json(
      { success: false, error: 'Too many requests. Please try again later.' },
      { status: 429 }
    );
  }

  // 인증이 필요한 경로 확인
  const isProtectedPath = protectedPaths.some((path) => pathname.startsWith(path));
  const isAuthPath = authPaths.some((path) => pathname.startsWith(path));

  // 인증이 필요한 경로인데 인증되지 않은 경우
  if (isProtectedPath && !authPayload) {
    const loginUrl = new URL('/login', request.url);
    loginUrl.searchParams.set('redirect', pathname);
    return NextResponse.redirect(loginUrl);
  }

  // 이미 로그인한 사용자가 인증 페이지에 접근하는 경우
  if (isAuthPath && authPayload) {
    return NextResponse.redirect(new URL('/', request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     */
    '/((?!api|_next/static|_next/image|favicon.ico).*)',
  ],
};

