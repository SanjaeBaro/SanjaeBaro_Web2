// 공통 타입 정의

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface User {
  id: string;
  name: string;
  phone: string;
  phoneVerified: boolean;
  createdAt: Date;
}

export interface PhoneVerificationRequest {
  phone: string;
}

export interface PhoneVerificationVerify {
  phone: string;
  code: string;
}

export interface RegisterRequest {
  name: string;
  phone: string;
  verificationCode: string;
  password?: string;
}

export interface LoginRequest {
  phone: string;
  password: string;
}

export interface SurveyAnswer {
  questionId: string;
  answer: string | number | boolean | string[];
}

export interface SurveyStep {
  step: number;
  questions: SurveyQuestion[];
}

export interface SurveyQuestion {
  id: string;
  type: 'text' | 'number' | 'select' | 'multi-select' | 'radio' | 'checkbox';
  question: string;
  options?: string[];
  required: boolean;
  validation?: {
    min?: number;
    max?: number;
    pattern?: string;
  };
}

export interface SurveyResult {
  id: string;
  userId: string;
  step: number;
  answers: Record<string, any>;
  status: 'pending' | 'analyzing' | 'completed' | 'failed';
  aiAnalysis?: AIAnalysis;
  approvalProbability?: number;
  riskFactors?: string[];
  createdAt: Date;
}

export interface AIAnalysis {
  approvalProbability: number;
  riskFactors: string[];
  recommendations: string[];
  confidence: number;
}

export interface FileUpload {
  id: string;
  fileName: string;
  originalName: string;
  mimeType: string;
  fileSize: number;
  s3Url?: string;
  extractedText?: string;
  status: 'uploaded' | 'processing' | 'completed' | 'failed';
  createdAt: Date;
}

export interface Payment {
  id: string;
  amount: number;
  method: string;
  status: 'pending' | 'completed' | 'failed' | 'cancelled';
  bankName?: string;
  accountNumber?: string;
  accountHolder?: string;
  createdAt: Date;
}

export interface JWTPayload {
  userId: string;
  phone: string;
  iat?: number;
  exp?: number;
}

