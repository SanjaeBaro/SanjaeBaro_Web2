import { NextRequest, NextResponse } from 'next/server';
import { clearAuthCookie } from '@/lib/auth/cookies';

export async function POST(request: NextRequest) {
  const response = NextResponse.json({
    success: true,
    message: '로그아웃되었습니다.',
  });

  clearAuthCookie(response);

  return response;
}

