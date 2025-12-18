"use client"
import { CheckCircle2 } from 'lucide-react';
import { useState, useEffect, useRef } from 'react';
import { getAuth, signInWithCustomToken } from "firebase/auth";

// interface AuthPageProps {
//   onAuthSuccess: () => void;
// }

function toE164(phone: string): string {
  // 01012345678 → +821012345678
  if (phone.startsWith('010')) {
    return '+82' + phone.substring(1)
  }
  return phone
}

export default function AuthPage() {
  const [activeTab, setActiveTab] = useState<'login' | 'signup'>('signup');
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    verificationCode: ''
  });
  const [verificationSent, setVerificationSent] = useState(false);
  const [timer, setTimer] = useState(0);
  const [isVerified, setIsVerified] = useState(false);


  const [phoneNumber, setPhoneNumber] = useState("");
  const [code, setCode] = useState("");
  const [step, setStep] = useState<"send" | "verify">("send");
  const [loading, setLoading] = useState(false); // 🔹 함수에서 사용하는 상태
  const [error, setError] = useState("");        // 🔹 함수에서 사용하는 상태

  // Timer countdown
  useEffect(() => {
    if (timer <= 0) {
      // 🔑 타이머 종료 → 재전송 가능
      setVerificationSent(false);
      return;
    }

    if (timer > 0) {
      const interval = setInterval(() => {
        setTimer((prev) => prev - 1);
      }, 1000);
      return () => clearInterval(interval);
    }
  }, [timer]);

  

  const handleSubmit = (e: React.FormEvent) => {
    // e.preventDefault();
    if (isVerified) {
      // alert("인증되지 않은 상태입니다");
      return;
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSendVerification = async () => {
    
    if(activeTab === 'signup'){
      if (!formData.name || !formData.phone ) {
        alert("이름과 전화번호를 입력하세요");
        return;
      }
    }else{
      if (!formData.phone ) {
        alert("전화번호를 입력하세요");
        return;
      }
    }


    const digitsOnly = formData.phone.replace(/\D/g, "");

    if (digitsOnly.length > 11) {
      alert("올바른 전화번호를 입력해주세요.");
      return;
    }

    try {
      const phoneNumber = digitsOnly;

      const res = await fetch("/api/sms/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phoneNumber }),
      });

      if (!res.ok) {
        throw new Error("인증번호 발송 실패");
      }
      
      // 3) 성공 처리
      setVerificationSent(true);
      setTimer(180); // 3분 타이머

      alert("인증번호가 발송되었습니다.");
    } catch (error) {
      console.error(error);
      alert("인증번호 발송에 실패했습니다.");
    }
  };

  const handleVerifyCode = async () => {
    if (!formData.verificationCode || formData.verificationCode.length !== 6) {
      alert("인증번호 6자리를 입력해주세요.");
      return;
    }

    try {
      setLoading(true);
      setError("");
  
      const res = await fetch("/api/sms/verify", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          phoneNumber: formData.phone, // 인증 요청 시 사용한 번호
          code: formData.verificationCode,      // 사용자가 입력한 인증번호
        }),
      });
  
      const data = await res.json();
  
      if (!res.ok) {
        throw new Error(data.error || "인증 실패");
      }
  
      // ✅ 인증 성공
      alert("인증이 완료되었습니다.");
      setIsVerified(true); // UI 상태용
    } catch (error: any) {
      alert(error.message || "인증에 실패했습니다.");
    } finally {
      setLoading(false);
    }
    
  };

  const handleSignUp = async () => {
    console.log("사인업 요청")
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: formData.name,
          phoneNumber: toE164(formData.phone),
        }),
      })
  
      const data = await res.json()
  
      // if (!res.ok) {
      //   alert(data.message)
      //   return
      // }

      // 🔥 핵심: 상태 코드만 보고 분기
      alert('회원가입이 완료되었습니다.')
      if (res.status === 200 || res.status === 409) {
        // UX 목적: 플로우 종료 → 로그인 이동
        handleTabChange('login')
        return
      }
  
    } catch (error) {
      console.error(error)
      alert('회원가입 중 오류가 발생했습니다.')
    }
  };

  const handleLogin = async () => {
    console.log("0. Auth 초기화 시도");

    try {
      const auth = getAuth();
  
      console.log("1️⃣ Firebase Auth instance", auth);
      console.log("2️⃣ Login phoneNumber:", formData.phone);
  
      // 1️⃣ 서버 로그인 API 호출
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          phoneNumber: formData.phone,
        }),
      });
  
      console.log("3️⃣ API response status:", res.status);
  
      const rawText = await res.text();
      console.log("4️⃣ API raw response:", rawText);
  
      let data: any;
      try {
        data = JSON.parse(rawText);
      } catch {
        console.error("❌ JSON 파싱 실패");
        return;
      }
  
      console.log("5️⃣ Parsed response:", data);
  
      if (!res.ok) {
        console.error("❌ API error:", data);
        alert(data.error || "로그인 API 실패");
        return;
      }
  
      // 2️⃣ Custom Token 검증
      if (!data.token || typeof data.token !== "string") {
        console.error("❌ Custom Token invalid:", data.token);
        alert("로그인 토큰이 올바르지 않습니다.");
        return;
      }
  
      console.log("6️⃣ Custom Token length:", data.token.length);
      console.log("7️⃣ Custom Token preview:", data.token.substring(0, 20) + "...");
  
      // 3️⃣ Firebase 로그인
      try {
        const userCredential = await signInWithCustomToken(auth, data.token);
        console.log("8️⃣ Firebase login success:", userCredential.user);
      } catch (e: any) {
        console.error("❌ Firebase login error");
        console.error("   code:", e.code);
        console.error("   message:", e.message);
        console.error("   full error:", e);
  
        alert(`Firebase 로그인 실패\n${e.code}`);
        return;
      }
  
      // 4️⃣ 로그인 성공
      alert("로그인 성공");
      console.log("✅ Login completed successfully");
  
    } catch (error) {
      console.error("❌ Unexpected error:", error);
      alert("로그인 중 알 수 없는 오류 발생");
    } finally {
      console.groupEnd();
    }
    // try {
    //   const auth = getAuth();
  
    //   // 1️⃣ 서버 로그인 API 호출
    //   const res = await fetch("/api/auth/login", {
    //     method: "POST",
    //     headers: {
    //       "Content-Type": "application/json",
    //     },
    //     body: JSON.stringify({
    //       phoneNumber: formData.phone, // 인증 완료된 전화번호
    //     }),
    //   });
  
    //   const data = await res.json();
  
    //   if (!res.ok) {
    //     alert(data.error || "로그인 실패");
    //     return;
    //   }
  
    //   // 2️⃣ Custom Token으로 Firebase 로그인
    //   try {
    //     await signInWithCustomToken(auth, data.token);
    //   } catch (e: any) {
    //     console.error("Firebase login error:", e.code, e.message);
    //     alert(e.message);
    //     return;
    //   }
  
    //   // 3️⃣ 로그인 성공 처리
    //   alert("로그인 성공");
    //   // todo: 설문조사 페이지로 이동
    // } catch (error) {
    //   console.error(error);
    //   alert("로그인 중 오류가 발생했습니다.");
    // }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const resetForm = () => {
    setVerificationSent(false);
    setIsVerified(false);
    setTimer(0);
    setFormData({
      name: '',
      phone: '',
      verificationCode: ''
    });
  };

  const handleTabChange = (tab: 'login' | 'signup') => {
    setActiveTab(tab);
    resetForm();
  };

  return (
    
    <div className="min-h-screen bg-gray-50">
      <div className="flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md">
          {/* Logo */}
          <div className="text-center mb-8">
            <div className="flex items-center justify-center mb-4">
              <img src="/assets/images/icon_logo.svg" alt="산재바로" className="w-12 h-12" />
            </div>
            <p className="text-gray-600">안전한 산재 신청을 위한 첫걸음</p>
          </div>

          {/* Auth Card */}
          <div className="bg-white rounded-2xl shadow-lg p-8">
            {/* Tabs */}
            <div className="flex gap-4 mb-8 border-b border-gray-200">
              <button
                onClick={() => handleTabChange('login')}
                className="pb-3 px-2 relative"
                style={{
                  color: activeTab === 'login' ? 'var(--primary)' : '#9CA3AF'
                }}
              >
                로그인
                {activeTab === 'login' && (
                  <div
                    className="absolute bottom-0 left-0 right-0 h-0.5"
                    style={{ backgroundColor: 'var(--primary)' }}
                  />
                )}
              </button>
              <button
                onClick={() => handleTabChange('signup')}
                className="pb-3 px-2 relative"
                style={{
                  color: activeTab === 'signup' ? 'var(--primary)' : '#9CA3AF'
                }}
              >
                회원가입
                {activeTab === 'signup' && (
                  <div
                    className="absolute bottom-0 left-0 right-0 h-0.5"
                    style={{ backgroundColor: 'var(--primary)' }}
                  />
                )}
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-5">
              {activeTab === 'signup' && (
                <div>
                  <label className="block text-sm mb-2" style={{ color: 'var(--neutral-dark)' }}>
                    이름
                  </label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    required
                    disabled={verificationSent}
                    className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:outline-none focus:border-2 disabled:bg-gray-100"
                    style={{ 
                      '--tw-ring-color': 'var(--primary)' 
                    } as React.CSSProperties}
                    placeholder="홍길동"
                  />
                </div>
              )}

              <div>
                <label className="block text-sm mb-2" style={{ color: 'var(--neutral-dark)' }}>
                  전화번호
                </label>
                <div className="flex gap-2">
                  <input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    required
                    disabled={verificationSent}
                    className="flex-1 px-4 py-3 rounded-lg border border-gray-300 focus:outline-none focus:border-2 disabled:bg-gray-100"
                    style={{ 
                      '--tw-ring-color': 'var(--primary)' 
                    } as React.CSSProperties}
                    placeholder="010-0000-0000"
                  />
                  <button
                    type="button"
                    onClick={handleSendVerification}
                    disabled={(verificationSent && timer > 0) || (activeTab === 'signup' && !formData.name)}
                    className="px-4 py-3 rounded-lg text-white whitespace-nowrap disabled:opacity-50 disabled:cursor-not-allowed transition-opacity hover:opacity-90"
                    style={{ backgroundColor: 'var(--primary)' }}
                  >
                    {verificationSent ? '재전송' : '인증번호 받기'}
                  </button>
                </div>
                <p className="text-xs text-gray-500 mt-2">
                  입력하신 전화번호로 인증번호를 발송합니다.
                </p>
              </div>

              {verificationSent && (
                <div>
                  <label className="block text-sm mb-2" style={{ color: 'var(--neutral-dark)' }}>
                    인증번호
                  </label>
                  <div className="flex gap-2">
                    <div className="flex-1 relative">
                      <input
                        type="text"
                        name="verificationCode"
                        value={formData.verificationCode}
                        onChange={handleChange}
                        required
                        disabled={isVerified}
                        maxLength={6}
                        className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:outline-none focus:border-2 disabled:bg-gray-100"
                        style={{ 
                          '--tw-ring-color': 'var(--primary)' 
                        } as React.CSSProperties}
                        placeholder="6자리 숫자"
                      />
                      {timer > 0 && !isVerified && (
                        <div className="absolute right-3 top-1/2 -translate-y-1/2 text-sm" style={{ color: 'var(--accent-1)' }}>
                          {formatTime(timer)}
                        </div>
                      )}
                      {isVerified && (
                        <div className="absolute right-3 top-1/2 -translate-y-1/2">
                          <CheckCircle2 className="w-5 h-5" style={{ color: 'var(--accent-2)' }} />
                        </div>
                      )}
                    </div>
                    {!isVerified && (
                      <button
                        type="button"
                        onClick={handleVerifyCode}
                        disabled={formData.verificationCode.length !== 6}
                        className="px-4 py-3 rounded-lg text-white whitespace-nowrap disabled:opacity-50 disabled:cursor-not-allowed transition-opacity hover:opacity-90"
                        style={{ backgroundColor: 'var(--accent-2)' }}
                      >
                        확인
                      </button>
                    )}
                  </div>
                  {timer === 0 && !isVerified && (
                    <p className="text-xs mt-2" style={{ color: 'var(--accent-1)' }}>
                      인증번호가 만료되었습니다. 재전송 버튼을 눌러주세요.
                    </p>
                  )}
                  {isVerified && (
                    <p className="text-xs text-green-600 mt-2">
                      ✓ 인증이 완료되었습니다.
                    </p>
                  )}
                </div>
              )}

              <button
                type="submit"
                onClick={activeTab === 'login' ? handleLogin : handleSignUp}
                disabled={!isVerified}
                className="w-full py-3 rounded-lg text-white transition-opacity hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed"
                style={{ backgroundColor: 'var(--primary)' }}
              >
                {activeTab === 'login' ? '로그인' : '회원가입'}
              </button>
            </form>

            {activeTab === 'signup' && (
              <div className="mt-6 space-y-3">
                <div className="p-4 bg-blue-50 rounded-lg border border-blue-100">
                  <p className="text-sm text-gray-700 text-center leading-relaxed">
                    입력하신 정보는 AI 노무사가 자동 분석하며, 결과는 카카오톡 채널을 통해 안내됩니다.<br />
                    회원가입 시 개인정보 활용 동의가 필요합니다. 모든 정보는 암호화되어 안전하게 관리됩니다.
                  </p>
                </div>
              </div>
            )}

            {activeTab === 'login' && (
              <div className="mt-4 text-center text-sm">
                <span className="text-gray-600">계정이 없으신가요? </span>
                <button 
                  type="button"
                  onClick={() => handleTabChange('signup')}
                  className="underline"
                  style={{ color: 'var(--primary)' }}
                >
                  회원가입
                </button>
              </div>
            )}
          </div>

        </div>
      </div>
      {/* reCAPTCHA 전용 컨테이너 */}
      <div id="recaptcha-container" />
    </div>
  );
}
