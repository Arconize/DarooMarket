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
    <footer className="bg-white border-t border-slate-200/90 text-slate-600 pt-12 pb-8" dir="rtl">
      <div className="max-w-7xl mx-auto px-4 space-y-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-8">
          {/* Pharmacy Info */}
          <div className="lg:col-span-4 space-y-3.5">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-teal-600 text-white flex items-center justify-center">
                <PlusSquare className="w-5 h-5" />
              </div>
              <div>
                <span className="font-black text-base text-slate-900 block">
                  {settings.storeName}
                </span>
                <span className="text-[11px] text-slate-500">{settings.tagline}</span>
              </div>
            </div>

            <p className="text-xs text-slate-500 leading-relaxed">
              عرضه مستقیم مکمل‌های تغذیه‌ای، ویتامین‌ها، محصولات مراقبت پوست و مو، تجهیزات پزشکی
              خانگی و پذیرش نسخه‌های الکترونیک زیر نظر مسئول فنی ({settings.pharmacistName}).
            </p>

            <div className="text-xs space-y-2 text-slate-600 pt-1">
              <div className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-teal-600 shrink-0 mt-0.5" />
                <span>{settings.address}</span>
              </div>
              <div className="flex items-center gap-2">
                <PhoneCall className="w-4 h-4 text-teal-600 shrink-0" />
                <a href={`tel:${settings.phone}`} className="hover:text-teal-700 font-medium">
                  مشاوره دارویی: {toPersianDigits(settings.phone)}
                </a>
              </div>
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-teal-600 shrink-0" />
                <span>{settings.workingHours}</span>
              </div>
            </div>
          </div>

          {/* Categories */}
          <div className="lg:col-span-2 space-y-3">
            <h4 className="font-bold text-xs text-slate-900">دسته‌بندی‌های محبوب</h4>
            <ul className="space-y-2 text-xs text-slate-500">
              <li>
                <button
                  type="button"
                  onClick={() => jumpToCategory('supplements')}
                  className="hover:text-teal-700 transition-colors cursor-pointer"
                >
                  مکمل و ویتامین‌ها
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => jumpToCategory('skin-hair')}
                  className="hover:text-teal-700 transition-colors cursor-pointer"
                >
                  مراقبت پوست و مو
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => jumpToCategory('sports')}
                  className="hover:text-teal-700 transition-colors cursor-pointer"
                >
                  مکمل‌های ورزشی
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => jumpToCategory('medical-devices')}
                  className="hover:text-teal-700 transition-colors cursor-pointer"
                >
                  تجهیزات پزشکی خانگی
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => jumpToCategory('otc-medicines')}
                  className="hover:text-teal-700 transition-colors cursor-pointer"
                >
                  داروهای بدون نسخه
                </button>
              </li>
            </ul>
          </div>

          {/* Customer Services */}
          <div className="lg:col-span-3 space-y-3">
            <h4 className="font-bold text-xs text-slate-900">خدمات آنلاین بیماران</h4>
            <ul className="space-y-2 text-xs text-slate-500">
              <li>
                <button
                  type="button"
                  onClick={onOpenPrescription}
                  className="hover:text-teal-700 transition-colors inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <FileText className="w-3.5 h-3.5 text-teal-600" />
                  <span>ثبت و استعلام نسخه الکترونیک</span>
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={onOpenTracking}
                  className="hover:text-teal-700 transition-colors inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <PackageSearch className="w-3.5 h-3.5 text-teal-600" />
                  <span>پیگیری وضعیت سفارش و مرسوله</span>
                </button>
              </li>
            </ul>

            <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/80 text-[11px] text-slate-500 leading-relaxed">
              <strong className="text-slate-800 block mb-0.5">تذکر دارویی:</strong>
              اطلاعات درج‌شده صرفاً جهت آگاهی مصرف‌کننده بوده و جایگزین تجویز پزشک معالج یا مشاوره
              مستقیم داروساز نمی‌باشد.
            </div>
          </div>

          {/* Licenses */}
          <div className="lg:col-span-3 space-y-3">
            <h4 className="font-bold text-xs text-slate-900">مجوزها و اصالت سلامت</h4>
            <div className="grid grid-cols-2 gap-2.5 text-center text-xs">
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/80 space-y-1">
                <ShieldCheck className="w-5 h-5 text-teal-600 mx-auto" />
                <span className="font-bold text-[11px] text-slate-800 block">سامانه تی‌تک</span>
                <span className="text-[10px] text-slate-400 block">استعلام کد IRC</span>
              </div>
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/80 space-y-1">
                <Award className="w-5 h-5 text-amber-500 mx-auto" />
                <span className="font-bold text-[11px] text-slate-800 block">مجوز وزارت بهداشت</span>
                <span className="text-[10px] text-slate-400 block">دانشگاه علوم پزشکی</span>
              </div>
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/80 space-y-1">
                <CheckCircle2 className="w-5 h-5 text-sky-600 mx-auto" />
                <span className="font-bold text-[11px] text-slate-800 block">اینماد رسمی</span>
                <span className="text-[10px] text-slate-400 block">نماد اعتماد الکترونیکی</span>
              </div>
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/80 space-y-1">
                <FileText className="w-5 h-5 text-emerald-600 mx-auto" />
                <span className="font-bold text-[11px] text-slate-800 block">پرداخت امن</span>
                <span className="text-[10px] text-slate-400 block">شبکه شاپرک</span>
              </div>
            </div>
          </div>
        </div>

        <div className="pt-6 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-400">
          <span>
            © تمامی حقوق برای {settings.storeName} ({settings.tagline}) محفوظ است.
          </span>
          <span>{settings.licenseNumber}</span>
        </div>
      </div>
    </footer>
  );
};
