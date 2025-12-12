import { NextRequest, NextResponse } from 'next/server';
import { getAuthPayload } from '@/lib/auth/cookies';
import { prisma } from '@/lib/db/prisma';
import { paymentSchema } from '@/lib/validation/schemas';

export async function POST(request: NextRequest) {
  try {
    const authPayload = getAuthPayload(request);

    if (!authPayload) {
      return NextResponse.json(
        {
          success: false,
          error: '인증이 필요합니다.',
        },
        { status: 401 }
      );
    }

    const body = await request.json();
    const validationResult = paymentSchema.safeParse(body);

    if (!validationResult.success) {
      return NextResponse.json(
        {
          success: false,
          error: validationResult.error.errors[0].message,
        },
        { status: 400 }
      );
    }

    const { amount, method, bankName, accountNumber, accountHolder } = validationResult.data;

    // 결제 기록 생성
    const payment = await prisma.payment.create({
      data: {
        userId: authPayload.userId,
        amount: amount,
        method,
        status: 'pending',
        bankName: method === 'bank_transfer' ? bankName : null,
        accountNumber: method === 'bank_transfer' ? accountNumber : null,
        accountHolder: method === 'bank_transfer' ? accountHolder : null,
      },
    });

    return NextResponse.json({
      success: true,
      data: {
        payment: {
          id: payment.id,
          amount: Number(payment.amount),
          method: payment.method,
          status: payment.status,
          bankName: payment.bankName,
          accountNumber: payment.accountNumber,
          accountHolder: payment.accountHolder,
          createdAt: payment.createdAt,
        },
      },
      message: '결제 정보가 생성되었습니다.',
    });
  } catch (error) {
    console.error('Payment create error:', error);
    return NextResponse.json(
      {
        success: false,
        error: '결제 정보 생성 중 오류가 발생했습니다.',
      },
      { status: 500 }
    );
  }
}

