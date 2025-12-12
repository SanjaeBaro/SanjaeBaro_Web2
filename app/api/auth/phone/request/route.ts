import { NextRequest, NextResponse } from 'next/server';
import { phoneVerificationRequestSchema } from '@/lib/validation/schemas';
import { requestPhoneVerification } from '@/lib/security/phone-verification';
import { phoneVerificationRateLimit } from '@/lib/security/rate-limit';
import { sanitizeInput } from '@/lib/validation/schemas';

export async function POST(request: NextRequest) {
  try {
    // Rate Limiting 확인
    const rateLimitResult = phoneVerificationRateLimit(request);
    if (!rateLimitResult.allowed) {
      return NextResponse.json(
        {
          success: false,
          error: '인증번호 재요청은 1분 후에 가능합니다.',
        },
        { status: 429 }
      );
    }

    const body = await request.json();
    const { phone } = body;

    // 입력값 검증
    const validationResult = phoneVerificationRequestSchema.safeParse({
      phone: sanitizeInput(phone),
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

    // 인증번호 요청
    const result = await requestPhoneVerification(validationResult.data.phone);

    if (!result.success) {
      return NextResponse.json(
        {
          success: false,
          error: result.message,
        },
        { status: 400 }
      );
    }

    // 개발 모드에서만 인증번호 반환 (프로덕션에서는 제거)
    return NextResponse.json({
      success: true,
      message: result.message,
      ...(process.env.NODE_ENV === 'development' && { code: result.code }),
      expiresAt: result.expiresAt,
    });
  } catch (error) {
    console.error('Phone verification request error:', error);
    return NextResponse.json(
      {
        success: false,
        error: '인증번호 발송 중 오류가 발생했습니다.',
      },
      { status: 500 }
    );
  }
}

