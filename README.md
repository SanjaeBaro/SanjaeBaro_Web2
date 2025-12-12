# 산재 바로 (Sanjae Baro) - 산업재해 보상 자동화 웹서비스

## 프로젝트 개요
산업재해 전문 노무사가 설계한 AI 기반 산재보상 자동화 서비스

## 기술 스택
- **Frontend**: Next.js 14 (App Router), React, TypeScript, Tailwind CSS
- **Backend**: Next.js API Routes, Node.js
- **Database**: PostgreSQL
- **Storage**: AWS S3
- **Authentication**: JWT (httpOnly Cookie)
- **Security**: Helmet, CORS, Rate Limiting, Input Validation

## 프로젝트 구조

```
SanjaeBaro_Web2/
├── app/                          # Next.js App Router
│   ├── (auth)/                   # 인증 관련 페이지
│   │   ├── login/
│   │   └── register/
│   ├── (main)/                   # 메인 페이지
│   │   └── page.tsx
│   ├── survey/                   # 설문 페이지
│   │   └── [step]/
│   ├── analysis/                 # AI 분석 대기 페이지
│   ├── upload/                   # PDF 업로드 페이지
│   ├── payment/                  # 결제 안내 페이지
│   ├── api/                      # API Routes
│   │   ├── auth/
│   │   ├── survey/
│   │   ├── upload/
│   │   └── payment/
│   └── layout.tsx
├── components/                   # React 컴포넌트
│   ├── ui/                       # 공통 UI 컴포넌트
│   ├── auth/                     # 인증 관련 컴포넌트
│   ├── survey/                   # 설문 관련 컴포넌트
│   └── layout/                   # 레이아웃 컴포넌트
├── lib/                          # 유틸리티 및 헬퍼
│   ├── db/                       # 데이터베이스 연결
│   ├── auth/                     # 인증 관련 함수
│   ├── validation/               # 입력값 검증
│   ├── security/                 # 보안 관련 함수
│   └── utils/                    # 공통 유틸리티
├── middleware/                   # Next.js 미들웨어
├── types/                        # TypeScript 타입 정의
├── config/                       # 설정 파일
└── prisma/                       # Prisma ORM (DB 스키마, 마이그레이션)
```

## 주요 기능

1. **회원가입/로그인**: 전화번호 인증 기반 회원가입 및 JWT 인증
2. **동적 설문**: 사용자 선택에 따른 단계별 설문 진행
3. **AI 분석**: 설문 결과 기반 승인 가능성 예측
4. **PDF 업로드**: 클라이언트/서버 검증 및 S3 저장
5. **결제 안내**: 무통장 입금 안내 페이지

## 보안 기능

- JWT 기반 인증 (httpOnly Cookie)
- 전화번호 인증 (6자리, 유효시간, 재요청 제한)
- 입력값 검증 및 Sanitization
- SQL Injection 방어 (Prisma ORM)
- XSS 방어 (React 기본 + 추가 Sanitization)
- CSRF 방어 (SameSite Cookie)
- Rate Limiting
- CORS 설정

## 시작하기

### 환경 변수 설정
`.env.local` 파일을 생성하고 다음 변수들을 설정하세요:

```env
# Database
DATABASE_URL="postgresql://user:password@localhost:5432/sanjae_baro"

# JWT
JWT_SECRET="your-secret-key"
JWT_EXPIRES_IN="7d"

# AWS S3
AWS_ACCESS_KEY_ID="your-access-key"
AWS_SECRET_ACCESS_KEY="your-secret-key"
AWS_REGION="ap-northeast-2"
AWS_S3_BUCKET="sanjae-baro-uploads"

# SMS (전화번호 인증)
SMS_API_KEY="your-sms-api-key"
SMS_API_SECRET="your-sms-api-secret"
SMS_SENDER_PHONE="01012345678"

# App
NEXT_PUBLIC_APP_URL="http://localhost:3000"
```

### 설치 및 실행

```bash
# 의존성 설치
npm install

# 데이터베이스 마이그레이션
npx prisma migrate dev

# 개발 서버 실행
npm run dev
```

## API 명세

자세한 API 명세는 `docs/API.md`를 참조하세요.

## 데이터베이스 스키마

자세한 스키마는 `prisma/schema.prisma`를 참조하세요.

