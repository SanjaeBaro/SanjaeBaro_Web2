import { NextRequest, NextResponse } from 'next/server';
import { getAuthPayload } from '@/lib/auth/cookies';
import { prisma } from '@/lib/db/prisma';
import { z } from 'zod';

const surveyAnswerSchema = z.object({
  step: z.number().int().positive(),
  answers: z.record(z.any()),
});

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
    const validationResult = surveyAnswerSchema.safeParse(body);

    if (!validationResult.success) {
      return NextResponse.json(
        {
          success: false,
          error: validationResult.error.errors[0].message,
        },
        { status: 400 }
      );
    }

    const { step, answers } = validationResult.data;

    // 설문 결과 저장
    const surveyResult = await prisma.surveyResult.create({
      data: {
        userId: authPayload.userId,
        step,
        answers,
        status: 'pending',
      },
    });

    // TODO: AI 분석 비동기 처리 (큐 시스템 사용 권장)
    // 여기서는 즉시 분석 시작으로 처리
    await prisma.surveyResult.update({
      where: { id: surveyResult.id },
      data: { status: 'analyzing' },
    });

    // AI 분석 시뮬레이션 (실제로는 외부 AI 서비스 호출)
    setTimeout(async () => {
      const mockAnalysis = {
        approvalProbability: Math.floor(Math.random() * 30) + 70, // 70-100%
        riskFactors: ['근로자 과실 가능성', '증빙 자료 부족'],
        recommendations: ['추가 증빙 자료 제출 권장', '상세한 사고 경위서 작성'],
        confidence: 0.85,
      };

      await prisma.surveyResult.update({
        where: { id: surveyResult.id },
        data: {
          status: 'completed',
          aiAnalysis: mockAnalysis,
          approvalProbability: mockAnalysis.approvalProbability,
          riskFactors: mockAnalysis.riskFactors,
        },
      });
    }, 5000); // 5초 후 완료

    return NextResponse.json({
      success: true,
      data: {
        surveyResultId: surveyResult.id,
        status: 'analyzing',
      },
      message: '설문이 제출되었습니다. AI 분석을 진행합니다.',
    });
  } catch (error) {
    console.error('Survey submit error:', error);
    return NextResponse.json(
      {
        success: false,
        error: '설문 제출 중 오류가 발생했습니다.',
      },
      { status: 500 }
    );
  }
}

