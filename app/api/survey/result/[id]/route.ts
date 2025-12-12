import { NextRequest, NextResponse } from 'next/server';
import { getAuthPayload } from '@/lib/auth/cookies';
import { prisma } from '@/lib/db/prisma';

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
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

    const surveyResult = await prisma.surveyResult.findFirst({
      where: {
        id: params.id,
        userId: authPayload.userId,
      },
    });

    if (!surveyResult) {
      return NextResponse.json(
        {
          success: false,
          error: '설문 결과를 찾을 수 없습니다.',
        },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: { surveyResult },
    });
  } catch (error) {
    console.error('Get survey result error:', error);
    return NextResponse.json(
      {
        success: false,
        error: '설문 결과 조회 중 오류가 발생했습니다.',
      },
      { status: 500 }
    );
  }
}

