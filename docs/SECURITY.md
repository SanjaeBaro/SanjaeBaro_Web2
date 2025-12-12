# 보안 설계 가이드

## 개요

본 프로젝트는 산업재해 보상 자동화 서비스로, 개인정보 및 민감한 정보를 다루므로 보안이 매우 중요합니다. 다음 보안 조치들이 구현되어 있습니다.

---

## 1. 인증 및 권한 관리

### JWT 기반 인증
- **토큰 저장**: httpOnly 쿠키 사용 (XSS 공격 방지)
- **SameSite 설정**: `Strict` (CSRF 공격 방지)
- **토큰 만료**: 7일 (환경 변수로 설정 가능)
- **토큰 검증**: 모든 보호된 API 엔드포인트에서 미들웨어를 통해 검증

### 비밀번호 보안
- **해싱**: bcryptjs 사용 (Salt Rounds: 10)
- **선택적 비밀번호**: 전화번호 인증만으로도 로그인 가능 (비밀번호는 선택사항)

---

## 2. 입력값 검증 및 Sanitization

### 클라이언트 사이드 검증
- React에서 기본적인 입력값 검증 수행
- 파일 업로드 시 확장자, MIME 타입, 크기 검증

### 서버 사이드 검증
- **Zod 스키마**: 모든 입력값을 Zod로 검증
- **Sanitization**: 
  - HTML 태그 제거 (`<`, `>`)
  - JavaScript 프로토콜 제거 (`javascript:`)
  - 이벤트 핸들러 제거 (`onclick`, `onerror` 등)
- **타입 검증**: TypeScript로 타입 안정성 보장

### 파일 업로드 검증
- **확장자 검증**: `.pdf`만 허용
- **MIME 타입 검증**: `application/pdf`만 허용
- **파일 크기 제한**: 최대 10MB
- **서버 사이드 재검증**: 클라이언트 검증을 우회한 공격 방지

---

## 3. SQL Injection 방어

### Prisma ORM 사용
- **Parameterized Queries**: Prisma가 자동으로 파라미터화된 쿼리 생성
- **타입 안전성**: TypeScript와 Prisma의 타입 시스템으로 안전한 쿼리 작성
- **Raw Query 금지**: 가능한 한 Prisma ORM 사용, Raw Query 사용 시 주의

---

## 4. XSS (Cross-Site Scripting) 방어

### React 기본 방어
- React는 기본적으로 XSS를 방어 (JSX에서 자동 이스케이프)

### 추가 방어 조치
- **입력값 Sanitization**: 사용자 입력값에서 위험한 문자 제거
- **HTML 이스케이프**: `escapeHtml` 함수로 HTML 특수문자 이스케이프
- **Content Security Policy (CSP)**: 헤더 설정 권장 (추가 구현 필요)

---

## 5. CSRF (Cross-Site Request Forgery) 방어

### SameSite Cookie
- **설정**: `SameSite=Strict`
- **효과**: 외부 사이트에서 쿠키 전송 방지

### 추가 권장사항
- CSRF 토큰 사용 (필요 시 구현)
- Referer 검증 (필요 시 구현)

---

## 6. Rate Limiting

### 구현된 Rate Limiting

1. **전화번호 인증 요청**
   - 1분에 1회
   - 1시간에 5회
   - 전화번호별 제한

2. **로그인 시도**
   - 15분에 5회
   - IP 주소별 제한

3. **일반 API 요청**
   - 1분에 60회
   - IP 주소별 제한

### 구현 방식
- 메모리 기반 Rate Limiter (개발/소규모 프로덕션)
- **프로덕션 권장**: Redis 기반 Rate Limiter 사용

---

## 7. 전화번호 인증 보안

### 인증번호 생성
- **길이**: 6자리 숫자
- **유효시간**: 5분
- **재요청 제한**: 60초 (Throttle)

### 보안 조치
- **최대 재요청 횟수**: 1시간에 5회
- **인증번호 만료**: 사용 후 즉시 만료 처리
- **인증번호 재사용 방지**: 한 번 사용된 인증번호는 재사용 불가

---

## 8. 파일 업로드 보안

### 검증 단계
1. **클라이언트 검증**: 파일 선택 시 즉시 검증
2. **서버 검증**: 업로드 시 재검증
3. **MIME 타입 검증**: Content-Type 헤더 확인
4. **파일 크기 제한**: 10MB

