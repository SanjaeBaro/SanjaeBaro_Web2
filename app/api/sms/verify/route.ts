import { NextResponse } from "next/server";
import { db } from "@/lib/firebase/firebaseAdmin";

function toE164(phone: string): string {
  // 01012345678 → +821012345678
  if (phone.startsWith('010')) {
    return '+82' + phone.substring(1)
  }
  return phone
}

export async function POST(req: Request) {
  const MAX_TRY_COUNT = 5;
  const { phoneNumber, code } = await req.json();

  const toE164PhoneNumber = toE164(phoneNumber)

  if (!phoneNumber || !code) {
    return NextResponse.json({ error: "필수 값 누락" }, { status: 400 });
  }

  
  const docRef = db.collection("sms_auth").doc(toE164PhoneNumber);
  const snapshot = await docRef.get();

  if (!snapshot.exists) {
    return NextResponse.json({ error: "인증 요청 없음" }, { status: 404 });
  }

  const data = snapshot.data()!;
  const now = new Date();

  // 1️⃣ 만료 체크
  if (data.expiresAt.toDate() < now) {
    return NextResponse.json({ error: "인증번호 만료" }, { status: 410 });
  }

  // 2️⃣ 코드 비교
  if (data.code !== code) {
    await docRef.update({
      tryCount: data.tryCount + 1,
    });

    return NextResponse.json({ error: "인증번호 불일치" }, { status: 400 });
  }

  // 인증 시도 회수 5회 초과 
  if (data.tryCount >= MAX_TRY_COUNT) {
    return NextResponse.json(
      { error: "인증 시도 횟수를 초과했습니다." },
      { status: 429 } // Too Many Requests
    );
  }

  // 3️⃣ 인증 성공 처리
  await docRef.update({
    verified: true,
  });

  return NextResponse.json({ success: true });
}