import { NextRequest, NextResponse } from 'next/server';
import { phoneVerificationVerifySchema } from '@/lib/validation/schemas';
import { verifyPhoneCode } from '@/lib/security/phone-verification';
import { sanitizeInput } from '@/lib/validation/schemas';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { phone, code } = body;

    // 입력값 검증
    const validationResult = phoneVerificationVerifySchema.safeParse({
      phone: sanitizeInput(phone),
      code: sanitizeInput(code),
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

    // 인증번호 확인
    const result = await verifyPhoneCode(
      validationResult.data.phone,
      validationResult.data.code
    );

    if (!result.success) {
      return NextResponse.json(
        {
          success: false,
          error: result.message,
        },
        { status: 400 }
      );
    }

    return NextResponse.json({
      success: true,
      message: result.message,
    });
  } catch (error) {
    console.error('Phone verification verify error:', error);
    return NextResponse.json(
      {
        success: false,
        error: '인증번호 확인 중 오류가 발생했습니다.',
      },
      { status: 500 }
    );
  }
}

