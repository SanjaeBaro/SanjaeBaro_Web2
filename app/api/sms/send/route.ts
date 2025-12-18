// app/api/sms/send/route.ts
import { NextResponse } from "next/server";
import admin from "firebase-admin"
import { db } from "@/lib/firebase/firebaseAdmin";
import crypto from "crypto";

function toE164(phone: string): string {
  // 01012345678 → +821012345678
  if (phone.startsWith('010')) {
    return '+82' + phone.substring(1)
  }
  return phone
}

function generateAuthCode(): string {
  if (process.env.NODE_ENV !== "production") {
    return "123456";
  }

  return Math.floor(100000 + Math.random() * 900000).toString();
}

async function sendSmsViaSolapi(phoneNumber: string, authCode: string) {
  const senderPhone = process.env.SOLAPI_SENDER_PHONE_RELEASE

  if (!senderPhone || senderPhone != process.env.SOLAPI_SENDER_PHONE_RELEASE) {
    alert("SOLAPI 발신번호가 올바르게 설정되지 않았습니다")
  }

  const headers = getAuthHeader(
    process.env.SOLAPI_API_KEY!,
    process.env.SOLAPI_API_SECRET!
  );

  const res = await fetch(
    "https://api.solapi.com/messages/v4/send-many/detail",
    {
      method: "POST",
      headers,
      body: JSON.stringify({
        messages: [
          {
            to: phoneNumber,
            from: senderPhone,
            text: `[산재바로] 인증번호는 ${authCode} 입니다.`,
          },
        ],
      }),
    }
  );

  if (!res.ok) {
    const errorText = await res.text();
    console.error("[SMS] SOLAPI error:", errorText);
    return NextResponse.json({ error: errorText }, { status: 500 });
  }
}


async function saveAuthCode(
  phoneNumber: string,
  authCode: string
) {
  const expiresAt = new Date(Date.now() + 3 * 60 * 1000); // 3분

  await admin.firestore().collection("sms_auth").doc(toE164(phoneNumber)).set({
    code: authCode,
    expiresAt: admin.firestore.Timestamp.fromDate(expiresAt),
    verified: false,
  });
}

function getAuthHeader(apiKey: string, apiSecret: string) {
  const date = new Date().toISOString();
  const salt = crypto.randomUUID();

  const signature = crypto
    .createHmac("sha256", apiSecret)
    .update(date + salt)
    .digest("hex");

  return {
    Authorization: `HMAC-SHA256 apiKey=${apiKey}, date=${date}, salt=${salt}, signature=${signature}`,
    "Content-Type": "application/json",
  };
}

export async function POST(req: Request) {
  try {
    // console.log("[SMS] API called");
    const body = await req.json();
    // console.log("[SMS] request body:", body);
    const { phoneNumber } = body;

    const LIMIT = 5;
    const WINDOW_MS = 60 * 1000;

    const now = Date.now();
    const limitRef = db.collection("sms_request_limit").doc(phoneNumber);
    const snapshot = await limitRef.get();
    const EXPIRE_MINUTES = 3;

    if (!phoneNumber) {
      return NextResponse.json(
        { error: "휴대폰 번호가 필요합니다." },
        { status: 400 }
      );
    }

    if (!snapshot.exists) {
      // 최초 요청
      await limitRef.set({
        count: 1,
        windowStart: now,
      });
    } else {
      const data = snapshot.data()!;
      const elapsed = now - data.windowStart;
    
      if (elapsed > WINDOW_MS) {
        // 새 1분 윈도우 시작
        await limitRef.set({
          count: 1,
          windowStart: now,
        });
      } else if (data.count >= LIMIT) {
        return NextResponse.json(
          { error: "인증 요청이 너무 많습니다. 잠시 후 다시 시도해주세요." },
          { status: 429 }
        );
      } else {
        await limitRef.update({
          count: data.count + 1,
        });
      }
    }

    const authCode = generateAuthCode();
    // console.log("[SMS] authCode generated:", authCode);

    
    // ✅ DB 저장 (테스트/운영 공통)
    await saveAuthCode(phoneNumber, authCode);
    // console.log("[SMS] Firestore saved");

    // 🔒 테스트 환경: 문자 발송 생략
    if (process.env.NODE_ENV !== "production") {
      console.log("[DEV] 인증번호:", authCode);
      return Response.json({ success: true });
    }
    
    // ✅ 운영 환경만 실제 문자 발송
    await sendSmsViaSolapi(phoneNumber, authCode);

    return NextResponse.json({ success: true });

  } catch (error) {
    console.error("[SMS] SERVER ERROR:", error);
    return NextResponse.json(
      { error: "서버 내부 오류" },
      { status: 500 }
    );
  }
}