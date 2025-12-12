import { NextRequest, NextResponse } from 'next/server';
import { getAuthPayload } from '@/lib/auth/cookies';
import { prisma } from '@/lib/db/prisma';
import { uploadToS3 } from '@/lib/storage/s3';
import { fileUploadSchema } from '@/lib/validation/schemas';

// PDF 파일 검증
function validatePDFFile(file: File): { valid: boolean; error?: string } {
  // 확장자 검증
  if (!file.name.toLowerCase().endsWith('.pdf')) {
    return { valid: false, error: 'PDF 파일만 업로드 가능합니다.' };
  }

  // MIME 타입 검증
  if (file.type !== 'application/pdf') {
    return { valid: false, error: '올바른 PDF 파일 형식이 아닙니다.' };
  }

  // 파일 크기 검증 (10MB)
  const maxSize = 10 * 1024 * 1024; // 10MB
  if (file.size > maxSize) {
    return { valid: false, error: '파일 크기는 10MB를 초과할 수 없습니다.' };
  }

  return { valid: true };
}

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

    const formData = await request.formData();
    const file = formData.get('file') as File;

    if (!file) {
      return NextResponse.json(
        {
          success: false,
          error: '파일이 업로드되지 않았습니다.',
        },
        { status: 400 }
      );
    }

    // 클라이언트 사이드 검증 (추가 검증)
    const validation = validatePDFFile(file);
    if (!validation.valid) {
      return NextResponse.json(
        {
          success: false,
          error: validation.error,
        },
        { status: 400 }
      );
    }

    // 파일을 Buffer로 변환
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    // 서버 사이드 검증
    const serverValidation = fileUploadSchema.safeParse({
      fileName: file.name,
      mimeType: file.type,
      fileSize: file.size,
    });

    if (!serverValidation.success) {
      return NextResponse.json(
        {
          success: false,
          error: serverValidation.error.errors[0].message,
        },
        { status: 400 }
      );
    }

    // S3에 업로드
    const uploadResult = await uploadToS3(
      buffer,
      file.name,
      file.type,
      authPayload.userId
    );

    // DB에 파일 정보 저장
    const fileUpload = await prisma.fileUpload.create({
      data: {
        userId: authPayload.userId,
        fileName: uploadResult.key.split('/').pop() || file.name,
        originalName: file.name,
        mimeType: file.type,
        fileSize: BigInt(file.size),
        s3Key: uploadResult.key,
        s3Url: uploadResult.url,
        status: 'uploaded',
      },
    });

    // TODO: PDF 텍스트 추출 (pdf-parse 등 라이브러리 사용)
    // const extractedText = await extractTextFromPDF(buffer);
    // await prisma.fileUpload.update({
    //   where: { id: fileUpload.id },
    //   data: { extractedText, status: 'completed' },
    // });

    return NextResponse.json({
      success: true,
      data: {
        fileUpload: {
          id: fileUpload.id,
          fileName: fileUpload.fileName,
          originalName: fileUpload.originalName,
          fileSize: Number(fileUpload.fileSize),
          status: fileUpload.status,
          createdAt: fileUpload.createdAt,
        },
      },
      message: '파일이 업로드되었습니다.',
    });
  } catch (error) {
    console.error('File upload error:', error);
    return NextResponse.json(
      {
        success: false,
        error: '파일 업로드 중 오류가 발생했습니다.',
      },
      { status: 500 }
    );
  }
}

