'use client';

import { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';

export default function AnalysisPage() {
//   const router = useRouter();
//   const searchParams = useSearchParams();
//   const surveyId = searchParams.get('surveyId');

//   const [status, setStatus] = useState<'analyzing' | 'completed' | 'failed'>('analyzing');
//   const [analysis, setAnalysis] = useState<any>(null);

//   useEffect(() => {
//     if (!surveyId) {
//       router.push('/survey/1');
//       return;
//     }

//     // 폴링으로 분석 상태 확인
//     const interval = setInterval(async () => {
//       try {
//         const response = await fetch(`/api/survey/result/${surveyId}`);
//         const data = await response.json();

//         if (data.success && data.data.surveyResult) {
//           const result = data.data.surveyResult;
//           setStatus(result.status);

//           if (result.status === 'completed') {
//             setAnalysis({
//               approvalProbability: result.approvalProbability,
//               riskFactors: result.riskFactors,
//               aiAnalysis: result.aiAnalysis,
//             });
//             clearInterval(interval);
//           } else if (result.status === 'failed') {
//             clearInterval(interval);
//           }
//         }
//       } catch (error) {
//         console.error('Failed to fetch analysis status:', error);
//       }
//     }, 2000); // 2초마다 확인

//     return () => clearInterval(interval);
//   }, [surveyId, router]);

//   if (status === 'analyzing') {
//     return (
//       <div className="min-h-screen flex items-center justify-center bg-gray-50">
//         <div className="text-center">
//           <div className="inline-block animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-primary mb-4"></div>
//           <h2 className="text-2xl font-bold text-gray-900 mb-2">AI 분석 중...</h2>
//           <p className="text-gray-600">
//             수천 건의 산재 승인 데이터를 기반으로 분석을 진행하고 있습니다.
//           </p>
//           <p className="text-sm text-gray-500 mt-4">잠시만 기다려주세요.</p>
//         </div>
//       </div>
//     );
//   }

//   if (status === 'failed') {
//     return (
//       <div className="min-h-screen flex items-center justify-center bg-gray-50">
//         <div className="text-center">
//           <div className="text-red-500 text-6xl mb-4">✕</div>
//           <h2 className="text-2xl font-bold text-gray-900 mb-2">분석 실패</h2>
//           <p className="text-gray-600 mb-6">
//             분석 중 오류가 발생했습니다. 다시 시도해주세요.
//           </p>
//           <button
//             onClick={() => router.push('/survey/1')}
//             className="px-6 py-2 bg-primary text-white rounded-md hover:bg-primary-dark"
//           >
//             설문 다시 시작
//           </button>
//         </div>
//       </div>
//     );
//   }

  return (
    <div>분석</div>
    // <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
    //   <div className="max-w-3xl mx-auto">
    //     <div className="bg-white shadow rounded-lg p-8">
    //       <h2 className="text-2xl font-bold text-gray-900 mb-6">AI 분석 결과</h2>

    //       {analysis && (
    //         <div className="space-y-6">
    //           {/* 승인 가능성 */}
    //           <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
    //             <h3 className="text-lg font-semibold text-gray-900 mb-4">
    //               승인 가능성
    //             </h3>
    //             <div className="flex items-center space-x-4">
    //               <div className="text-5xl font-bold text-primary">
    //                 {analysis.approvalProbability}%
    //               </div>
    //               <div className="flex-1">
    //                 <div className="w-full bg-gray-200 rounded-full h-4">
    //                   <div
    //                     className="bg-primary h-4 rounded-full transition-all"
    //                     style={{ width: `${analysis.approvalProbability}%` }}
    //                   />
    //                 </div>
    //               </div>
    //             </div>
    //           </div>

    //           {/* 리스크 요인 */}
    //           {analysis.riskFactors && analysis.riskFactors.length > 0 && (
    //             <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6">
    //               <h3 className="text-lg font-semibold text-gray-900 mb-4">
    //                 불승인 리스크 요인
    //               </h3>
    //               <ul className="list-disc list-inside space-y-2">
    //                 {analysis.riskFactors.map((factor: string, index: number) => (
    //                   <li key={index} className="text-gray-700">
    //                     {factor}
    //                   </li>
    //                 ))}
    //               </ul>
    //             </div>
    //           )}

    //           {/* AI 분석 상세 */}
    //           {analysis.aiAnalysis && (
    //             <div className="bg-gray-50 border border-gray-200 rounded-lg p-6">
    //               <h3 className="text-lg font-semibold text-gray-900 mb-4">
    //                 AI 분석 상세
    //               </h3>
    //               {analysis.aiAnalysis.recommendations && (
    //                 <div>
    //                   <h4 className="font-medium text-gray-700 mb-2">권장사항</h4>
    //                   <ul className="list-disc list-inside space-y-1">
    //                     {analysis.aiAnalysis.recommendations.map(
    //                       (rec: string, index: number) => (
    //                         <li key={index} className="text-gray-600">
    //                           {rec}
    //                         </li>
    //                       )
    //                     )}
    //                   </ul>
    //                 </div>
    //               )}
    //             </div>
    //           )}

    //           {/* 다음 단계 */}
    //           <div className="pt-6 border-t">
    //             <button
    //               onClick={() => router.push('/upload')}
    //               className="w-full px-6 py-3 bg-accent text-white rounded-md hover:bg-accent-dark font-semibold"
    //             >
    //               PDF 업로드하기 →
    //             </button>
    //           </div>
    //         </div>
    //       )}
    //     </div>
    //   </div>
    // </div>
  );
}

