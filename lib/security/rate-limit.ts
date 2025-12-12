import { NextRequest } from 'next/server';

// 메모리 기반 Rate Limiter (프로덕션에서는 Redis 사용 권장)
interface RateLimitStore {
  [key: string]: {
    count: number;
    resetTime: number;
  };
}

const store: RateLimitStore = {};

// 주기적으로 만료된 항목 정리 (메모리 누수 방지)
setInterval(() => {
  const now = Date.now();
  Object.keys(store).forEach((key) => {
    if (store[key].resetTime < now) {
      delete store[key];
    }
  });
}, 60000); // 1분마다 정리

export interface RateLimitOptions {
  windowMs: number; // 시간 윈도우 (밀리초)
  maxRequests: number; // 최대 요청 수
  keyGenerator?: (request: NextRequest) => string; // 키 생성 함수
}

export function rateLimit(options: RateLimitOptions) {
  const { windowMs, maxRequests, keyGenerator } = options;

  return (request: NextRequest): { allowed: boolean; remaining: number; resetTime: number } => {
    const key = keyGenerator
      ? keyGenerator(request)
      : request.ip || request.headers.get('x-forwarded-for') || 'unknown';

    const now = Date.now();
    const record = store[key];

    if (!record || record.resetTime < now) {
      // 새로운 윈도우 시작
      store[key] = {
        count: 1,
        resetTime: now + windowMs,
      };
      return {
        allowed: true,
        remaining: maxRequests - 1,
        resetTime: now + windowMs,
      };
    }

    if (record.count >= maxRequests) {
      return {
        allowed: false,
        remaining: 0,
        resetTime: record.resetTime,
      };
    }

    record.count++;
    return {
      allowed: true,
      remaining: maxRequests - record.count,
      resetTime: record.resetTime,
    };
  };
}

// 전화번호 인증 요청 제한 (1분에 1회, 1시간에 5회)
export const phoneVerificationRateLimit = rateLimit({
  windowMs: 60 * 1000, // 1분
  maxRequests: 1,
  keyGenerator: (req) => {
    const body = req.body as any;
    return `phone_verification:${body?.phone || 'unknown'}`;
  },
});

// 로그인 시도 제한 (15분에 5회)
export const loginRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000, // 15분
  maxRequests: 5,
  keyGenerator: (req) => {
    const ip = req.ip || req.headers.get('x-forwarded-for') || 'unknown';
    return `login:${ip}`;
  },
});

// API 요청 제한 (1분에 60회)
export const apiRateLimit = rateLimit({
  windowMs: 60 * 1000, // 1분
  maxRequests: 60,
  keyGenerator: (req) => {
    const ip = req.ip || req.headers.get('x-forwarded-for') || 'unknown';
    return `api:${ip}`;
  },
});

