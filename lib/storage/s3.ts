import AWS from 'aws-sdk';
import { v4 as uuidv4 } from 'uuid';

const s3 = new AWS.S3({
  accessKeyId: process.env.AWS_ACCESS_KEY_ID,
  secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  region: process.env.AWS_REGION || 'ap-northeast-2',
});

const BUCKET_NAME = process.env.AWS_S3_BUCKET || 'sanjae-baro-uploads';

export interface UploadResult {
  key: string;
  url: string;
  location: string;
}

/**
 * 파일을 S3에 업로드
 */
export async function uploadToS3(
  file: Buffer,
  fileName: string,
  mimeType: string,
  userId: string
): Promise<UploadResult> {
  const fileExtension = fileName.split('.').pop();
  const s3Key = `uploads/${userId}/${uuidv4()}.${fileExtension}`;

  const params: AWS.S3.PutObjectRequest = {
    Bucket: BUCKET_NAME,
    Key: s3Key,
    Body: file,
    ContentType: mimeType,
    ACL: 'private', // 비공개 파일
  };

  const result = await s3.upload(params).promise();

  return {
    key: s3Key,
    url: result.Location,
    location: result.Location,
  };
}

/**
 * S3에서 파일 삭제
 */
export async function deleteFromS3(key: string): Promise<void> {
  const params: AWS.S3.DeleteObjectRequest = {
    Bucket: BUCKET_NAME,
    Key: key,
  };

  await s3.deleteObject(params).promise();
}

/**
 * S3에서 파일 다운로드 URL 생성 (서명된 URL)
 */
export async function getSignedUrl(key: string, expiresIn: number = 3600): Promise<string> {
  const params = {
    Bucket: BUCKET_NAME,
    Key: key,
    Expires: expiresIn,
  };

  return s3.getSignedUrl('getObject', params);
}

