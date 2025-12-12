import { z } from 'zod';

// 전화번호 검증 (한국 형식: 010-1234-5678 또는 01012345678)
export const phoneSchema = z
  .string()
  .regex(/^01[0-9]-?[0-9]{3,4}-?[0-9]{4}$/, '올바른 전화번호 형식이 아닙니다.');

// 인증번호 검증 (6자리 숫자)
export const verificationCodeSchema = z
  .string()
  .length(6, '인증번호는 6자리여야 합니다.')
  .regex(/^\d{6}$/, '인증번호는 숫자만 입력 가능합니다.');

// 회원가입 스키마
export const registerSchema = z.object({
  name: z
    .string()
    .min(2, '이름은 최소 2자 이상이어야 합니다.')
    .max(50, '이름은 최대 50자까지 입력 가능합니다.')
    .regex(/^[가-힣a-zA-Z\s]+$/, '이름은 한글 또는 영문만 입력 가능합니다.'),
  phone: phoneSchema,
  verificationCode: verificationCodeSchema,
  password: z
    .string()
    .min(8, '비밀번호는 최소 8자 이상이어야 합니다.')
    .max(100, '비밀번호는 최대 100자까지 입력 가능합니다.')
    .regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/, '비밀번호는 대소문자와 숫자를 포함해야 합니다.')
    .optional(),
});

// 로그인 스키마
export const loginSchema = z.object({
  phone: phoneSchema,
  password: z.string().min(1, '비밀번호를 입력해주세요.'),
});

// 전화번호 인증 요청 스키마
export const phoneVerificationRequestSchema = z.object({
  phone: phoneSchema,
});

// 전화번호 인증 확인 스키마
export const phoneVerificationVerifySchema = z.object({
  phone: phoneSchema,
  code: verificationCodeSchema,
});

// 설문 답변 스키마
export const surveyAnswerSchema = z.object({
  questionId: z.string().min(1, '질문 ID가 필요합니다.'),
  answer: z.union([
    z.string(),
    z.number(),
    z.boolean(),
    z.array(z.string()),
  ]),
});

// 파일 업로드 검증
export const fileUploadSchema = z.object({
  fileName: z.string().min(1),
  mimeType: z.enum(['application/pdf'], {
    errorMap: () => ({ message: 'PDF 파일만 업로드 가능합니다.' }),
  }),
  fileSize: z.number().max(10 * 1024 * 1024, '파일 크기는 10MB를 초과할 수 없습니다.'), // 10MB
});

// 결제 정보 스키마
export const paymentSchema = z.object({
  amount: z.number().positive('결제 금액은 양수여야 합니다.'),
  method: z.enum(['bank_transfer', 'card'], {
    errorMap: () => ({ message: '올바른 결제 방법을 선택해주세요.' }),
  }),
  bankName: z.string().optional(),
  accountNumber: z.string().optional(),
  accountHolder: z.string().optional(),
});

// 입력값 Sanitization 함수
export function sanitizeInput(input: string): string {
  return input
    .trim()
    .replace(/[<>]/g, '') // XSS 방지: < > 제거
    .replace(/javascript:/gi, '') // javascript: 프로토콜 제거
    .replace(/on\w+=/gi, ''); // 이벤트 핸들러 제거
}

// HTML 이스케이프
export function escapeHtml(text: string): string {
  const map: Record<string, string> = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#039;',
  };
  return text.replace(/[&<>"']/g, (m) => map[m]);
}

