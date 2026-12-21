import React from 'react';
import {
  PlusSquare,
  ShieldCheck,
  PhoneCall,
  MapPin,
  Clock,
  Award,
  FileText,
  CheckCircle2,
  PackageSearch,
} from 'lucide-react';
import { ProductCategory, StoreSettings } from '../types/pharmacy';
import { toPersianDigits } from '../utils/formatters';

interface FooterProps {
  settings: StoreSettings;
  onOpenPrescription: () => void;
  onOpenTracking: () => void;
  onSelectCategory: (cat: ProductCategory | 'all') => void;
}

export const Footer: React.FC<FooterProps> = ({
  settings,
  onOpenPrescription,
  onOpenTracking,
  onSelectCategory,
}) => {
  const jumpToCategory = (cat: ProductCategory | 'all') => {
    onSelectCategory(cat);
    document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <footer
      className="bg-slate-900 dark:bg-slate-950 border-t border-slate-800 text-slate-300 pt-14 pb-8 relative overflow-hidden"
      dir="rtl"
    >
      {/* Subtle Top Glow */}
      <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-l from-transparent via-teal-500/60 to-transparent" />

      <div className="max-w-7xl mx-auto px-4 space-y-10 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-8">
          {/* Pharmacy Info */}
          <div className="lg:col-span-4 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-teal-500 to-emerald-600 text-white flex items-center justify-center shadow-lg shadow-teal-600/20">
                <PlusSquare className="w-5 h-5" />
              </div>
              <div>
                <span className="font-black text-lg text-white block">{settings.storeName}</span>
                <span className="text-[11px] text-teal-400 font-medium">{settings.tagline}</span>
              </div>
            </div>

            <p className="text-xs text-slate-400 leading-relaxed">
              عرضه مستقیم مکمل‌های تغذیه‌ای، ویتامین‌ها، محصولات تخصصی مراقبت پوست و مو، تجهیزات
              پزشکی خانگی و پذیرش نسخه‌های الکترونیک زیر نظر مستقیم مسئول فنی (
              {settings.pharmacistName}).
            </p>

            <div className="text-xs space-y-2.5 text-slate-300 pt-1">
              <div className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-teal-400 shrink-0 mt-0.5" />
                <span>{settings.address}</span>
              </div>
              <div className="flex items-center gap-2">
                <PhoneCall className="w-4 h-4 text-teal-400 shrink-0" />
                <a href={`tel:${settings.phone}`} className="hover:text-teal-300 font-semibold">
                  خط ویژه مشاوره دارویی: {toPersianDigits(settings.phone)}
                </a>
              </div>
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-teal-400 shrink-0" />
                <span>{settings.workingHours}</span>
              </div>
            </div>
          </div>

          {/* Categories */}
          <div className="lg:col-span-2 space-y-3">
            <h4 className="font-bold text-xs text-white">دسته‌بندی‌های تخصصی</h4>
            <ul className="space-y-2.5 text-xs text-slate-400">
              <li>
                <button
                  type="button"
                  onClick={() => jumpToCategory('supplements')}
                  className="hover:text-teal-300 transition-colors cursor-pointer"
                >
                  مکمل و ویتامین‌ها
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => jumpToCategory('skin-hair')}
                  className="hover:text-teal-300 transition-colors cursor-pointer"
                >
                  مراقبت پوست و مو
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => jumpToCategory('sports')}
                  className="hover:text-teal-300 transition-colors cursor-pointer"
                >
                  مکمل‌های ورزشی
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => jumpToCategory('medical-devices')}
                  className="hover:text-teal-300 transition-colors cursor-pointer"
                >
                  تجهیزات پزشکی خانگی
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => jumpToCategory('otc-medicines')}
                  className="hover:text-teal-300 transition-colors cursor-pointer"
                >
                  داروهای بدون نسخه
                </button>
              </li>
            </ul>
          </div>

          {/* Customer Services */}
          <div className="lg:col-span-3 space-y-3.5">
            <h4 className="font-bold text-xs text-white">خدمات آنلاین بیماران</h4>
            <ul className="space-y-2.5 text-xs text-slate-400">
              <li>
                <button
                  type="button"
                  onClick={onOpenPrescription}
                  className="hover:text-teal-300 transition-colors inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <FileText className="w-3.5 h-3.5 text-teal-400" />
                  <span>ثبت و استعلام نسخه الکترونیک</span>
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={onOpenTracking}
                  className="hover:text-teal-300 transition-colors inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <PackageSearch className="w-3.5 h-3.5 text-teal-400" />
                  <span>پیگیری وضعیت سفارش و مرسوله</span>
                </button>
              </li>
            </ul>

            <div className="p-3.5 bg-slate-800/70 rounded-2xl border border-slate-700/70 text-[11px] text-slate-400 leading-relaxed">
              <strong className="text-teal-300 block mb-1">تذکر علمی و دارویی:</strong>
              اطلاعات درج‌شده صرفاً جهت آگاهی مصرف‌کننده بوده و جایگزین تجویز پزشک معالج یا مشاوره
              مستقیم دکتر داروساز نمی‌باشد.
            </div>
          </div>

          {/* Licenses */}
          <div className="lg:col-span-3 space-y-3">
            <h4 className="font-bold text-xs text-white">مجوزها و اصالت سلامت</h4>
            <div className="grid grid-cols-2 gap-2.5 text-center text-xs">
              <div className="p-3.5 bg-slate-800/70 hover:bg-slate-800 rounded-2xl border border-slate-700/70 space-y-1 transition-colors">
                <ShieldCheck className="w-5 h-5 text-teal-400 mx-auto" />
                <span className="font-bold text-[11px] text-white block">سامانه تی‌تک</span>
                <span className="text-[10px] text-slate-400 block">استعلام کد IRC</span>
              </div>
              <div className="p-3.5 bg-slate-800/70 hover:bg-slate-800 rounded-2xl border border-slate-700/70 space-y-1 transition-colors">
                <Award className="w-5 h-5 text-amber-400 mx-auto" />
                <span className="font-bold text-[11px] text-white block">مجوز وزارت بهداشت</span>
                <span className="text-[10px] text-slate-400 block">دانشگاه علوم پزشکی</span>
              </div>
              <div className="p-3.5 bg-slate-800/70 hover:bg-slate-800 rounded-2xl border border-slate-700/70 space-y-1 transition-colors">
                <CheckCircle2 className="w-5 h-5 text-sky-400 mx-auto" />
                <span className="font-bold text-[11px] text-white block">اینماد رسمی</span>
                <span className="text-[10px] text-slate-400 block">نماد اعتماد ۵ ستاره</span>
              </div>
              <div className="p-3.5 bg-slate-800/70 hover:bg-slate-800 rounded-2xl border border-slate-700/70 space-y-1 transition-colors">
                <FileText className="w-5 h-5 text-emerald-400 mx-auto" />
                <span className="font-bold text-[11px] text-white block">پرداخت امن</span>
                <span className="text-[10px] text-slate-400 block">شبکه شاپرک</span>
              </div>
            </div>
          </div>
        </div>

        <div className="pt-6 border-t border-slate-800/90 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500">
          <span>
            © تمامی حقوق برای {settings.storeName} ({settings.tagline}) محفوظ است.
          </span>
          <span>{settings.licenseNumber}</span>
        </div>
      </div>
    </footer>
  );
};
