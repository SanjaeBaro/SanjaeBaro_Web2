import { NextRequest, NextResponse } from 'next/server';
import { registerSchema } from '@/lib/validation/schemas';
import { verifyPhoneCode } from '@/lib/security/phone-verification';
import { hashPassword } from '@/lib/auth/password';
import { setAuthCookie } from '@/lib/auth/cookies';
import { generateToken } from '@/lib/auth/jwt';
import { prisma } from '@/lib/db/prisma';
import { sanitizeInput } from '@/lib/validation/schemas';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, phone, verificationCode, password } = body;

    // 입력값 검증
    const validationResult = registerSchema.safeParse({
      name: sanitizeInput(name),
      phone: sanitizeInput(phone),
      verificationCode: sanitizeInput(verificationCode),
      password: password ? sanitizeInput(password) : undefined,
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

    const { name: validatedName, phone: validatedPhone, verificationCode: code } = validationResult.data;

    // 인증번호 확인
    const verificationResult = await verifyPhoneCode(validatedPhone, code);
    if (!verificationResult.success) {
      return NextResponse.json(
        {
          success: false,
          error: verificationResult.message,
        },
        { status: 400 }
      );
    }

    // 전화번호 정규화
    const normalizedPhone = validatedPhone.replace(/-/g, '');

    // 중복 사용자 확인
    const existingUser = await prisma.user.findUnique({
      where: { phone: normalizedPhone },
    });

    if (existingUser) {
      return NextResponse.json(
        {
          success: false,
          error: '이미 등록된 전화번호입니다.',
        },
        { status: 409 }
      );
    }

    // 비밀번호 해시화 (선택사항)
    const passwordHash = validationResult.data.password
      ? await hashPassword(validationResult.data.password)
      : null;

    // 사용자 생성
    const user = await prisma.user.create({
      data: {
        name: validatedName,
        phone: normalizedPhone,
        phoneVerified: true,
        passwordHash,
      },
    });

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
      message: '회원가입이 완료되었습니다.',
    });

    setAuthCookie(response, user.id, user.phone);

    return response;
  } catch (error) {
    console.error('Registration error:', error);
    return NextResponse.json(
      {
        success: false,
        error: '회원가입 중 오류가 발생했습니다.',
      },
      { status: 500 }
    );
  }
}

