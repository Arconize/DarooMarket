import { OrderStatus, PrescriptionStatus, ProductCategory } from '../types/pharmacy';

export function toPersianDigits(n: number | string): string {
  const persianDigits = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];
  return String(n).replace(/[0-9]/g, (w) => persianDigits[+w]);
}

export function toEnglishDigits(input: string): string {
  return input
    .replace(/[۰-۹]/g, (d) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)))
    .replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)));
}

export function formatPrice(price: number): string {
  const safe = Number.isFinite(price) ? Math.max(0, Math.round(price)) : 0;
  return `${safe.toLocaleString('fa-IR')} تومان`;
}

export function formatNumber(n: number): string {
  return (Number.isFinite(n) ? n : 0).toLocaleString('fa-IR');
}

export function calculateDiscountPercent(price: number, discountPrice?: number): number {
  if (!discountPrice || discountPrice >= price || price <= 0) return 0;
  return Math.round(((price - discountPrice) / price) * 100);
}

export function formatNowPersian(): string {
  try {
    const now = new Date();
    const date = now.toLocaleDateString('fa-IR');
    const time = now.toLocaleTimeString('fa-IR', { hour: '2-digit', minute: '2-digit' });
    return `${date} - ${time}`;
  } catch {
    return '۱۴۰۵/۰۹/۳۰';
  }
}

export const CATEGORY_LABELS: Record<ProductCategory, string> = {
  supplements: 'مکمل غذایی و ویتامین',
  sports: 'مکمل ورزشی و بدنسازی',
  'skin-hair': 'مراقبت پوست و مو',
  'baby-mom': 'مادر و کودک',
  'medical-devices': 'تجهیزات پزشکی',
  'hygiene-intimate': 'بهداشت و مراقبت شخصی',
  'otc-medicines': 'داروهای بدون نسخه (OTC)',
};

export const ORDER_STATUS_META: Record<
  OrderStatus,
  { label: string; badgeClass: string; dotClass: string; stepIndex: number }
> = {
  pending_payment: {
    label: 'در انتظار پرداخت',
    badgeClass:
      'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700',
    dotClass: 'bg-slate-400',
    stepIndex: 0,
  },
  paid: {
    label: 'ثبت و پرداخت شده',
    badgeClass:
      'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800',
    dotClass: 'bg-emerald-500',
    stepIndex: 1,
  },
  preparing: {
    label: 'در حال آماده‌سازی',
    badgeClass:
      'bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800',
    dotClass: 'bg-amber-500',
    stepIndex: 2,
  },
  shipped: {
    label: 'تحویل به پیک / پست',
    badgeClass:
      'bg-sky-50 dark:bg-sky-950/60 text-sky-700 dark:text-sky-300 border-sky-200 dark:border-sky-800',
    dotClass: 'bg-sky-500',
    stepIndex: 3,
  },
  delivered: {
    label: 'تحویل شده',
    badgeClass:
      'bg-teal-50 dark:bg-teal-950/60 text-teal-800 dark:text-teal-300 border-teal-200 dark:border-teal-800',
    dotClass: 'bg-teal-500',
    stepIndex: 4,
  },
  canceled: {
    label: 'لغو شده',
    badgeClass:
      'bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-800',
    dotClass: 'bg-rose-500',
    stepIndex: -1,
  },
};

export const PRESCRIPTION_STATUS_META: Record<
  PrescriptionStatus,
  { label: string; badgeClass: string }
> = {
  pending_review: {
    label: 'در انتظار بررسی داروساز',
    badgeClass:
      'bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800',
  },
  pricing: {
    label: 'در حال استعلام بیمه و قیمت‌گذاری',
    badgeClass:
      'bg-sky-50 dark:bg-sky-950/60 text-sky-700 dark:text-sky-300 border-sky-200 dark:border-sky-800',
  },
  approved: {
    label: 'تایید و آماده ارسال',
    badgeClass:
      'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800',
  },
  rejected: {
    label: 'نیاز به اصلاح / رد شده',
    badgeClass:
      'bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-800',
  },
};

export const INSURANCE_LABELS: Record<'tamin' | 'salamat' | 'armed_forces' | 'free', string> = {
  tamin: 'بیمه تامین اجتماعی',
  salamat: 'بیمه سلامت ایرانیان',
  armed_forces: 'بیمه نیروهای مسلح',
  free: 'آزاد (بدون بیمه پایه)',
};
