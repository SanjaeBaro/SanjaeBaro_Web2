import { prisma } from '@/lib/db/prisma';
import { addMinutes, isAfter } from 'date-fns';

// 인증번호 생성 (6자리 숫자)
export function generateVerificationCode(): string {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

// 인증번호 유효시간 (분)
const VERIFICATION_EXPIRY_MINUTES = 5;

// 재요청 제한 시간 (초)
const REQUEST_THROTTLE_SECONDS = 60;

// 최대 재요청 횟수 (1시간 내)
const MAX_REQUESTS_PER_HOUR = 5;

export interface PhoneVerificationResult {
  success: boolean;
  code?: string;
  message: string;
  expiresAt?: Date;
}

/**
 * 전화번호 인증 요청 처리
 * - 재요청 제한 확인
 * - 인증번호 생성 및 저장
 * - SMS 발송 (실제 구현 필요)
 */
export async function requestPhoneVerification(
  phone: string
): Promise<PhoneVerificationResult> {
  // 전화번호 정규화 (하이픈 제거)
  const normalizedPhone = phone.replace(/-/g, '');

  // 최근 인증 요청 확인
  const recentVerification = await prisma.phoneVerification.findFirst({
    where: {
      phone: normalizedPhone,
      verified: false,
    },
    orderBy: {
      createdAt: 'desc',
    },
  });

  // 재요청 제한 확인 (60초 이내 재요청 방지)
  if (recentVerification) {
    const throttleTime = new Date(
      recentVerification.lastRequestAt.getTime() + REQUEST_THROTTLE_SECONDS * 1000
    );
    if (isAfter(new Date(), throttleTime) === false) {
      const remainingSeconds = Math.ceil(
        (throttleTime.getTime() - Date.now()) / 1000
      );
      return {
        success: false,
        message: `인증번호 재요청은 ${remainingSeconds}초 후에 가능합니다.`,
      };
    }
  }

  // 1시간 내 요청 횟수 확인
  const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);
  const requestCount = await prisma.phoneVerification.count({
    where: {
      phone: normalizedPhone,
      createdAt: {
        gte: oneHourAgo,
      },
    },
  });

  if (requestCount >= MAX_REQUESTS_PER_HOUR) {
    return {
      success: false,
      message: '1시간 내 최대 요청 횟수를 초과했습니다. 잠시 후 다시 시도해주세요.',
    };
  }

  // 인증번호 생성
  const code = generateVerificationCode();
  const expiresAt = addMinutes(new Date(), VERIFICATION_EXPIRY_MINUTES);

  // 기존 미인증 코드들 만료 처리
  await prisma.phoneVerification.updateMany({
    where: {
      phone: normalizedPhone,
      verified: false,
    },
    data: {
      verified: true, // 만료 처리
    },
  });

  // 새 인증번호 저장
  const verification = await prisma.phoneVerification.create({
    data: {
      phone: normalizedPhone,
      code,
      expiresAt,
      requestCount: recentVerification ? recentVerification.requestCount + 1 : 1,
      lastRequestAt: new Date(),
    },
  });

  // TODO: 실제 SMS 발송 API 연동
  // await sendSMS(normalizedPhone, code);

  console.log(`[개발 모드] 인증번호: ${code} (전화번호: ${normalizedPhone})`);

  return {
    success: true,
    code, // 개발 모드에서만 반환
    message: '인증번호가 발송되었습니다.',
    expiresAt: verification.expiresAt,
  };
}

/**
 * 인증번호 확인
 */
export async function verifyPhoneCode(
  phone: string,
  code: string
): Promise<{ success: boolean; message: string }> {
  const normalizedPhone = phone.replace(/-/g, '');

  const verification = await prisma.phoneVerification.findFirst({
    where: {
      phone: normalizedPhone,
      code,
      verified: false,
    },
    orderBy: {
      createdAt: 'desc',
    },
  });

  if (!verification) {
    return {
      success: false,
      message: '인증번호가 일치하지 않습니다.',
    };
  }

  // 만료 확인
  if (isAfter(new Date(), verification.expiresAt)) {
    return {
      success: false,
      message: '인증번호가 만료되었습니다. 다시 요청해주세요.',
    };
  }

  // 인증 완료 처리
  await prisma.phoneVerification.update({
    where: {
      id: verification.id,
    },
    data: {
      verified: true,
    },
  });

  return {
    success: true,
    message: '인증이 완료되었습니다.',
  };
}

