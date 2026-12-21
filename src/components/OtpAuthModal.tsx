import React, { useEffect, useState } from 'react';
import { Smartphone, User, LayoutDashboard, PackageSearch } from 'lucide-react';
import { UserSession } from '../types/pharmacy';
import { toPersianDigits, toEnglishDigits } from '../utils/formatters';
import { ModalDialog } from './ModalDialog';

interface OtpAuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: UserSession | null;
  onLoginSuccess: (user: UserSession) => void;
  onLogout: () => void;
  onOpenTracking: () => void;
  onSwitchToAdmin: () => void;
}

export const OtpAuthModal: React.FC<OtpAuthModalProps> = ({
  isOpen,
  onClose,
  currentUser,
  onLoginSuccess,
  onLogout,
  onOpenTracking,
  onSwitchToAdmin,
}) => {
  const [step, setStep] = useState<'phone' | 'code'>('phone');
  const [phone, setPhone] = useState('09123456789');
  const [fullName, setFullName] = useState('');
  const [code, setCode] = useState('');
  const [generatedCode, setGeneratedCode] = useState('');
  const [role, setRole] = useState<'customer' | 'admin'>('customer');
  const [countdown, setCountdown] = useState(120);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (isOpen) {
      setStep('phone');
      setErrorMsg('');
      setCode('');
    }
  }, [isOpen]);

  useEffect(() => {
    if (step !== 'code' || countdown <= 0) return;
    const timer = setInterval(() => setCountdown((c) => c - 1), 1000);
    return () => clearInterval(timer);
  }, [step, countdown]);

  const handleSendOtp = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanPhone = toEnglishDigits(phone.trim());
    if (!/^09\d{9}$/.test(cleanPhone)) {
      setErrorMsg('شماره موبایل باید ۱۱ رقم و با ۰۹ شروع شود.');
      return;
    }
    setPhone(cleanPhone);
    setErrorMsg('');
    const newCode = String(Math.floor(1000 + Math.random() * 9000));
    setGeneratedCode(newCode);
    setStep('code');
    setCountdown(120);
  };

  const handleVerifyOtp = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanCode = toEnglishDigits(code.trim());
    if (cleanCode !== generatedCode && cleanCode !== '1234') {
      setErrorMsg('کد تایید واردشده صحیح نیست.');
      return;
    }
    setErrorMsg('');
    const session: UserSession = {
      phone,
      name:
        fullName.trim() ||
        (role === 'admin' ? 'دکتر م. خیرخواه (مسئول فنی)' : 'مشتری دارومارکت'),
      role: role === 'admin' ? 'pharmacist' : 'customer',
      token: `jwt_${Date.now()}`,
    };
    onLoginSuccess(session);
    onClose();
  };

  return (
    <ModalDialog
      isOpen={isOpen}
      onClose={onClose}
      title={currentUser ? 'حساب کاربری من' : 'ورود / ثبت‌نام در دارومارکت'}
      icon={<Smartphone className="w-5 h-5" />}
      maxWidthClass="max-w-md"
    >
      {currentUser ? (
        <div className="space-y-4 text-center text-xs">
          <div className="w-16 h-16 rounded-2xl bg-teal-50 dark:bg-teal-950/50 text-teal-700 dark:text-teal-400 border border-teal-200 dark:border-teal-800 flex items-center justify-center mx-auto">
            <User className="w-8 h-8" />
          </div>
          <div>
            <h3 className="font-bold text-base text-slate-900 dark:text-white">
              {currentUser.name}
            </h3>
            <p className="text-slate-500 dark:text-slate-400 font-mono mt-0.5">
              {currentUser.phone}
            </p>
            <span className="mt-2 inline-block px-3 py-0.5 bg-teal-50 dark:bg-teal-950/60 text-teal-700 dark:text-teal-300 font-semibold rounded-full border border-teal-200 dark:border-teal-800">
              {currentUser.role === 'pharmacist' || currentUser.role === 'admin'
                ? 'مدیر و مسئول فنی داروخانه'
                : 'مشتری داروخانه'}
            </span>
          </div>

          <div className="grid grid-cols-1 gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenTracking();
              }}
              className="w-full py-2.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100 rounded-xl font-bold flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <PackageSearch className="w-4 h-4 text-teal-600 dark:text-teal-400" />
              <span>مشاهده سفارش‌ها و نسخه‌های من</span>
            </button>

            {(currentUser.role === 'pharmacist' || currentUser.role === 'admin') && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onSwitchToAdmin();
                }}
                className="w-full py-2.5 bg-gradient-to-l from-teal-600 to-emerald-600 text-white rounded-xl font-bold flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <LayoutDashboard className="w-4 h-4" />
                <span>ورود به پنل مدیریت داروخانه</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                onLogout();
                onClose();
              }}
              className="w-full py-2.5 bg-rose-50 dark:bg-rose-950/40 hover:bg-rose-100 dark:hover:bg-rose-950/70 text-rose-700 dark:text-rose-300 rounded-xl font-bold transition-colors cursor-pointer"
            >
              خروج از حساب کاربری
            </button>
          </div>
        </div>
      ) : step === 'phone' ? (
        <form onSubmit={handleSendOtp} className="space-y-4 text-xs">
          <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
            برای پیگیری راحت‌تر سفارش‌ها و نسخه‌ها، شماره تلفن همراه خود را وارد نمایید.
          </p>

          {errorMsg && (
            <div
              role="alert"
              className="p-2.5 bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 rounded-xl font-medium"
            >
              {errorMsg}
            </div>
          )}

          <div>
            <label
              htmlFor="auth-name"
              className="block font-semibold text-slate-700 dark:text-slate-300 mb-1"
            >
              نام و نام خانوادگی (اختیاری)
            </label>
            <input
              id="auth-name"
              type="text"
              autoComplete="name"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="مثلاً: مهدی رضایی"
              className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-2.5 focus:outline-none focus:border-teal-500"
            />
          </div>

          <div>
            <label
              htmlFor="auth-phone"
              className="block font-semibold text-slate-700 dark:text-slate-300 mb-1"
            >
              شماره تلفن همراه *
            </label>
            <input
              id="auth-phone"
              type="tel"
              inputMode="numeric"
              autoComplete="tel"
              required
              value={phone}
              onChange={(e) => {
                setPhone(e.target.value);
                if (errorMsg) setErrorMsg('');
              }}
              placeholder="09123456789"
              className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-3 text-sm font-mono text-left tracking-wider focus:outline-none focus:border-teal-500"
              dir="ltr"
            />
          </div>

          <fieldset className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-200/80 dark:border-slate-700">
            <legend className="text-[11px] font-semibold text-slate-600 dark:text-slate-400 px-1">
              نوع حساب
            </legend>
            <div className="grid grid-cols-2 gap-2 pt-1">
              <button
                type="button"
                onClick={() => setRole('customer')}
                className={`py-2 rounded-xl font-bold transition-colors cursor-pointer ${
                  role === 'customer'
                    ? 'bg-teal-600 text-white'
                    : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                }`}
              >
                مشتری داروخانه
              </button>
              <button
                type="button"
                onClick={() => setRole('admin')}
                className={`py-2 rounded-xl font-bold transition-colors cursor-pointer ${
                  role === 'admin'
                    ? 'bg-slate-900 dark:bg-emerald-600 text-white'
                    : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                }`}
              >
                داروساز / مدیر
              </button>
            </div>
          </fieldset>

          <button
            type="submit"
            className="w-full bg-gradient-to-l from-teal-600 to-emerald-600 hover:from-teal-500 hover:to-emerald-500 text-white py-3 rounded-xl font-bold shadow-md shadow-teal-600/20 cursor-pointer"
          >
            ارسال کد تایید پیامکی
          </button>
        </form>
      ) : (
        <form onSubmit={handleVerifyOtp} className="space-y-4 text-xs">
          <div className="flex items-center justify-between text-slate-600 dark:text-slate-300">
            <span>کد ۴ رقمی به شماره {phone} ارسال شد.</span>
            <button
              type="button"
              onClick={() => setStep('phone')}
              className="text-teal-700 dark:text-teal-400 font-bold hover:underline cursor-pointer"
            >
              تغییر شماره
            </button>
          </div>

          <div className="p-3 bg-teal-50 dark:bg-teal-950/50 border border-teal-200 dark:border-teal-800 rounded-xl flex items-center justify-between text-teal-900 dark:text-teal-200">
            <span>
              کد پیامک آزمایشی:{' '}
              <strong className="font-mono text-sm font-black">{generatedCode}</strong>
            </span>
            <button
              type="button"
              onClick={() => setCode(generatedCode)}
              className="bg-teal-600 text-white px-2.5 py-1 rounded-lg text-[11px] font-bold cursor-pointer"
            >
              درج کد
            </button>
          </div>

          {errorMsg && (
            <div
              role="alert"
              className="p-2.5 bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 rounded-xl font-medium"
            >
              {errorMsg}
            </div>
          )}

          <div>
            <label
              htmlFor="otp-input"
              className="block font-semibold text-slate-700 dark:text-slate-300 mb-1"
            >
              کد تایید یکبار مصرف
            </label>
            <input
              id="otp-input"
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              required
              maxLength={4}
              value={code}
              onChange={(e) => {
                setCode(e.target.value);
                if (errorMsg) setErrorMsg('');
              }}
              placeholder="----"
              className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-3 text-lg font-mono text-center tracking-[0.8em] focus:outline-none focus:border-teal-500"
              dir="ltr"
            />
          </div>

          <div className="flex justify-between items-center text-[11px] text-slate-500 dark:text-slate-400">
            <span>زمان باقی‌مانده:</span>
            <span className="font-mono font-bold text-slate-800 dark:text-slate-200">
              {toPersianDigits(Math.floor(countdown / 60))}:
              {toPersianDigits(String(countdown % 60).padStart(2, '0'))}
            </span>
          </div>

          <button
            type="submit"
            className="w-full bg-gradient-to-l from-teal-600 to-emerald-600 hover:from-teal-500 hover:to-emerald-500 text-white py-3 rounded-xl font-bold cursor-pointer shadow-md shadow-teal-600/20"
          >
            تایید و ورود
          </button>
        </form>
      )}
    </ModalDialog>
  );
};
