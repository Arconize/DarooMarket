import React, { useEffect, useRef, useState } from 'react';
import { Upload, FileText, CheckCircle2, AlertCircle, ImagePlus, X } from 'lucide-react';
import { PrescriptionRequest } from '../types/pharmacy';
import { toEnglishDigits } from '../utils/formatters';
import { compressImageFile } from '../utils/imageUpload';
import { ModalDialog } from './ModalDialog';

interface PrescriptionUploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmitPrescription: (pres: PrescriptionRequest) => void;
  onOpenTracking: () => void;
}

const SAMPLE_RX_IMAGE =
  'https://images.unsplash.com/photo-1576091160550-2173dba999ef?w=600&auto=format&fit=crop&q=80';

export const PrescriptionUploadModal: React.FC<PrescriptionUploadModalProps> = ({
  isOpen,
  onClose,
  onSubmitPrescription,
  onOpenTracking,
}) => {
  const [patientName, setPatientName] = useState('');
  const [patientPhone, setPatientPhone] = useState('');
  const [nationalCode, setNationalCode] = useState('');
  const [electronicRxCode, setElectronicRxCode] = useState('');
  const [insuranceType, setInsuranceType] = useState<
    'tamin' | 'salamat' | 'armed_forces' | 'free'
  >('tamin');
  const [notes, setNotes] = useState('');
  const [imagePreview, setImagePreview] = useState<string>('');
  const [isUploading, setIsUploading] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [trackingNumber, setTrackingNumber] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setIsSubmitted(false);
    }
  }, [isOpen]);

  const handleImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsUploading(true);
    try {
      const compressed = await compressImageFile(file, 900, 0.84);
      setImagePreview(compressed);
    } catch {
      alert('خطا در بارگذاری تصویر نسخه.');
    } finally {
      setIsUploading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!patientName.trim() || !patientPhone.trim()) return;

    const trackId = `RX-${Math.floor(100000 + Math.random() * 900000)}`;
    const newPrescription: PrescriptionRequest = {
      id: `pres-${Date.now()}`,
      trackingCode: trackId,
      patientName: patientName.trim(),
      patientPhone: toEnglishDigits(patientPhone.trim()),
      nationalCode: toEnglishDigits(nationalCode.trim()),
      electronicRxCode: toEnglishDigits(electronicRxCode.trim()) || undefined,
      insuranceType,
      prescriptionImage: imagePreview || SAMPLE_RX_IMAGE,
      notes: notes.trim(),
      status: 'pending_review',
      createdAt: new Date().toLocaleDateString('fa-IR'),
    };

    onSubmitPrescription(newPrescription);
    setTrackingNumber(trackId);
    setIsSubmitted(true);
    setPatientName('');
    setPatientPhone('');
    setNationalCode('');
    setElectronicRxCode('');
    setNotes('');
    setImagePreview('');
  };

  return (
    <ModalDialog
      isOpen={isOpen}
      onClose={onClose}
      title="ثبت آنلاین نسخه پزشک (الکترونیک و کاغذی)"
      subtitle="استعلام بیمه تامین اجتماعی، سلامت و نیروهای مسلح توسط دکتر داروساز"
      icon={<FileText className="w-5 h-5" />}
      maxWidthClass="max-w-xl"
    >
      {isSubmitted ? (
        <div className="text-center py-4 space-y-4 text-xs">
          <div className="w-14 h-14 rounded-2xl bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800 flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-8 h-8" />
          </div>
          <h3 className="text-base font-black text-slate-900 dark:text-white">
            نسخه شما برای دکتر داروساز ارسال شد
          </h3>
          <p className="text-slate-600 dark:text-slate-300 max-w-md mx-auto leading-relaxed">
            کد پیگیری نسخه شما:{' '}
            <strong className="font-mono text-teal-700 dark:text-teal-400 text-sm">
              {trackingNumber}
            </strong>
            <br />
            نتیجه استعلام موجودی و سهم بیمه را می‌توانید در بخش «پیگیری سفارش و نسخه» مشاهده فرمایید.
          </p>
          <div className="flex justify-center gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenTracking();
              }}
              className="px-5 py-2.5 bg-teal-600 hover:bg-teal-500 text-white rounded-xl font-bold cursor-pointer"
            >
              مشاهده وضعیت نسخه
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-xl font-semibold cursor-pointer"
            >
              بستن
            </button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div className="p-3 bg-teal-50/70 dark:bg-teal-950/40 rounded-xl border border-teal-200/80 dark:border-teal-800/60 flex items-start gap-2 text-teal-900 dark:text-teal-200 leading-relaxed">
            <AlertCircle className="w-4 h-4 text-teal-700 dark:text-teal-400 shrink-0 mt-0.5" />
            <span>
              برای نسخه‌های الکترونیک، درج کد ملی و کد رهگیری ۵ رقمی کافی است؛ برای نسخه‌های کاغذی
              تصویر خوانای نسخه را بارگذاری نمایید.
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="rx-pname"
                className="block font-semibold text-slate-700 dark:text-slate-300 mb-1"
              >
                نام و نام خانوادگی بیمار *
              </label>
              <input
                id="rx-pname"
                type="text"
                required
                autoComplete="name"
                value={patientName}
                onChange={(e) => setPatientName(e.target.value)}
                placeholder="مثلاً: علی رضایی"
                className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-2.5 focus:outline-none focus:border-teal-500"
              />
            </div>

            <div>
              <label
                htmlFor="rx-pphone"
                className="block font-semibold text-slate-700 dark:text-slate-300 mb-1"
              >
                شماره همراه بیمار *
              </label>
              <input
                id="rx-pphone"
                type="tel"
                inputMode="numeric"
                autoComplete="tel"
                required
                value={patientPhone}
                onChange={(e) => setPatientPhone(e.target.value)}
                placeholder="09123456789"
                className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-2.5 font-mono focus:outline-none focus:border-teal-500"
                dir="ltr"
              />
            </div>

            <div>
              <label
                htmlFor="rx-nid"
                className="block font-semibold text-slate-700 dark:text-slate-300 mb-1"
              >
                کد ملی بیمار (جهت نسخه الکترونیک)
              </label>
              <input
                id="rx-nid"
                type="text"
                inputMode="numeric"
                maxLength={10}
                value={nationalCode}
                onChange={(e) => setNationalCode(e.target.value)}
                placeholder="۱۰ رقم کد ملی"
                className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-2.5 font-mono focus:outline-none focus:border-teal-500"
                dir="ltr"
              />
            </div>

            <div>
              <label
                htmlFor="rx-ins"
                className="block font-semibold text-slate-700 dark:text-slate-300 mb-1"
              >
                سازمان بیمه‌گر پایه
              </label>
              <select
                id="rx-ins"
                value={insuranceType}
                onChange={(e) => setInsuranceType(e.target.value as any)}
                className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-2.5 focus:outline-none focus:border-teal-500"
              >
                <option value="tamin">بیمه تامین اجتماعی</option>
                <option value="salamat">بیمه سلامت ایرانیان</option>
                <option value="armed_forces">بیمه نیروهای مسلح</option>
                <option value="free">آزاد (بدون بیمه پایه)</option>
              </select>
            </div>
          </div>

          {/* Photo Upload */}
          <div>
            <span className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
              بارگذاری تصویر نسخه کاغذی (اختیاری در صورت ثبت کد ملی)
            </span>
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              onChange={handleImageChange}
              className="hidden"
            />
            {imagePreview ? (
              <div className="relative rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 p-3 text-center">
                <img
                  src={imagePreview}
                  alt="پیش‌نمایش نسخه"
                  className="h-36 object-contain mx-auto rounded-xl"
                />
                <div className="flex justify-center gap-2 mt-2">
                  <button
                    type="button"
                    onClick={() => fileRef.current?.click()}
                    className="text-teal-700 dark:text-teal-400 font-bold hover:underline cursor-pointer"
                  >
                    تغییر تصویر
                  </button>
                  <span className="text-slate-300 dark:text-slate-600">|</span>
                  <button
                    type="button"
                    onClick={() => setImagePreview('')}
                    className="text-rose-600 dark:text-rose-400 font-semibold hover:underline cursor-pointer inline-flex items-center gap-0.5"
                  >
                    <X className="w-3.5 h-3.5" />
                    <span>حذف</span>
                  </button>
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="w-full border-2 border-dashed border-slate-300 dark:border-slate-700 hover:border-teal-500 rounded-2xl p-5 text-center bg-slate-50 dark:bg-slate-800/60 transition-colors cursor-pointer"
              >
                {isUploading ? (
                  <span className="text-teal-700 dark:text-teal-400 font-bold">
                    در حال پردازش تصویر...
                  </span>
                ) : (
                  <>
                    <ImagePlus className="w-7 h-7 text-teal-600 dark:text-teal-400 mx-auto mb-1.5" />
                    <span className="font-bold text-slate-700 dark:text-slate-200 block">
                      انتخاب تصویر نسخه از گوشی یا کامپیوتر
                    </span>
                    <span className="text-[11px] text-slate-400">فرمت‌های JPG، PNG یا WebP</span>
                  </>
                )}
              </button>
            )}
          </div>

          <div>
            <label
              htmlFor="rx-note-user"
              className="block font-semibold text-slate-700 dark:text-slate-300 mb-1"
            >
              کد رهگیری نسخه یا توضیحات برای داروساز
            </label>
            <textarea
              id="rx-note-user"
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="کد رهگیری ۵ رقمی پزشک، برند ترجیحی یا سابقه حساسیت دارویی..."
              className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-2.5 focus:outline-none focus:border-teal-500"
            />
          </div>

          <button
            type="submit"
            className="w-full bg-gradient-to-l from-teal-600 to-emerald-600 hover:from-teal-500 hover:to-emerald-500 text-white py-3.5 rounded-xl font-bold shadow-md shadow-teal-600/25 transition-all cursor-pointer flex items-center justify-center gap-2"
          >
            <Upload className="w-4 h-4" />
            <span>ثبت و ارسال نسخه برای داروساز</span>
          </button>
        </form>
      )}
    </ModalDialog>
  );
};
