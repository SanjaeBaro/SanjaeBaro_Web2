// src/app/api/signup/route.ts
import { NextResponse } from 'next/server'
import { db } from "@/lib/firebase/firebaseAdmin";
import { getAuth } from 'firebase-admin/auth'
import { Timestamp } from 'firebase-admin/firestore'



export async function POST(req: Request) {
  try {
    const { phoneNumber, name } = await req.json()

    if (!phoneNumber || !name) {
      return NextResponse.json(
        { message: '필수 값이 누락되었습니다.' },
        { status: 400 }
      )
    }

    /**
     * 1️⃣ (중요) 전화번호 인증 완료 여부 확인
     * 예시: sms_auth 컬렉션 or redis or memory
     */
    const authSnap = await db
      .collection('sms_auth')
      .doc(phoneNumber)
      .get()

    if (!authSnap.exists || authSnap.data()?.verified !== true) {
      return NextResponse.json(
        { message: '전화번호 인증이 필요합니다.' },
        { status: 401 }
      )
    }

    /**
     * 2️⃣ Firebase Auth 계정 생성
     */
    const auth = getAuth()

    const userRecord = await auth.createUser({
      phoneNumber,
    })

    /**
     * 3️⃣ users 컬렉션 생성
     */
    await db.collection('users').doc(userRecord.uid).set({
      name,
      phone: phoneNumber,
      paymentStatus: 'NONE',
      surveyCompleted: false,
      createdAt: Timestamp.now(),
      paidAt: null,
    })

    return NextResponse.json({
      success: true,
      uid: userRecord.uid,
    })
  } catch (error: any) {
    console.error('[REGISTER_ERROR]', error)

    // 이미 존재하는 전화번호
    if (error.code === 'auth/phone-number-already-exists') {
      return NextResponse.json(
        { message: '이미 가입된 전화번호입니다.' },
        { status: 409 }
      )
    }

    return NextResponse.json(
      { message: '회원가입 처리 중 오류가 발생했습니다.' },
      { status: 500 }
    )
  }
}
