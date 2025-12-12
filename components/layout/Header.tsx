'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { LuShieldCheck } from "react-icons/lu";

export function Header() {
  const pathname = usePathname();
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  useEffect(() => {
    // 인증 상태 확인
    fetch('/api/auth/me')
      .then((res) => res.json())
      .then((data) => {
        setIsLoggedIn(data.success);
      })
      .catch(() => {
        setIsLoggedIn(false);
      });
  }, [pathname]);

  return (
    <header className="bg-white border-b border-gray-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center space-x-2">
            <img src="/assets/images/icon_logo.svg" alt="Logo" className="w-12 h-12"/>
          </Link>

          <div className="flex flex-col items-center">
            <div className="flex items-center gap-3 bg-[#E0E7FF] rounded-lg px-4 py-2">
              <LuShieldCheck className="w-[18px] h-[18px] text-[#353985]" />
              <span className="text-sm font-medium text-[#353985]">
                노무사가 직접 운영하는 산재 전문 서비스 · 노무법인 바로
              </span>
            </div>
          </div>

          {/* Navigation */}
          <nav className="flex items-center space-x-4">
            {isLoggedIn ? (
              <>
                <Link
                  href="/survey/1"
                  className="text-gray-700 hover:text-primary transition-colors"
                >
                  설문 시작
                </Link>
                <button
                  onClick={async () => {
                    await fetch('/api/auth/logout', { method: 'POST' });
                    window.location.href = '/';
                  }}
                  className="text-[#353985] hover:text-primary transition-colors"
                >
                  로그아웃
                </button>
              </>
            ) : (
              <Link
                href="/login"
                className="px-4 py-2 text-[#353985] border border-[#353985] rounded-md "
              >
                로그인
              </Link>
            )}
          </nav>
        </div>
      </div>
    </header>
  );
}

