# 아키텍처 설계 문서

## 시스템 개요

산재 바로(Sanjae Baro)는 산업재해 보상 자동화 웹서비스로, Next.js 기반 풀스택 애플리케이션입니다.

---

## 기술 스택

### Frontend
- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **State Management**: React Hooks
- **Form Handling**: React 기본

### Backend
- **Framework**: Next.js API Routes
- **Language**: TypeScript
- **ORM**: Prisma
- **Authentication**: JWT (jsonwebtoken)
- **Password Hashing**: bcryptjs

### Database
- **RDBMS**: PostgreSQL
- **ORM**: Prisma Client

### Storage
- **File Storage**: AWS S3
- **SDK**: AWS SDK v2

### Security
- **Rate Limiting**: Custom implementation (메모리 기반)
- **Input Validation**: Zod
- **XSS Protection**: React 기본 + Custom Sanitization

---

## 프로젝트 구조

```
SanjaeBaro_Web2/
├── app/                          # Next.js App Router
│   ├── (auth)/                   # 인증 관련 페이지 그룹
│   │   ├── login/
│   │   │   └── page.tsx
│   │   └── register/
│   │       └── page.tsx
│   ├── (main)/                   # 메인 페이지 그룹
│   │   └── page.tsx
│   ├── survey/                   # 설문 페이지
│   │   └── [step]/
│   │       └── page.tsx
│   ├── analysis/                 # AI 분석 대기 페이지
│   │   └── page.tsx
│   ├── upload/                   # PDF 업로드 페이지
│   │   └── page.tsx
│   ├── payment/                  # 결제 안내 페이지
│   │   └── page.tsx
│   ├── api/                      # API Routes
│   │   ├── auth/
│   │   │   ├── phone/
│   │   │   │   ├── request/
│   │   │   │   │   └── route.ts
│   │   │   │   └── verify/
│   │   │   │       └── route.ts
│   │   │   ├── register/
│   │   │   │   └── route.ts
│   │   │   ├── login/
│   │   │   │   └── route.ts
│   │   │   ├── logout/
│   │   │   │   └── route.ts
│   │   │   └── me/
│   │   │       └── route.ts
│   │   ├── survey/
│   │   │   ├── submit/
│   │   │   │   └── route.ts
│   │   │   └── result/
│   │   │       └── [id]/
│   │   │           └── route.ts
│   │   ├── upload/
│   │   │   ├── route.ts
│   │   │   └── [id]/
│   │   │       └── content/
│   │   │           └── route.ts
│   │   └── payment/
│   │       └── create/
│   │           └── route.ts
│   ├── layout.tsx                # 루트 레이아웃
│   └── globals.css               # 전역 스타일
├── components/                   # React 컴포넌트
│   └── layout/
│       ├── Header.tsx
│       └── Footer.tsx
├── lib/                          # 유틸리티 및 헬퍼
│   ├── db/
│   │   └── prisma.ts             # Prisma 클라이언트
│   ├── auth/
│   │   ├── jwt.ts                # JWT 토큰 관리
│   │   ├── cookies.ts            # 쿠키 관리
│   │   └── password.ts           # 비밀번호 해싱
│   ├── validation/
│   │   └── schemas.ts            # Zod 검증 스키마
│   ├── security/
│   │   ├── rate-limit.ts         # Rate Limiting
│   │   └── phone-verification.ts # 전화번호 인증
│   └── storage/
│       └── s3.ts                 # S3 업로드/다운로드
├── middleware.ts                 # Next.js 미들웨어
├── types/
│   └── index.ts                  # TypeScript 타입 정의
├── prisma/
│   └── schema.prisma             # 데이터베이스 스키마
├── config/                       # 설정 파일 (필요 시)
├── docs/                         # 문서
│   ├── API.md                    # API 명세서
│   ├── SECURITY.md               # 보안 가이드
│   └── ARCHITECTURE.md           # 아키텍처 문서
└── public/                       # 정적 파일
```

---

## 데이터베이스 스키마

### 주요 테이블

1. **users**: 사용자 정보
   - id, name, phone, phoneVerified, passwordHash
   - createdAt, updatedAt

2. **phone_verifications**: 전화번호 인증
   - id, phone, code, verified, expiresAt
   - requestCount, lastRequestAt

3. **survey_results**: 설문 결과
   - id, userId, step, answers (JSON)
   - status, aiAnalysis (JSON)
   - approvalProbability, riskFactors (JSON)

4. **file_uploads**: 파일 업로드
   - id, userId, fileName, originalName
   - mimeType, fileSize, s3Key, s3Url
   - extractedText, status

