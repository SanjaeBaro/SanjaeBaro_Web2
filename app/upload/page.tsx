'use client';

import { useState, useRef, FormEvent } from 'react';
import { useRouter } from 'next/navigation';

export default function UploadPage() {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [uploadedFile, setUploadedFile] = useState<any>(null);

  const validateFile = (file: File): { valid: boolean; error?: string } => {
    // 확장자 검증
    if (!file.name.toLowerCase().endsWith('.pdf')) {
      return { valid: false, error: 'PDF 파일만 업로드 가능합니다.' };
    }

    // MIME 타입 검증
    if (file.type !== 'application/pdf') {
      return { valid: false, error: '올바른 PDF 파일 형식이 아닙니다.' };
    }

    // 파일 크기 검증 (10MB)
    const maxSize = 10 * 1024 * 1024;
    if (file.size > maxSize) {
      return { valid: false, error: '파일 크기는 10MB를 초과할 수 없습니다.' };
    }

    return { valid: true };
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (!selectedFile) return;

    const validation = validateFile(selectedFile);
    if (!validation.valid) {
      setError(validation.error || '파일 검증에 실패했습니다.');
      setFile(null);
      return;
    }

    setFile(selectedFile);
    setError('');
    setPreview(selectedFile.name);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!file) {
      setError('파일을 선택해주세요.');
      return;
    }

    setUploading(true);
    setError('');

    try {
      const formData = new FormData();
      formData.append('file', file);

      const response = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });

      const data = await response.json();

      if (data.success) {
        setUploadedFile(data.data.fileUpload);
        // PDF 내용 미리보기 가져오기
        setTimeout(async () => {
          try {
            const contentResponse = await fetch(`/api/upload/${data.data.fileUpload.id}/content`);
            const contentData = await contentResponse.json();
            if (contentData.success && contentData.data.preview) {
              setPreview(contentData.data.preview);
            }
          } catch (err) {
            console.error('Failed to fetch file content:', err);
          }
        }, 1000);
      } else {
        setError(data.error || '파일 업로드에 실패했습니다.');
      }
    } catch (err) {
      setError('파일 업로드 중 오류가 발생했습니다.');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto">
        <div className="bg-white shadow rounded-lg p-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">PDF 파일 업로드</h2>

          {error && (
            <div className="mb-6 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
              {error}
            </div>
          )}

          {!uploadedFile ? (
            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  PDF 파일 선택
                </label>
                <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-300 border-dashed rounded-md hover:border-primary transition-colors">
                  <div className="space-y-1 text-center">
                    <svg
                      className="mx-auto h-12 w-12 text-gray-400"
                      stroke="currentColor"
                      fill="none"
                      viewBox="0 0 48 48"
                    >
                      <path
                        d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8m-12 4h.02"
                        strokeWidth={2}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                    <div className="flex text-sm text-gray-600">
                      <label
                        htmlFor="file-upload"
                        className="relative cursor-pointer bg-white rounded-md font-medium text-primary hover:text-primary-dark focus-within:outline-none focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-primary"
                      >
                        <span>파일 선택</span>
                        <input
                          id="file-upload"
                          name="file-upload"
                          type="file"
                          accept=".pdf,application/pdf"
                          className="sr-only"
                          ref={fileInputRef}
                          onChange={handleFileChange}
                        />
                      </label>
                      <p className="pl-1">또는 드래그 앤 드롭</p>
                    </div>
                    <p className="text-xs text-gray-500">PDF 파일만 업로드 가능 (최대 10MB)</p>
                    {file && (
                      <p className="text-sm text-gray-700 mt-2">
                        선택된 파일: {file.name} ({(file.size / 1024 / 1024).toFixed(2)} MB)
                      </p>
                    )}
                  </div>
                </div>
              </div>

              <button
                type="submit"
                disabled={!file || uploading}
                className="w-full px-6 py-3 bg-primary text-white rounded-md hover:bg-primary-dark disabled:opacity-50 font-semibold"
              >
                {uploading ? '업로드 중...' : '업로드'}
              </button>
            </form>
          ) : (
            <div className="space-y-6">
              <div className="bg-green-50 border border-green-200 rounded-lg p-6">
                <div className="flex items-center space-x-2 mb-2">
                  <svg
                    className="w-6 h-6 text-green-600"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M5 13l4 4L19 7"
                    />
                  </svg>
                  <h3 className="text-lg font-semibold text-green-800">
                    파일 업로드 완료
                  </h3>
                </div>
                <p className="text-gray-700">파일명: {uploadedFile.originalName}</p>
                <p className="text-sm text-gray-600">
                  크기: {(uploadedFile.fileSize / 1024 / 1024).toFixed(2)} MB
                </p>
              </div>

              {preview && (
                <div className="bg-gray-50 border border-gray-200 rounded-lg p-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">
                    PDF 내용 미리보기
                  </h3>
                  <div className="bg-white border border-gray-300 rounded p-4 max-h-96 overflow-y-auto">
                    <pre className="text-sm text-gray-700 whitespace-pre-wrap">
                      {preview}
                    </pre>
                  </div>
                </div>
              )}

              <button
                onClick={() => router.push('/payment')}
                className="w-full px-6 py-3 bg-accent text-white rounded-md hover:bg-accent-dark font-semibold"
              >
                결제 안내 페이지로 이동 →
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

