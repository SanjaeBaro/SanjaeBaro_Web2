'use client';

import { useState, useEffect, FormEvent } from 'react';
import { useRouter, useParams } from 'next/navigation';

// 설문 질문 정의 (실제로는 API에서 가져올 수 있음)
const surveyQuestions: Record<number, any[]> = {
  1: [
    {
      id: 'accident_date',
      type: 'text',
      question: '사고 발생일을 입력해주세요',
      required: true,
      validation: { pattern: '^\\d{4}-\\d{2}-\\d{2}$' },
    },
    {
      id: 'accident_type',
      type: 'select',
      question: '사고 유형을 선택해주세요',
      required: true,
      options: ['업무상 재해', '업무상 질병', '통근재해'],
    },
    {
      id: 'workplace',
      type: 'text',
      question: '근무지 주소를 입력해주세요',
      required: true,
    },
  ],
  2: [
    {
      id: 'injury_part',
      type: 'multi-select',
      question: '부상 부위를 선택해주세요 (복수 선택 가능)',
      required: true,
      options: ['머리', '목', '어깨', '팔', '손', '등', '허리', '다리', '발', '기타'],
    },
    {
      id: 'severity',
      type: 'radio',
      question: '부상 정도를 선택해주세요',
      required: true,
      options: ['경상', '중상', '중증'],
    },
  ],
  3: [
    {
      id: 'hospital_name',
      type: 'text',
      question: '치료 병원명을 입력해주세요',
      required: true,
    },
    {
      id: 'treatment_period',
      type: 'number',
      question: '치료 기간(일)을 입력해주세요',
      required: true,
      validation: { min: 1 },
    },
  ],
};

export default function SurveyPage() {
  const router = useRouter();
  const params = useParams();
  const step = parseInt(params.step as string, 10);

  const [questions, setQuestions] = useState<any[]>([]);
  const [answers, setAnswers] = useState<Record<string, any>>({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const stepQuestions = surveyQuestions[step];
    if (!stepQuestions) {
      router.push('/survey/1');
      return;
    }
    setQuestions(stepQuestions);
  }, [step, router]);

  const handleAnswerChange = (questionId: string, value: any) => {
    setAnswers((prev) => ({
      ...prev,
      [questionId]: value,
    }));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');

    // 필수 항목 확인
    const requiredQuestions = questions.filter((q) => q.required);
    const missingAnswers = requiredQuestions.filter(
      (q) => !answers[q.id] || (Array.isArray(answers[q.id]) && answers[q.id].length === 0)
    );

    if (missingAnswers.length > 0) {
      setError('모든 필수 항목을 입력해주세요.');
      return;
    }

    setLoading(true);

    try {
      const response = await fetch('/api/survey/submit', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          step,
          answers,
        }),
      });

      const data = await response.json();

      if (data.success) {
        if (step < 3) {
          router.push(`/survey/${step + 1}`);
        } else {
          router.push(`/analysis?surveyId=${data.data.surveyResultId}`);
        }
      } else {
        setError(data.error || '설문 제출에 실패했습니다.');
      }
    } catch (err) {
      setError('설문 제출 중 오류가 발생했습니다.');
    } finally {
      setLoading(false);
    }
  };

  if (!questions.length) {
    return <div className="min-h-screen flex items-center justify-center">로딩 중...</div>;
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto">
        <div className="bg-white shadow rounded-lg p-8">
          <div className="mb-6">
            <div className="flex items-center justify-between mb-2">
              <h2 className="text-2xl font-bold text-gray-900">설문 조사</h2>
              <span className="text-sm text-gray-500">단계 {step} / 3</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2 mt-4">
              <div
                className="bg-primary h-2 rounded-full transition-all"
                style={{ width: `${(step / 3) * 100}%` }}
              />
            </div>
          </div>

          {error && (
            <div className="mb-6 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            {questions.map((question) => (
              <div key={question.id} className="space-y-2">
                <label className="block text-sm font-medium text-gray-700">
                  {question.question}
                  {question.required && <span className="text-red-500 ml-1">*</span>}
                </label>

                {question.type === 'text' && (
                  <input
                    type="text"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-primary focus:border-primary"
                    value={answers[question.id] || ''}
                    onChange={(e) => handleAnswerChange(question.id, e.target.value)}
                    required={question.required}
                    pattern={question.validation?.pattern}
                  />
                )}

                {question.type === 'number' && (
                  <input
                    type="number"
                    min={question.validation?.min}
                    max={question.validation?.max}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-primary focus:border-primary"
                    value={answers[question.id] || ''}
                    onChange={(e) => handleAnswerChange(question.id, parseInt(e.target.value, 10))}
                    required={question.required}
                  />
                )}

                {question.type === 'select' && (
                  <select
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-primary focus:border-primary"
                    value={answers[question.id] || ''}
                    onChange={(e) => handleAnswerChange(question.id, e.target.value)}
                    required={question.required}
                  >
                    <option value="">선택해주세요</option>
                    {question.options?.map((option: string) => (
                      <option key={option} value={option}>
                        {option}
                      </option>
                    ))}
                  </select>
                )}

                {question.type === 'radio' && (
                  <div className="space-y-2">
                    {question.options?.map((option: string) => (
                      <label key={option} className="flex items-center">
                        <input
                          type="radio"
                          name={question.id}
                          value={option}
                          checked={answers[question.id] === option}
                          onChange={(e) => handleAnswerChange(question.id, e.target.value)}
                          required={question.required}
                          className="mr-2"
                        />
                        <span>{option}</span>
                      </label>
                    ))}
                  </div>
                )}

                {question.type === 'multi-select' && (
                  <div className="space-y-2">
                    {question.options?.map((option: string) => (
                      <label key={option} className="flex items-center">
                        <input
                          type="checkbox"
                          value={option}
                          checked={(answers[question.id] || []).includes(option)}
                          onChange={(e) => {
                            const current = answers[question.id] || [];
                            const updated = e.target.checked
                              ? [...current, option]
                              : current.filter((v: string) => v !== option);
                            handleAnswerChange(question.id, updated);
                          }}
                          className="mr-2"
                        />
                        <span>{option}</span>
                      </label>
                    ))}
                  </div>
                )}
              </div>
            ))}

            <div className="flex justify-between pt-6">
              {step > 1 && (
                <button
                  type="button"
                  onClick={() => router.push(`/survey/${step - 1}`)}
                  className="px-6 py-2 border border-gray-300 rounded-md text-gray-700 bg-white hover:bg-gray-50"
                >
                  이전
                </button>
              )}
              <button
                type="submit"
                disabled={loading}
                className="ml-auto px-6 py-2 bg-primary text-white rounded-md hover:bg-primary-dark disabled:opacity-50"
              >
                {loading ? '제출 중...' : step < 3 ? '다음' : '제출'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