5. **payments**: 결제 기록
   - id, userId, amount, method, status
   - bankName, accountNumber, accountHolder
   - paymentDate, completedAt

---

## 인증 흐름

### 회원가입
1. 사용자가 전화번호 입력
2. 인증번호 요청 (`/api/auth/phone/request`)
3. 인증번호 입력 및 확인 (`/api/auth/phone/verify`)
4. 이름 및 비밀번호(선택) 입력
5. 회원가입 완료 (`/api/auth/register`)
6. JWT 토큰이 httpOnly 쿠키로 설정

### 로그인
1. 전화번호 및 비밀번호 입력
2. 로그인 요청 (`/api/auth/login`)
3. 비밀번호 검증
4. JWT 토큰이 httpOnly 쿠키로 설정

### 인증 확인
- 미들웨어에서 모든 보호된 경로 접근 시 쿠키의 JWT 토큰 검증
- 토큰이 유효하지 않으면 로그인 페이지로 리다이렉트

---

## 설문 흐름

1. 사용자가 설문 시작 (`/survey/1`)
2. 각 단계별 질문 답변
3. 설문 제출 (`/api/survey/submit`)
4. AI 분석 시작 (비동기)
5. 분석 대기 페이지 (`/analysis`)
6. 분석 완료 후 결과 표시

---

## 파일 업로드 흐름

1. 사용자가 PDF 파일 선택
2. 클라이언트 사이드 검증 (확장자, MIME 타입, 크기)
3. 파일 업로드 (`/api/upload`)
4. 서버 사이드 재검증
5. S3에 업로드
6. 데이터베이스에 파일 정보 저장
7. PDF 텍스트 추출 (선택사항)
8. 파일 내용 미리보기 제공 (`/api/upload/[id]/content`)

---

## 결제 흐름

1. 사용자가 결제 안내 페이지 접근 (`/payment`)
2. 결제 정보 입력
3. 결제 정보 생성 (`/api/payment/create`)
4. 무통장 입금 안내 표시
5. 입금 확인 후 서비스 제공 (수동 처리)

---

## 보안 계층

### 1. 미들웨어 레이어
- Rate Limiting
- 인증 확인
- 경로 보호

### 2. API 레이어
- 입력값 검증 (Zod)
- 입력값 Sanitization
- 인증 확인
- Rate Limiting (세부)

### 3. 비즈니스 로직 레이어
- 데이터베이스 쿼리 (Prisma)
- 파일 업로드 (S3)
- 인증 처리

### 4. 데이터 레이어
- 데이터베이스 (PostgreSQL)
- 파일 저장소 (S3)

---

## 확장성 고려사항

### 현재 구현
- 메모리 기반 Rate Limiting
- 동기식 AI 분석 (시뮬레이션)

### 프로덕션 권장사항
1. **Rate Limiting**: Redis 기반으로 전환
2. **AI 분석**: 큐 시스템 사용 (Bull, AWS SQS 등)
3. **파일 처리**: 백그라운드 작업으로 전환
4. **캐싱**: Redis 캐싱 도입
5. **로드 밸런싱**: 다중 인스턴스 배포
6. **데이터베이스**: 읽기 전용 복제본 사용

---

## 배포 아키텍처

### 권장 배포 구조

```
[사용자]
    ↓
[CDN (CloudFront/Vercel)]
    ↓
[Next.js App (Vercel/AWS)]
    ↓
[PostgreSQL (RDS/Aurora)]
    ↓
[AWS S3]
```

### 환경 변수 관리
- 개발: `.env.local`
- 프로덕션: Vercel Environment Variables 또는 AWS Secrets Manager

---

## 모니터링 및 로깅

### 권장 모니터링
- **에러 추적**: Sentry
- **성능 모니터링**: Vercel Analytics
- **로그 관리**: CloudWatch 또는 Datadog
- **Uptime 모니터링**: Pingdom 또는 UptimeRobot

---

## 개발 워크플로우

### 로컬 개발
1. 환경 변수 설정 (`.env.local`)
2. 데이터베이스 마이그레이션 (`npx prisma migrate dev`)
3. 개발 서버 실행 (`npm run dev`)

### 프로덕션 배포
1. 환경 변수 설정
2. 데이터베이스 마이그레이션
3. 빌드 및 배포

---

## 참고 자료

- [Next.js Documentation](https://nextjs.org/docs)
- [Prisma Documentation](https://www.prisma.io/docs)
- [AWS S3 Documentation](https://docs.aws.amazon.com/s3/)
- [PostgreSQL Documentation](https://www.postgresql.org/docs/)

