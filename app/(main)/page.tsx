import Link from 'next/link';
import { FiCheckCircle } from "react-icons/fi";

export default function LandingPage() {
  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="bg-white py-20 pb-0">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h1 className="text-4xl md:text-5xl font-bold text-[#353985] mb-6">
              산재 전문 노무사가 설계한
              <br />
              AI 기반 산재보상 자동화 서비스
            </h1>
            <p className="text-lg text-[#4A5565] mb-8 max-w-2xl mx-auto">
              수천 건의 산재 승인 데이터를 학습한 AI가 승인 가능성을 예측하고
              맞춤형 서류를 자동 생성합니다.
            </p>
            <div className='items-center justify-center flex'>
              <Link
                href="/register"
                className="block w-full md:w-[220px] text-center bg-accent text-white px-8 py-4 rounded-lg 
                  text-lg font-semibold hover:bg-accent-dark transition-colors shadow-md"
                >
                바로 시작하기 →
              </Link>
            </div>
            <p className="mt-4 text-sm text-[#6A7282]">
              이미 계정이 있으신가요?{' '}
              <Link href="/login" className="text-primary hover:underline">
                로그인
              </Link>
            </p>
          </div>
        </div>
      </section>

      {/* 가운데 선 */}
      <div className="w-full flex justify-center">
        <div className="w-full max-w-[800px] border-t border-gray-300 my-10" />
      </div>
      
      {/* Service Highlights */}
      <section className="">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl font-bold text-center text-[#353985] mb-12">
            노무법인 바로가 직접 운영합니다
          </h2>
          <div className="max-w-[800px] mx-auto grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="flex items-center gap-3 bg-[#E0E7FF] rounded-lg px-4 py-3 pb-3 max-w-full md:max-w-[320px]">
              <div className="flex items-center space-x-4">
                <FiCheckCircle className="w-[24px] h-[24px] text-[#71C7AD]" />
                <div>
                  <span className="text-sm font-medium text-[#353985]">
                    실제 승인 사례 데이터 기반 AI 분석
                  </span>
                </div>
              </div>
            </div>  
            <div className="flex items-center gap-3 bg-[#E0E7FF] rounded-lg px-4 py-3 pb-3 max-w-full md:max-w-[320px]">
                <FiCheckCircle className="w-[24px] h-[24px] text-[#71C7AD]" />
                <div>
                  <span className="text-sm font-medium text-[#353985]">
                    승인 가능성 자동 예측 시스템
                  </span>
                </div>
            </div>
            <div className="flex items-center gap-3 bg-[#E0E7FF] rounded-lg px-4 py-3 pb-3 max-w-full md:max-w-[320px]">
                <FiCheckCircle className="w-[24px] h-[24px] text-[#71C7AD]" />
                <div>
                  <span className="text-sm font-medium text-[#353985]">
                    4시간 이내 결과 알림
                  </span>
                </div>
            </div>
          </div>
        </div>
      </section>

      {/* Service Benefits */}
      <section className="bg-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="bg-white border border-gray-200 rounded-lg p-6 shadow-sm flex flex-col items-center text-center">
              <div className="w-16 h-16 bg-gray-100 rounded-full mb-4 flex items-center justify-center">
                <svg
                  className="w-8 h-8 text-gray-400"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M13 10V3L4 14h7v7l9-11h-7z"
                  />
                </svg>
              </div>
              <h3 className="text-xl font-bold text-[#353985] mb-2">빠른 절차</h3>
              <p className="text-gray-600">
                복잡한 서류 작성을 하루 안에 완료하세요
              </p>
            </div>
          <div className="bg-white border border-gray-200 rounded-lg p-6 shadow-sm flex flex-col items-center text-center">
              <div className="w-16 h-16 bg-gray-100 rounded-full mb-4 flex items-center justify-center">
                <svg
                  className="w-8 h-8 text-gray-400"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"
                  />
                </svg>
              </div>
              <h3 className="text-xl font-bold text-[#353985] mb-2">AI 자동 분석</h3>
              <p className="text-gray-600">
                산재 전문 노무사가 설계한 AI 기술로 정확한 분석
              </p>
            </div>
            <div className="bg-white border border-gray-200 rounded-lg p-6 shadow-sm flex flex-col items-center text-center">
              <div className="w-16 h-16 bg-gray-100 rounded-full mb-4 flex items-center justify-center">
                <svg
                  className="w-8 h-8 text-gray-400"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                  />
                </svg>
              </div>
              <h3 className="text-xl font-bold text-[#353985] mb-2">맞춤형 서류</h3>
              <p className="text-gray-600">
                개인 상황에 맞는 정확한 서류 작성
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Data-based AI Analysis */}
      <section className="bg-gray-50 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-10">
          <h2 className="text-4xl text-center text-[#353985] mb-4">
            데이터 기반 AI 분석 시스템
          </h2>
          <p className="text-center text-gray-600 mb-12 max-w-2xl mx-auto">
            산재 전문 노무사의 실제 승인 사례를 학습한 AI가 정확한 분석을 제공합니다
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="bg-white border border-gray-200 rounded-lg p-6 shadow-md flex flex-col items-center text-center">
              <div className="w-16 h-16 bg-gray-100 rounded-full mb-4 flex items-center justify-center">
                <svg
                  className="w-8 h-8 text-gray-400"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
              </div>
              <h3 className="text-lg font-bold text-[#353985] mb-2">
                실제 사례 데이터 학습
              </h3>
              <p className="text-gray-600">
                수천 건의 산재 승인/불승인 사례를 분석하여 패턴을 학습한 AI 시스템
              </p>
            </div>
            <div className="bg-white border border-gray-200 rounded-lg p-6 shadow-md flex flex-col items-center text-center">
              <div className="w-16 h-16 bg-gray-100 rounded-full mb-4 flex items-center justify-center">
                <svg
                  className="w-8 h-8 text-gray-400"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
                  />
                </svg>
              </div>
              <h3 className="text-lg font-bold text-[#353985] mb-2">
                승인 가능성 자동 예측
              </h3>
              <p className="text-gray-600">
                AI가 입력된 정보를 분석하여 승인 가능성을 자동으로 예측합니다
              </p>
            </div>
            <div className="bg-white border border-gray-200 rounded-lg p-6 shadow-md flex flex-col items-center text-center">
              <div className="w-16 h-16 bg-gray-100 rounded-full mb-4 flex items-center justify-center">
                <svg
                  className="w-8 h-8 text-gray-400"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                  />
                </svg>
              </div>
              <h3 className="text-lg font-bold text-[#353985] mb-2">서류 자동 생성</h3>
              <p className="text-gray-600">
                재해경위서 등 필요한 산재 신청 서류를 AI가 자동으로 작성합니다
              </p>
            </div>
          </div>
        </div>

        {/* Quote */}
        <section>
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="bg-white rounded-lg p-8 text-center shadow-md">
              <p className="text-lg text-gray-700 italic mb-4">
                "산재보상 청구는 정확한 법률지식과 경험이 필요합니다. 산재바로는 노무사가
                설계한 AI 시스템을 통해 신뢰할 수 있는 분석 결과를 제공합니다."
              </p>
              {/* 가운데 선 */}
              <div className="w-full flex justify-center">
                <div className="w-full max-w-[100px] border-t border-gray-800 my-10" />
              </div>
              <p className="text-[#335985] font-semibold">노무법인 바로</p>
            </div>
          </div>
        </section>
      </section>

      

      {/* Process Flow */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-4xl text-center text-[#335985] mb-12">
            이렇게 진행됩니다
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            {[
              {
                number: '1',
                title: '질문 답변',
                description: '간단한 질문에 답변해주세요',
                bg: 'bg-[#353985]',
              },
              {
                number: '2',
                title: 'AI 데이터 분석',
                description: 'AI가 사례 데이터 기반 분석을 진행합니다',
                bg: 'bg-[#5B76BA]',
              },
              {
                number: '3',
                title: '예측 보고서 생성',
                description: '승인 가능성 예측과 불승인 리스크 보고서를 생성합니다',
                bg: 'bg-[#71C7AD]',
              },
              {
                number: '4',
                title: '서류 전달',
                description: '카카오톡으로 결과를 받습니다',
                bg: 'bg-[#F47856]',
              },
            ].map((step) => (
              <div key={step.number} className="text-center">
                <div
                  className={`${step.bg} text-white rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4 text-2xl`}
                >
                  {step.number}
                </div>
                <h3 className="text-lg font-bold text-gray-900 mb-2">{step.title}</h3>
                <p className="text-gray-600">{step.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Statistics */}
      <section className="bg-[#EFF6FF] py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
            <div>
              <div className="text-5xl text-[#353985] mb-2">2,000+</div>
              <p className="text-[#4A5565]">AI 학습 승인 사례</p>
            </div>
            <div>
              <div className="text-5xl text-[#353985] text-primary mb-2">24h</div>
              <p className="text-[#4A5565]">평균 분석 완료 시간</p>
            </div>
            <div>
              <div className="text-5xl text-[#353985] text-primary mb-2">98%</div>
              <p className="text-[#4A5565]">예측 정확도</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

