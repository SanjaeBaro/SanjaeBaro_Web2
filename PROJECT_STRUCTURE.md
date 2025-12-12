# 프로젝트 구조 요약

## 전체 구조

```
SanjaeBaro_Web2/
├── 📁 app/                          # Next.js App Router
│   ├── 📁 (auth)/                   # 인증 페이지 그룹
│   │   ├── 📁 login/
│   │   └── 📁 register/
│   ├── 📁 (main)/                   # 메인 페이지 그룹
│   ├── 📁 survey/[step]/            # 동적 설문 페이지
│   ├── 📁 analysis/                 # AI 분석 대기 페이지
│   ├── 📁 upload/                   # PDF 업로드 페이지
│   ├── 📁 payment/                  # 결제 안내 페이지
│   ├── 📁 api/                      # API Routes
│   │   ├── 📁 auth/                 # 인증 API
│   │   ├── 📁 survey/               # 설문 API
│   │   ├── 📁 upload/                # 파일 업로드 API
│   │   └── 📁 payment/               # 결제 API
│   ├── layout.tsx                   # 루트 레이아웃
│   └── globals.css                  # 전역 스타일
├── 📁 components/                   # React 컴포넌트
│   └── 📁 layout/                   # 레이아웃 컴포넌트
├── 📁 lib/                          # 유틸리티 라이브러리
│   ├── 📁 db/                       # 데이터베이스
│   ├── 📁 auth/                     # 인증 관련
│   ├── 📁 validation/               # 입력값 검증
│   ├── 📁 security/                 # 보안 관련
│   └── 📁 storage/                  # 파일 저장소
├── 📁 types/                        # TypeScript 타입
├── 📁 prisma/                       # Prisma 스키마
├── 📁 docs/                         # 문서
├── 📁 middleware.ts                 # Next.js 미들웨어
├── 📄 package.json                  # 의존성 관리
├── 📄 tsconfig.json                 # TypeScript 설정
├── 📄 next.config.js                # Next.js 설정
├── 📄 tailwind.config.js            # Tailwind CSS 설정
└── 📄 README.md                     # 프로젝트 설명
```

---

## 주요 디렉토리 설명

### `/app`
Next.js App Router를 사용한 페이지 및 API 라우트

**페이지:**
- `(auth)/login/page.tsx`: 로그인 페이지
- `(auth)/register/page.tsx`: 회원가입 페이지
- `(main)/page.tsx`: 메인 페이지 (랜딩 페이지)
- `survey/[step]/page.tsx`: 동적 설문 페이지
- `analysis/page.tsx`: AI 분석 대기 및 결과 페이지
- `upload/page.tsx`: PDF 업로드 페이지
- `payment/page.tsx`: 결제 안내 페이지

**API Routes:**
- `api/auth/*`: 인증 관련 API
- `api/survey/*`: 설문 관련 API
- `api/upload/*`: 파일 업로드 API
- `api/payment/*`: 결제 API

### `/components`
재사용 가능한 React 컴포넌트

- `layout/Header.tsx`: 헤더 컴포넌트
- `layout/Footer.tsx`: 푸터 컴포넌트

### `/lib`
공통 유틸리티 및 헬퍼 함수

**`db/`**
- `prisma.ts`: Prisma 클라이언트 인스턴스

**`auth/`**
- `jwt.ts`: JWT 토큰 생성/검증
- `cookies.ts`: 쿠키 관리 (httpOnly)
- `password.ts`: 비밀번호 해싱

**`validation/`**
- `schemas.ts`: Zod 검증 스키마 및 Sanitization

**`security/`**
- `rate-limit.ts`: Rate Limiting 구현
- `phone-verification.ts`: 전화번호 인증 로직

**`storage/`**
- `s3.ts`: AWS S3 업로드/다운로드

### `/types`
TypeScript 타입 정의

- `index.ts`: 공통 타입 정의 (User, Survey, FileUpload 등)

### `/prisma`
데이터베이스 스키마 및 마이그레이션

- `schema.prisma`: Prisma 스키마 정의

