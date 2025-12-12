'use client';

import { useState, FormEvent } from 'react';
import { useRouter } from 'next/navigation';

export default function PaymentPage() {
  const router = useRouter();

  const [amount] = useState(50000); // 기본 결제 금액
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await fetch('/api/payment/create', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          amount,
          method: 'bank_transfer',
          bankName: '우리은행',
          accountNumber: '1002-123-456789',
          accountHolder: '노무법인 바로',
        }),
      });

      const data = await response.json();

      if (data.success) {
        setSubmitted(true);
      } else {
        setError(data.error || '결제 정보 생성에 실패했습니다.');
      }
    } catch (err) {
      setError('결제 정보 생성 중 오류가 발생했습니다.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto">
        <div className="bg-white shadow rounded-lg p-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">무통장 입금 안내</h2>

          {error && (
            <div className="mb-6 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
              {error}
            </div>
          )}

          {!submitted ? (
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">결제 정보</h3>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-gray-700">서비스 이용료</span>
                    <span className="font-semibold text-gray-900">
                      {amount.toLocaleString()}원
                    </span>
                  </div>
                  <div className="border-t border-blue-200 pt-3 flex justify-between">
                    <span className="text-lg font-bold text-gray-900">총 결제금액</span>
                    <span className="text-lg font-bold text-primary">
                      {amount.toLocaleString()}원
                    </span>
                  </div>
                </div>
              </div>

              <div className="bg-gray-50 border border-gray-200 rounded-lg p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">입금 계좌 정보</h3>
                <div className="space-y-2 text-gray-700">
                  <div className="flex justify-between">
                    <span>은행명:</span>
                    <span className="font-semibold">우리은행</span>
                  </div>
                  <div className="flex justify-between">
                    <span>계좌번호:</span>
                    <span className="font-semibold">1002-123-456789</span>
                  </div>
                  <div className="flex justify-between">
                    <span>예금주:</span>
                    <span className="font-semibold">노무법인 바로</span>
                  </div>
                </div>
              </div>

              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6">
                <h4 className="font-semibold text-gray-900 mb-2">안내사항</h4>
                <ul className="list-disc list-inside space-y-1 text-sm text-gray-700">
                  <li>입금 확인 후 서비스가 제공됩니다.</li>
                  <li>입금자명은 회원명과 동일하게 입력해주세요.</li>
                  <li>입금 확인은 영업일 기준 1-2일 소요됩니다.</li>
                  <li>문의사항은 대표전화(1811-2585)로 연락주세요.</li>
                </ul>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full px-6 py-3 bg-accent text-white rounded-md hover:bg-accent-dark disabled:opacity-50 font-semibold"
              >
                {loading ? '처리 중...' : '결제 정보 확인'}
              </button>
            </form>
          ) : (
            <div className="space-y-6">
              <div className="bg-green-50 border border-green-200 rounded-lg p-6 text-center">
                <svg
                  className="w-16 h-16 text-green-600 mx-auto mb-4"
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
                <h3 className="text-xl font-semibold text-green-800 mb-2">
                  결제 정보가 등록되었습니다
                </h3>
                <p className="text-gray-700">
                  입금 확인 후 카카오톡으로 결과를 안내드리겠습니다.
                </p>
              </div>

              <div className="bg-gray-50 border border-gray-200 rounded-lg p-6">
                <h4 className="font-semibold text-gray-900 mb-4">입금 정보</h4>
                <div className="space-y-2 text-gray-700">
                  <div className="flex justify-between">
                    <span>입금 금액:</span>
                    <span className="font-semibold">{amount.toLocaleString()}원</span>
                  </div>
                  <div className="flex justify-between">
                    <span>입금 계좌:</span>
                    <span className="font-semibold">우리은행 1002-123-456789</span>
                  </div>
                  <div className="flex justify-between">
                    <span>예금주:</span>
                    <span className="font-semibold">노무법인 바로</span>
                  </div>
                </div>
              </div>

              <button
                onClick={() => router.push('/')}
                className="w-full px-6 py-3 bg-primary text-white rounded-md hover:bg-primary-dark font-semibold"
              >
                홈으로 돌아가기
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

