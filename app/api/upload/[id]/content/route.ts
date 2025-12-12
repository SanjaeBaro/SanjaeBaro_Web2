import { NextRequest, NextResponse } from 'next/server';
import { getAuthPayload } from '@/lib/auth/cookies';
import { prisma } from '@/lib/db/prisma';
import { getSignedUrl } from '@/lib/storage/s3';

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

    const fileUpload = await prisma.fileUpload.findFirst({
      where: {
        id: params.id,
        userId: authPayload.userId,
      },
    });

    if (!fileUpload) {
      return NextResponse.json(
        {
          success: false,
          error: '파일을 찾을 수 없습니다.',
        },
        { status: 404 }
      );
    }

    // 추출된 텍스트가 있으면 반환
    if (fileUpload.extractedText) {
      // 텍스트의 일부만 반환 (보안상 전체 내용 노출 방지)
      const previewLength = 1000; // 처음 1000자만
      const preview = fileUpload.extractedText.substring(0, previewLength);
      const hasMore = fileUpload.extractedText.length > previewLength;

      return NextResponse.json({
        success: true,
        data: {
          preview,
          hasMore,
          totalLength: fileUpload.extractedText.length,
        },
      });
    }

    // 텍스트가 없으면 S3 URL 반환 (클라이언트에서 처리)
    const signedUrl = await getSignedUrl(fileUpload.s3Key, 3600); // 1시간 유효

    return NextResponse.json({
      success: true,
      data: {
        signedUrl,
        fileName: fileUpload.originalName,
      },
    });
  } catch (error) {
    console.error('Get file content error:', error);
    return NextResponse.json(
      {
        success: false,
        error: '파일 내용 조회 중 오류가 발생했습니다.',
      },
      { status: 500 }
    );
  }
}

