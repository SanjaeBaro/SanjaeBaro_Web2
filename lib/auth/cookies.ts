import { NextRequest, NextResponse } from 'next/server';
import { generateToken, verifyToken } from './jwt';
import { JWTPayload } from '@/types';

const COOKIE_NAME = 'auth_token';
const COOKIE_OPTIONS = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'strict' as const,
  path: '/',
  maxAge: 60 * 60 * 24 * 7, // 7일
};

export function setAuthCookie(response: NextResponse, userId: string, phone: string): void {
  const token = generateToken({ userId, phone });
  response.cookies.set(COOKIE_NAME, token, COOKIE_OPTIONS);
}

export function getAuthToken(request: NextRequest): string | null {
  return request.cookies.get(COOKIE_NAME)?.value || null;
}

export function getAuthPayload(request: NextRequest): JWTPayload | null {
  const token = getAuthToken(request);
  if (!token) return null;

  try {
    return verifyToken(token);
  } catch {
    return null;
  }
}

export function clearAuthCookie(response: NextResponse): void {
  response.cookies.delete(COOKIE_NAME);
}

