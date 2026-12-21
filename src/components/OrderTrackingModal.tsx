import React, { useMemo, useState } from 'react';
import {
  PackageSearch,
  ShoppingBag,
  FileText,
  Search,
  Truck,
  CheckCircle2,
  Copy,
} from 'lucide-react';
import { Order, PrescriptionRequest } from '../types/pharmacy';
import {
  formatPrice,
  toPersianDigits,
  toEnglishDigits,
  ORDER_STATUS_META,
  PRESCRIPTION_STATUS_META,
  INSURANCE_LABELS,
} from '../utils/formatters';
import { SHIPPING_METHODS } from '../data/mockData';
import { ModalDialog } from './ModalDialog';

interface OrderTrackingModalProps {
  isOpen: boolean;
  onClose: () => void;
  orders: Order[];
  prescriptions: PrescriptionRequest[];
}

export const OrderTrackingModal: React.FC<OrderTrackingModalProps> = ({
  isOpen,
  onClose,
  orders,
  prescriptions,
}) => {
  const [tab, setTab] = useState<'orders' | 'prescriptions'>('orders');
  const [query, setQuery] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const normalizedQuery = toEnglishDigits(query.trim()).toLowerCase();

  const matchingOrders = useMemo(() => {
    if (!normalizedQuery) return orders;
    return orders.filter(
      (o) =>
        o.orderNumber.toLowerCase().includes(normalizedQuery) ||
        toEnglishDigits(o.address.phone).includes(normalizedQuery) ||
        (o.shippingTrackingCode && o.shippingTrackingCode.toLowerCase().includes(normalizedQuery))
    );
  }, [orders, normalizedQuery]);

  const matchingPrescriptions = useMemo(() => {
    if (!normalizedQuery) return prescriptions;
    return prescriptions.filter(
      (p) =>
        p.trackingCode.toLowerCase().includes(normalizedQuery) ||
        toEnglishDigits(p.patientPhone).includes(normalizedQuery) ||
        toEnglishDigits(p.nationalCode).includes(normalizedQuery)
    );
  }, [prescriptions, normalizedQuery]);

  const steps = ['ثبت و پرداخت', 'آماده‌سازی داروخانه', 'تحویل به پیک/پست', 'تحویل به مشتری'];

  return (
    <ModalDialog
      isOpen={isOpen}
      onClose={onClose}
      title="پیگیری آنلاین سفارش‌ها و نسخه‌های پزشکی"
      subtitle="مشاهده وضعیت لحظه‌ای بسته‌بندی، کد رهگیری مرسوله و پاسخ دکتر داروساز"
      icon={<PackageSearch className="w-5 h-5" />}
      maxWidthClass="max-w-3xl"
    >
      <div className="space-y-4 text-xs">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex gap-1.5 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl">
            <button
              type="button"
              onClick={() => setTab('orders')}
              className={`px-3.5 py-1.5 rounded-lg font-bold flex items-center gap-1.5 transition-colors cursor-pointer ${
                tab === 'orders'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-2xs'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              <ShoppingBag className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400" />
              <span>سفارش‌های خرید ({toPersianDigits(matchingOrders.length)})</span>
            </button>
            <button
              type="button"
              onClick={() => setTab('prescriptions')}
              className={`px-3.5 py-1.5 rounded-lg font-bold flex items-center gap-1.5 transition-colors cursor-pointer ${
                tab === 'prescriptions'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-2xs'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              <FileText className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400" />
              <span>نسخه‌های ارسالی ({toPersianDigits(matchingPrescriptions.length)})</span>
            </button>
          </div>

          <search className="relative flex-1 min-w-[220px]">
            <input
              type="search"
              aria-label="جستجو با کد سفارش، کد نسخه یا شماره موبایل"
              placeholder="فیلتر با شماره موبایل یا کد رهگیری (DKH / RX)..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl py-2 pr-8 pl-3 focus:outline-none focus:border-teal-500"
            />
            <Search className="w-3.5 h-3.5 text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2" />
          </search>
        </div>

        {/* ORDERS LIST */}
        {tab === 'orders' && (
          <div className="space-y-3">
            {matchingOrders.length === 0 ? (
              <div className="py-10 text-center text-slate-400">
                سفارشی با این شماره موبایل یا کد سفارش یافت نشد.
              </div>
            ) : (
              matchingOrders.map((ord) => {
                const meta = ORDER_STATUS_META[ord.status];
                const carrier =
                  SHIPPING_METHODS.find((m) => m.id === ord.shippingMethod)?.name ||
                  ord.shippingMethod;
                return (
                  <div
                    key={ord.id}
                    className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 space-y-3.5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-slate-200/70 dark:border-slate-700/70">
                      <div className="flex items-center gap-2.5">
                        <span className="font-mono font-black text-sm text-slate-900 dark:text-white">
                          {ord.orderNumber}
                        </span>
                        <span className="text-slate-300 dark:text-slate-700">|</span>
                        <span className="text-slate-500 dark:text-slate-400">{ord.date}</span>
                      </div>
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${meta.badgeClass}`}
                      >
                        {meta.label}
                      </span>
                    </div>

                    {ord.status !== 'canceled' && (
                      <div className="grid grid-cols-4 gap-1.5">
                        {steps.map((label, idx) => {
                          const active = meta.stepIndex >= idx + 1;
                          return (
                            <div key={label} className="space-y-1 text-center">
                              <div
                                className={`h-1.5 rounded-full ${
                                  active
                                    ? 'bg-gradient-to-l from-teal-500 to-emerald-500'
                                    : 'bg-slate-200 dark:bg-slate-700'
                                }`}
                              />
                              <span
                                className={`block text-[10px] ${
                                  active
                                    ? 'text-teal-700 dark:text-teal-300 font-bold'
                                    : 'text-slate-400 dark:text-slate-500'
                                }`}
                              >
                                {label}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    )}

                    <div className="space-y-1.5">
                      {ord.items.map((item, i) => (
                        <div
                          key={i}
                          className="flex items-center justify-between text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-900/70 px-3 py-2 rounded-xl border border-slate-100 dark:border-slate-800"
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            <img
                              src={item.image}
                              alt={item.productName}
                              className="w-8 h-8 rounded-lg object-cover border border-slate-200 dark:border-slate-700 shrink-0 bg-white"
                            />
                            <span className="font-medium truncate">{item.productName}</span>
                          </div>
                          <span className="shrink-0 text-slate-500 dark:text-slate-400">
                            {toPersianDigits(item.quantity)} × {formatPrice(item.priceAtPurchase)}
                          </span>
                        </div>
                      ))}
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-200/70 dark:border-slate-700/70 text-[11px]">
                      <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
                        <Truck className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400" />
                        <span>{carrier}</span>
                        {ord.shippingTrackingCode && (
                          <>
                            <span className="text-slate-300 dark:text-slate-700">·</span>
                            <span className="font-mono font-bold text-slate-800 dark:text-slate-100">
                              {ord.shippingTrackingCode}
                            </span>
                            <button
                              type="button"
                              onClick={() => {
                                navigator.clipboard.writeText(ord.shippingTrackingCode!);
                                setCopiedId(ord.id);
                                setTimeout(() => setCopiedId(null), 1800);
                              }}
                              className="text-slate-400 hover:text-teal-600 dark:hover:text-teal-400 cursor-pointer"
                              title="کپی کد رهگیری"
                            >
                              <Copy className="w-3.5 h-3.5" />
                            </button>
                            {copiedId === ord.id && (
                              <span className="text-teal-600 dark:text-teal-400 font-bold">
                                کپی شد
                              </span>
                            )}
                          </>
                        )}
                      </div>

                      <div className="font-black text-slate-900 dark:text-white">
                        جمع فاکتور:{' '}
                        <span className="text-teal-700 dark:text-teal-400">
                          {formatPrice(ord.finalAmount)}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}

        {/* PRESCRIPTIONS LIST */}
        {tab === 'prescriptions' && (
          <div className="space-y-3">
            {matchingPrescriptions.length === 0 ? (
              <div className="py-10 text-center text-slate-400">
                نسخه‌ای با این مشخصات یافت نشد.
              </div>
            ) : (
              matchingPrescriptions.map((rx) => {
                const meta = PRESCRIPTION_STATUS_META[rx.status];
                return (
                  <div
                    key={rx.id}
                    className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 space-y-3"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <span className="font-mono font-black text-sm text-slate-900 dark:text-white">
                          {rx.trackingCode}
                        </span>
                        <span className="text-slate-400 mx-2">·</span>
                        <span className="font-bold text-slate-800 dark:text-slate-100">
                          {rx.patientName}
                        </span>
                        <span className="text-slate-400 mx-2">·</span>
                        <span className="text-slate-500 dark:text-slate-400">
                          {INSURANCE_LABELS[rx.insuranceType]}
                        </span>
                      </div>
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${meta.badgeClass}`}
                      >
                        {meta.label}
                      </span>
                    </div>

                    {rx.estimatedPrice !== undefined && rx.estimatedPrice > 0 && (
                      <div className="p-3 bg-emerald-50/70 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 rounded-xl flex items-center justify-between text-emerald-900 dark:text-emerald-200">
                        <span className="flex items-center gap-1.5 font-semibold">
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                          <span>سهم قابل پرداخت بیمار پس از کسر بیمه:</span>
                        </span>
                        <strong className="text-sm font-black">
                          {formatPrice(rx.estimatedPrice)}
                        </strong>
                      </div>
                    )}

                    {rx.pharmacistNotes ? (
                      <div className="p-3 bg-teal-50/70 dark:bg-teal-950/40 border border-teal-200 dark:border-teal-800 rounded-xl text-teal-950 dark:text-teal-200 leading-relaxed">
                        <strong>پاسخ دکتر داروساز:</strong> {rx.pharmacistNotes}
                      </div>
                    ) : (
                      <div className="text-slate-400 dark:text-slate-500 text-[11px]">
                        نسخه شما در صف بررسی مسئول فنی داروخانه قرار دارد.
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        )}
      </div>
    </ModalDialog>
  );
};