### `/docs`
프로젝트 문서

- `API.md`: API 명세서
- `SECURITY.md`: 보안 가이드
- `ARCHITECTURE.md`: 아키텍처 문서
- `QUICK_START.md`: 빠른 시작 가이드

---

## 데이터베이스 스키마 요약

### 주요 테이블

1. **users**: 사용자 정보
2. **phone_verifications**: 전화번호 인증
3. **survey_results**: 설문 결과 및 AI 분석
4. **file_uploads**: 업로드된 파일 정보
5. **payments**: 결제 기록

자세한 내용은 `prisma/schema.prisma` 참조

---

## 보안 기능

✅ **구현 완료:**
- JWT 인증 (httpOnly Cookie)
- 전화번호 인증 (6자리, 유효시간, 재요청 제한)
- 입력값 검증 및 Sanitization
- SQL Injection 방어 (Prisma ORM)
- XSS 방어 (React + Sanitization)
- CSRF 방어 (SameSite Cookie)
- Rate Limiting
- 파일 업로드 검증

📋 **프로덕션 권장:**
- HTTPS 강제
- Security Headers
- Redis 기반 Rate Limiting
- 로깅 및 모니터링

자세한 내용은 `docs/SECURITY.md` 참조

---

## API 엔드포인트 요약

### 인증
- `POST /api/auth/phone/request`: 인증번호 요청
- `POST /api/auth/phone/verify`: 인증번호 확인
- `POST /api/auth/register`: 회원가입
- `POST /api/auth/login`: 로그인
- `POST /api/auth/logout`: 로그아웃
- `GET /api/auth/me`: 현재 사용자 정보

### 설문
- `POST /api/survey/submit`: 설문 제출
- `GET /api/survey/result/[id]`: 설문 결과 조회

### 파일 업로드
- `POST /api/upload`: PDF 업로드
- `GET /api/upload/[id]/content`: PDF 내용 조회

### 결제
- `POST /api/payment/create`: 결제 정보 생성

자세한 내용은 `docs/API.md` 참조

---

## 개발 워크플로우

### 1. 로컬 개발 환경 설정
```bash
npm install
cp .env.example .env.local
# .env.local 파일 수정
npx prisma generate
npx prisma migrate dev
npm run dev
```

### 2. 개발
- 페이지: `app/` 디렉토리에서 작업
- API: `app/api/` 디렉토리에서 작업
- 컴포넌트: `components/` 디렉토리에서 작업
- 유틸리티: `lib/` 디렉토리에서 작업

### 3. 데이터베이스 변경
```bash
# 스키마 수정 후
npx prisma migrate dev
npx prisma generate
```

### 4. 빌드 및 배포
```bash
npm run build
npm start
```

---

## 주요 기술 스택

- **Frontend**: Next.js 14, React, TypeScript, Tailwind CSS
- **Backend**: Next.js API Routes, Prisma
- **Database**: PostgreSQL
- **Storage**: AWS S3
- **Authentication**: JWT
- **Validation**: Zod
- **Security**: Custom Rate Limiting, Input Sanitization

---

## 다음 단계

1. ✅ 프로젝트 구조 설계 완료
2. ✅ DB 스키마 설계 완료
3. ✅ API 명세서 작성 완료
4. ✅ 보안 기능 구현 완료
5. ✅ 프론트엔드/백엔드 코드 생성 완료
6. 📋 SMS API 연동 (실제 서비스 사용 시)
7. 📋 AI 분석 서비스 연동 (실제 서비스 사용 시)
8. 📋 PDF 텍스트 추출 라이브러리 추가
9. 📋 프로덕션 배포 설정

---

## 참고 문서

- [README.md](./README.md): 프로젝트 개요
- [docs/QUICK_START.md](./docs/QUICK_START.md): 빠른 시작 가이드
- [docs/API.md](./docs/API.md): API 명세서
- [docs/SECURITY.md](./docs/SECURITY.md): 보안 가이드
- [docs/ARCHITECTURE.md](./docs/ARCHITECTURE.md): 아키텍처 문서

