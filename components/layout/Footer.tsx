import Link from 'next/link';

export function Footer() {
  return (
    <footer className="bg-gray-50 border-t border-gray-200 mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex flex-col items-center justify-center gap-8 text-center">
          {/* Company Info */}
          <div>
            <h3 className="text-lg font-bold text-gray-900 mb-4">노무법인 바로</h3>
            <div className="flex items-center space-x-2 text-green-600 mb-4">
              <svg
                className="w-5 h-5"
                fill="currentColor"
                viewBox="0 0 20 20"
              >
                <path
                  fillRule="evenodd"
                  d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                  clipRule="evenodd"
                />
              </svg>
              <span className="text-sm">고용노동부 인가 노무법인</span>
            </div>
            <div className="space-y-2 text-sm text-gray-600">
              <p>사업자등록번호: 810-81-03359</p>
              <p>대표전화: 1811-2585</p>
              <p>
                공식홈페이지:{' '}
                <Link
                  href="https://barolabor.kr"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-primary hover:underline"
                >
                  barolabor.kr
                </Link>
              </p>
            </div>
          </div>
          {/* Copyright */}
          <div className="flex items-center">
            <p className="text-sm text-gray-500">
              Copyright © 노무법인 바로. All rights reserved.
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}

