import { NextRequest, NextResponse } from 'next/server';
import { loginSchema } from '@/lib/validation/schemas';
import { verifyPassword } from '@/lib/auth/password';
import { setAuthCookie } from '@/lib/auth/cookies';
import { prisma } from '@/lib/db/prisma';
import { loginRateLimit } from '@/lib/security/rate-limit';
import { sanitizeInput } from '@/lib/validation/schemas';

export async function POST(request: NextRequest) {
  try {
    // Rate Limiting 확인
    const rateLimitResult = loginRateLimit(request);
    if (!rateLimitResult.allowed) {
      return NextResponse.json(
        {
          success: false,
          error: '로그인 시도 횟수를 초과했습니다. 잠시 후 다시 시도해주세요.',
        },
        { status: 429 }
      );
    }

    const body = await request.json();
    const { phone, password } = body;

    // 입력값 검증
    const validationResult = loginSchema.safeParse({
      phone: sanitizeInput(phone),
      password: sanitizeInput(password),
    });

    if (!validationResult.success) {
      return NextResponse.json(
        {
          success: false,
          error: validationResult.error.errors[0].message,
        },
        { status: 400 }
      );
    }

    const { phone: validatedPhone, password: validatedPassword } = validationResult.data;

    // 전화번호 정규화
    const normalizedPhone = validatedPhone.replace(/-/g, '');

    // 사용자 조회
    const user = await prisma.user.findUnique({
      where: { phone: normalizedPhone },
    });

    if (!user) {
      return NextResponse.json(
        {
          success: false,
          error: '전화번호 또는 비밀번호가 일치하지 않습니다.',
        },
        { status: 401 }
      );
    }

    // 비밀번호 확인
    if (!user.passwordHash) {
      return NextResponse.json(
        {
          success: false,
          error: '비밀번호가 설정되지 않은 계정입니다. 회원가입을 진행해주세요.',
        },
        { status: 401 }
      );
    }

    const isPasswordValid = await verifyPassword(validatedPassword, user.passwordHash);
    if (!isPasswordValid) {
      return NextResponse.json(
        {
          success: false,
          error: '전화번호 또는 비밀번호가 일치하지 않습니다.',
        },
        { status: 401 }
      );
    }

    // JWT 토큰 생성 및 쿠키 설정
    const response = NextResponse.json({
      success: true,
      data: {
        user: {
          id: user.id,
          name: user.name,
          phone: user.phone,
          phoneVerified: user.phoneVerified,
        },
      },
      message: '로그인되었습니다.',
    });

    setAuthCookie(response, user.id, user.phone);

    return response;
  } catch (error) {
    console.error('Login error:', error);
    return NextResponse.json(
      {
        success: false,
        error: '로그인 중 오류가 발생했습니다.',
      },
      { status: 500 }
    );
  }
}