### 저장 보안
- **S3 ACL**: `private` (비공개 파일)
- **서명된 URL**: 파일 다운로드 시 임시 URL 생성 (1시간 유효)
- **파일명 난수화**: UUID로 파일명 생성 (경로 추측 방지)

---

## 9. 데이터베이스 보안

### 연결 보안
- **환경 변수**: 데이터베이스 연결 정보는 환경 변수로 관리
- **SSL 연결**: 프로덕션에서는 SSL 연결 권장

### 데이터 보안
- **비밀번호 해싱**: 평문 저장 금지
- **개인정보 암호화**: 필요 시 민감 정보 암호화 (추가 구현 가능)
- **백업 암호화**: 데이터베이스 백업 시 암호화 권장

---

## 10. CORS 설정

### 현재 설정
- Next.js 기본 CORS 설정 사용

### 프로덕션 권장사항
```javascript
// next.config.js
const nextConfig = {
  async headers() {
    return [
      {
        source: '/api/:path*',
        headers: [
          { key: 'Access-Control-Allow-Origin', value: 'https://yourdomain.com' },
          { key: 'Access-Control-Allow-Methods', value: 'GET,POST,PUT,DELETE,OPTIONS' },
          { key: 'Access-Control-Allow-Headers', value: 'Content-Type, Authorization' },
        ],
      },
    ];
  },
};
```

---

## 11. 환경 변수 보안

### 필수 환경 변수
- `JWT_SECRET`: 강력한 랜덤 문자열 사용 (최소 32자)
- `DATABASE_URL`: 데이터베이스 연결 정보
- `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`: AWS 자격 증명

### 보안 권장사항
- `.env.local` 파일은 `.gitignore`에 포함
- 프로덕션에서는 환경 변수 관리 서비스 사용 (AWS Secrets Manager, Vercel Environment Variables 등)
- 환경 변수는 최소 권한 원칙 적용

---

## 12. 로깅 및 모니터링

### 권장 로깅
- 인증 실패 로그
- Rate Limit 초과 로그
- 파일 업로드 실패 로그
- 에러 로그

### 모니터링
- 비정상적인 요청 패턴 감지
- 대량의 인증 실패 감지
- 파일 업로드 시도 모니터링

---

## 13. 추가 보안 권장사항

### 프로덕션 배포 시
1. **HTTPS 강제**: 모든 통신을 HTTPS로 암호화
2. **Security Headers**: Helmet.js 사용 권장
   ```javascript
   // next.config.js
   const securityHeaders = [
     {
       key: 'X-DNS-Prefetch-Control',
       value: 'on'
     },
     {
       key: 'Strict-Transport-Security',
       value: 'max-age=63072000; includeSubDomains; preload'
     },
     {
       key: 'X-Frame-Options',
       value: 'SAMEORIGIN'
     },
     {
       key: 'X-Content-Type-Options',
       value: 'nosniff'
     },
     {
       key: 'X-XSS-Protection',
       value: '1; mode=block'
     },
     {
       key: 'Referrer-Policy',
       value: 'origin-when-cross-origin'
     }
   ];
   ```

3. **정기적인 보안 업데이트**: 의존성 패키지 정기 업데이트
4. **보안 스캔**: 정기적인 보안 취약점 스캔
5. **침입 탐지 시스템**: 비정상적인 활동 감지

---

## 14. 취약점 대응 체크리스트

- [x] SQL Injection 방어 (Prisma ORM)
- [x] XSS 방어 (React + Sanitization)
- [x] CSRF 방어 (SameSite Cookie)
- [x] Rate Limiting 구현
- [x] 입력값 검증 및 Sanitization
- [x] 파일 업로드 검증
- [x] JWT 인증 (httpOnly Cookie)
- [x] 비밀번호 해싱 (bcrypt)
- [ ] HTTPS 강제 (프로덕션 배포 시)
- [ ] Security Headers 설정 (프로덕션 배포 시)
- [ ] 로깅 및 모니터링 시스템 (프로덕션 배포 시)

---

## 15. 보안 인시던트 대응

### 발견된 취약점 처리 절차
1. 즉시 취약점 격리
2. 영향 범위 평가
3. 패치 개발 및 배포
4. 사용자 알림 (필요 시)
5. 사후 분석 및 개선

---

## 참고 자료

- [OWASP Top 10](https://owasp.org/www-project-top-ten/)
- [Next.js Security Best Practices](https://nextjs.org/docs/advanced-features/security-headers)
- [Prisma Security](https://www.prisma.io/docs/guides/performance-and-optimization/connection-management#security)

