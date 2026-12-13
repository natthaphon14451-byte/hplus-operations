import { useState } from 'react';
import { Lock, Mail, Eye, EyeOff, Loader2, AlertCircle, ShieldCheck } from 'lucide-react';
import { supabase } from '../lib/supabase';

export default function LoginView() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password || isLoading) return;

    setIsLoading(true);
    setErrorMsg(null);

    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (error) {
        if (error.message.toLowerCase().includes('invalid login credentials')) {
          throw new Error('อีเมลหรือรหัสผ่านไม่ถูกต้อง กรุณาตรวจสอบอีกครั้ง');
        }
        throw error;
      }
    } catch (err) {
      const msg =
        err && typeof err === 'object' && 'message' in err
          ? String((err as { message: unknown }).message)
          : 'ไม่สามารถเข้าสู่ระบบได้ กรุณาลองใหม่อีกครั้ง';
      setErrorMsg(msg);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F6F4EF] px-4 py-10 text-[#1C1B18]">
      <div className="w-full max-w-md overflow-hidden rounded-3xl border border-[#E5DFD5] bg-white shadow-[0_12px_40px_rgba(23,26,24,0.08)]">
        {/* Top Hospitality Brand Banner */}
        <div className="bg-[#171A18] px-8 py-8 text-center text-[#F6F4EF]">
          <div className="mx-auto flex h-16 w-16 items-center justify-center overflow-hidden rounded-2xl border border-[#C6A26B]/60 bg-white p-1.5 shadow-md">
            <img
              src="/hplus-logo.png"
              alt="H+ Hotel Plus"
              className="h-full w-full object-contain"
            />
          </div>
          <h1 className="mt-4 font-serif-display text-2xl font-semibold tracking-tight text-white">
            Hotel Plus Operations
          </h1>
          <p className="mt-1 text-xs uppercase tracking-[0.14em] text-[#C6A26B]">
            Staff & Management Portal
          </p>
        </div>

        {/* Form Body */}
        <div className="px-8 py-7">
          <div className="mb-6 text-center">
            <h2 className="text-base font-semibold text-[#1C1B18]">
              เข้าสู่ระบบแดชบอร์ด
            </h2>
            <p className="mt-1 text-xs text-[#7C766C]">
              ยืนยันตัวตนผ่านระบบความปลอดภัย Supabase Auth
            </p>
          </div>

          {errorMsg && (
            <div className="mb-4 flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-3 text-xs text-rose-800">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
              <span>{errorMsg}</span>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#3D3A34]">
                อีเมล (Email)
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9C968B]" />
                <input
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@gmail.com"
                  className="w-full rounded-xl border border-[#E5DFD5] bg-[#FAF8F4] py-2.5 pl-10 pr-3.5 text-sm text-[#1C1B18] outline-none transition focus:border-[#C6A26B] focus:bg-white"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#3D3A34]">
                รหัสผ่าน (Password)
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9C968B]" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-xl border border-[#E5DFD5] bg-[#FAF8F4] py-2.5 pl-10 pr-10 text-sm text-[#1C1B18] outline-none transition focus:border-[#C6A26B] focus:bg-white"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-[#8E887D] hover:text-[#1C1B18]"
                  aria-label={showPassword ? 'ซ่อนรหัสผ่าน' : 'แสดงรหัสผ่าน'}
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-[#171A18] py-3 text-sm font-semibold text-[#F6F4EF] transition hover:bg-[#2A302C] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isLoading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin text-[#E5C996]" />
                  <span>กำลังตรวจสอบ...</span>
                </>
              ) : (
                <span>เข้าสู่ระบบ</span>
              )}
            </button>
          </form>

          <div className="mt-6 flex items-center justify-center gap-1.5 border-t border-[#EFECE6] pt-4 text-[11px] text-[#8E887D]">
            <ShieldCheck className="h-3.5 w-3.5 text-[#236B43]" />
            <span>Protected by H+ Hotel Plus & Supabase Authentication</span>
          </div>
        </div>
      </div>
    </div>
  );
}
