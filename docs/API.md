# API 명세서

## 인증 API

### 1. 전화번호 인증 요청
**POST** `/api/auth/phone/request`

**Request Body:**
```json
{
  "phone": "010-1234-5678"
}
```

**Response:**
```json
{
  "success": true,
  "message": "인증번호가 발송되었습니다.",
  "code": "123456",  // 개발 모드에서만 반환
  "expiresAt": "2024-01-01T12:00:00Z"
}
```

**Rate Limit:** 1분에 1회, 1시간에 5회

---

### 2. 전화번호 인증 확인
**POST** `/api/auth/phone/verify`

**Request Body:**
```json
{
  "phone": "010-1234-5678",
  "code": "123456"
}
```

**Response:**
```json
{
  "success": true,
  "message": "인증이 완료되었습니다."
}
```

---

### 3. 회원가입
**POST** `/api/auth/register`

**Request Body:**
```json
{
  "name": "홍길동",
  "phone": "010-1234-5678",
  "verificationCode": "123456",
  "password": "Password123"  // 선택사항
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "uuid",
      "name": "홍길동",
      "phone": "01012345678",
      "phoneVerified": true
    }
  },
  "message": "회원가입이 완료되었습니다."
}
```

**Cookie:** `auth_token` (httpOnly, SameSite=Strict)

---

### 4. 로그인
**POST** `/api/auth/login`

**Request Body:**
```json
{
  "phone": "010-1234-5678",
  "password": "Password123"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "uuid",
      "name": "홍길동",
      "phone": "01012345678",
      "phoneVerified": true
    }
  },
  "message": "로그인되었습니다."
}
```

**Rate Limit:** 15분에 5회

**Cookie:** `auth_token` (httpOnly, SameSite=Strict)

---

### 5. 로그아웃
**POST** `/api/auth/logout`

**Response:**
```json
{
  "success": true,
  "message": "로그아웃되었습니다."
}
```

---

### 6. 현재 사용자 정보 조회
**GET** `/api/auth/me`

**Headers:**
- Cookie: `auth_token` (자동)

**Response:**
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "uuid",
      "name": "홍길동",
      "phone": "01012345678",
      "phoneVerified": true,
      "createdAt": "2024-01-01T12:00:00Z"
    }
  }
}
```

---

## 설문 API

### 7. 설문 제출
**POST** `/api/survey/submit`

**Headers:**
- Cookie: `auth_token` (필수)

**Request Body:**
```json
{
  "step": 1,
  "answers": {
    "accident_date": "2024-01-01",
    "accident_type": "업무상 재해",
    "workplace": "서울시 강남구"
  }
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "surveyResultId": "uuid",
    "status": "analyzing"
  },
  "message": "설문이 제출되었습니다. AI 분석을 진행합니다."
}
```

---

### 8. 설문 결과 조회
**GET** `/api/survey/result/[id]`

**Headers:**
- Cookie: `auth_token` (필수)

**Response:**
```json
{
  "success": true,
  "data": {
    "surveyResult": {
      "id": "uuid",
      "userId": "uuid",
      "step": 3,
      "answers": {...},
      "status": "completed",
      "aiAnalysis": {
        "approvalProbability": 85,
        "riskFactors": ["근로자 과실 가능성"],
        "recommendations": ["추가 증빙 자료 제출 권장"],
        "confidence": 0.85
      },
      "approvalProbability": 85,
      "riskFactors": ["근로자 과실 가능성"],
      "createdAt": "2024-01-01T12:00:00Z",
      "updatedAt": "2024-01-01T12:05:00Z"
    }
  }
}
```

**Status 값:**
- `pending`: 대기 중
- `analyzing`: 분석 중
- `completed`: 완료
- `failed`: 실패

---

## 파일 업로드 API

### 9. PDF 파일 업로드
**POST** `/api/upload`

**Headers:**
- Cookie: `auth_token` (필수)
- Content-Type: `multipart/form-data`

**Request Body:**
- `file`: PDF 파일 (FormData)

**제한사항:**
- 확장자: `.pdf`만 허용
- MIME 타입: `application/pdf`만 허용
- 최대 크기: 10MB

**Response:**
```json
{
  "success": true,
  "data": {
    "fileUpload": {
      "id": "uuid",
      "fileName": "abc123.pdf",
      "originalName": "document.pdf",
      "fileSize": 1048576,
      "status": "uploaded",
      "createdAt": "2024-01-01T12:00:00Z"
    }
  },
  "message": "파일이 업로드되었습니다."
}
```

---

### 10. PDF 내용 조회
**GET** `/api/upload/[id]/content`

**Headers:**
- Cookie: `auth_token` (필수)

**Response:**
```json
{
  "success": true,
  "data": {
    "preview": "PDF에서 추출한 텍스트 내용 (처음 1000자)...",
    "hasMore": true,
    "totalLength": 5000
  }
}
```

또는 (텍스트 추출이 안 된 경우):

```json
{
  "success": true,
  "data": {
    "signedUrl": "https://s3.amazonaws.com/...",
    "fileName": "document.pdf"
  }
}
```

---

## 결제 API

### 11. 결제 정보 생성
**POST** `/api/payment/create`

**Headers:**
- Cookie: `auth_token` (필수)

**Request Body:**
```json
{
  "amount": 50000,
  "method": "bank_transfer",
  "bankName": "우리은행",
  "accountNumber": "1002-123-456789",
  "accountHolder": "노무법인 바로"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "payment": {
      "id": "uuid",
      "amount": 50000,
      "method": "bank_transfer",
      "status": "pending",
      "bankName": "우리은행",
      "accountNumber": "1002-123-456789",
      "accountHolder": "노무법인 바로",
      "createdAt": "2024-01-01T12:00:00Z"
    }
  },
  "message": "결제 정보가 생성되었습니다."
}
```

---

## 에러 응답 형식

모든 API는 실패 시 다음 형식으로 응답합니다:

```json
{
  "success": false,
  "error": "에러 메시지"
}
```

**HTTP 상태 코드:**
- `400`: 잘못된 요청 (입력값 검증 실패)
- `401`: 인증 필요
- `404`: 리소스를 찾을 수 없음
- `409`: 충돌 (중복 등)
- `429`: Rate Limit 초과
- `500`: 서버 오류

---

## 인증

대부분의 API는 JWT 토큰이 필요합니다. 토큰은 httpOnly 쿠키로 전송됩니다.

**인증이 필요한 API:**
- `/api/survey/*`
- `/api/upload/*`
- `/api/payment/*`
- `/api/auth/me`

**인증이 필요 없는 API:**
- `/api/auth/phone/request`
- `/api/auth/phone/verify`
- `/api/auth/register`
- `/api/auth/login`
- `/api/auth/logout`

