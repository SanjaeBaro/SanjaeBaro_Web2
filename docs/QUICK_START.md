# 빠른 시작 가이드

## 사전 요구사항

- Node.js 18.x 이상
- PostgreSQL 14.x 이상
- AWS 계정 (S3 사용 시)
- npm 또는 yarn

---

## 1. 프로젝트 설치

```bash
# 의존성 설치
npm install

# 또는
yarn install
```

---

## 2. 환경 변수 설정

`.env.local` 파일을 생성하고 다음 내용을 입력하세요:

```env
# Database
DATABASE_URL="postgresql://user:password@localhost:5432/sanjae_baro"

# JWT
JWT_SECRET="your-super-secret-jwt-key-change-this-in-production-min-32-chars"
JWT_EXPIRES_IN="7d"

# AWS S3
AWS_ACCESS_KEY_ID="your-aws-access-key-id"
AWS_SECRET_ACCESS_KEY="your-aws-secret-access-key"
AWS_REGION="ap-northeast-2"
AWS_S3_BUCKET="sanjae-baro-uploads"

# SMS (전화번호 인증) - 선택사항
SMS_API_KEY="your-sms-api-key"
SMS_API_SECRET="your-sms-api-secret"
SMS_SENDER_PHONE="01012345678"

# App
NEXT_PUBLIC_APP_URL="http://localhost:3000"

# Security
CSRF_SECRET="your-csrf-secret-key"
```

---

## 3. 데이터베이스 설정

```bash
# Prisma 클라이언트 생성
npx prisma generate

# 데이터베이스 마이그레이션
npx prisma migrate dev

# (선택사항) Prisma Studio로 데이터베이스 확인
npx prisma studio
```

---

## 4. 개발 서버 실행

```bash
npm run dev

# 또는
yarn dev
```

브라우저에서 `http://localhost:3000` 접속

---

## 5. 프로덕션 빌드

```bash
# 빌드
npm run build

# 프로덕션 서버 실행
npm start
```

---

## 주요 기능 테스트

### 1. 회원가입
1. `/register` 접속
2. 전화번호 입력 및 인증번호 요청
3. 인증번호 입력 (개발 모드에서는 콘솔에 출력됨)
4. 이름 입력 및 회원가입 완료

### 2. 로그인
1. `/login` 접속
2. 전화번호 및 비밀번호 입력
3. 로그인 완료

### 3. 설문 진행
1. `/survey/1` 접속 (로그인 필요)
2. 각 단계별 질문 답변
3. 설문 제출

### 4. AI 분석 확인
1. 설문 제출 후 자동으로 `/analysis` 이동
2. 분석 완료 대기
3. 결과 확인

### 5. PDF 업로드
1. `/upload` 접속
2. PDF 파일 선택 및 업로드
3. 파일 내용 미리보기 확인

### 6. 결제 안내
1. `/payment` 접속
2. 결제 정보 확인 및 등록

---

## 문제 해결

### 데이터베이스 연결 오류
- PostgreSQL이 실행 중인지 확인
- `DATABASE_URL` 환경 변수가 올바른지 확인
- 데이터베이스가 생성되었는지 확인

### S3 업로드 오류
- AWS 자격 증명이 올바른지 확인
- S3 버킷이 생성되었는지 확인
- 버킷 권한이 올바른지 확인

### 인증번호 발송 오류
- 개발 모드에서는 콘솔에 인증번호가 출력됨
- 프로덕션에서는 SMS API 설정 필요

---

## 다음 단계

1. **SMS API 연동**: 실제 SMS 발송 서비스 연동
2. **AI 분석 연동**: 실제 AI 서비스 연동
3. **PDF 텍스트 추출**: pdf-parse 등 라이브러리 사용
4. **이메일 알림**: 결제 완료, 분석 완료 등 알림
5. **관리자 페이지**: 설문 결과, 파일 업로드 관리

---

## 추가 문서

- [API 명세서](./API.md)
- [보안 가이드](./SECURITY.md)
- [아키텍처 문서](./ARCHITECTURE.md)

