import React, { useEffect, useState } from 'react';
import {
  MapPin,
  Truck,
  CreditCard,
  CheckCircle2,
  ChevronLeft,
  Printer,
  Copy,
  Tag,
  PackageSearch,
} from 'lucide-react';
import {
  CartItem,
  ShippingMethodId,
  Address,
  Order,
  Coupon,
  UserSession,
} from '../types/pharmacy';
import { SHIPPING_METHODS } from '../data/mockData';
import {
  formatPrice,
  toEnglishDigits,
  formatNowPersian,
} from '../utils/formatters';
import { ModalDialog } from './ModalDialog';

interface CheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  cart: CartItem[];
  coupons: Coupon[];
  freeShippingThreshold: number;
  user: UserSession | null;
  onOrderCreated: (order: Order) => void;
  onClearCart: () => void;
  onOpenTracking: () => void;
}

export const CheckoutModal: React.FC<CheckoutModalProps> = ({
  isOpen,
  onClose,
  cart,
  coupons,
  freeShippingThreshold,
  user,
  onOrderCreated,
  onClearCart,
  onOpenTracking,
}) => {
  const [step, setStep] = useState<'details' | 'payment_gateway' | 'receipt'>('details');

  const [address, setAddress] = useState<Address>({
    recipientName: '',
    phone: '',
    province: 'تهران',
    city: 'تهران',
    postalAddress: '',
    postalCode: '',
  });
  const [customerNotes, setCustomerNotes] = useState('');
  const [selectedShipping, setSelectedShipping] = useState<ShippingMethodId>('alopeyk');

  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<Coupon | null>(null);
  const [couponFeedback, setCouponFeedback] = useState<{ text: string; isError: boolean } | null>(
    null
  );

  const [gateway, setGateway] = useState<'zarinpal' | 'saman' | 'mellat'>('zarinpal');
  const [cardNumber, setCardNumber] = useState('6037 9975 1234 5678');
  const [cvv2, setCvv2] = useState('456');
  const [otpCode, setOtpCode] = useState('849201');
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);

  const [completedOrder, setCompletedOrder] = useState<Order | null>(null);
  const [copiedTracking, setCopiedTracking] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setStep('details');
      setAppliedCoupon(null);
      setCouponInput('');
      setCouponFeedback(null);
      setCompletedOrder(null);
      if (user) {
        setAddress((prev) => ({
          ...prev,
          recipientName: prev.recipientName || user.name || '',
          phone: prev.phone || user.phone || '',
        }));
      }
    }
  }, [isOpen, user]);

  const totalProductsPrice = cart.reduce(
    (sum, item) => sum + (item.product.discountPrice || item.product.price) * item.quantity,
    0
  );

  const currentShippingMethod =
    SHIPPING_METHODS.find((s) => s.id === selectedShipping) || SHIPPING_METHODS[0];
  const shippingCost =
    freeShippingThreshold > 0 && totalProductsPrice >= freeShippingThreshold
      ? 0
      : currentShippingMethod.baseCost;

  const computeCouponDiscount = (cpn: Coupon | null): number => {
    if (!cpn) return 0;
    if (totalProductsPrice < cpn.minOrderAmount) return 0;
    if (cpn.type === 'percent') {
      const raw = Math.round((totalProductsPrice * cpn.value) / 100);
      return cpn.maxDiscount ? Math.min(raw, cpn.maxDiscount) : raw;
    }
    return Math.min(cpn.value, totalProductsPrice);
  };

  const appliedDiscount = computeCouponDiscount(appliedCoupon);
  const finalAmount = Math.max(0, totalProductsPrice + shippingCost - appliedDiscount);

  const applyCodeString = (rawCode: string) => {
    const code = toEnglishDigits(rawCode).trim().toUpperCase();
    if (!code) return;
    const found = coupons.find((c) => c.code.toUpperCase() === code && c.isActive);
    if (!found) {
      setAppliedCoupon(null);
      setCouponFeedback({ text: 'کد تخفیف واردشده معتبر یا فعال نیست.', isError: true });
      return;
    }
    if (totalProductsPrice < found.minOrderAmount) {
      setAppliedCoupon(null);
      setCouponFeedback({
        text: `حداقل مبلغ سفارش برای کد ${found.code}، ${formatPrice(found.minOrderAmount)} است.`,
        isError: true,
      });
      return;
    }
    setAppliedCoupon(found);
    setCouponInput(found.code);
    const disc = computeCouponDiscount(found);
    setCouponFeedback({
      text: `کد ${found.code} اعمال شد (${formatPrice(disc)} کسر گردید).`,
      isError: false,
    });
  };

  const handleStartPayment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!address.recipientName.trim() || !address.phone.trim() || !address.postalAddress.trim()) {
      return;
    }
    setStep('payment_gateway');
  };

  const handleExecutePayment = () => {
    setIsProcessingPayment(true);
    setTimeout(() => {
      setIsProcessingPayment(false);
      const generatedOrderNumber = `DKH-${Math.floor(10000 + Math.random() * 90000)}`;
      const trackingCode =
        selectedShipping === 'alopeyk'
          ? `ALO-TEH-${Math.floor(10000 + Math.random() * 90000)}`
          : selectedShipping === 'snappbox'
          ? `SNAP-${Math.floor(100000 + Math.random() * 900000)}`
          : `POST-IR-${Math.floor(100000000000 + Math.random() * 899999999999)}`;

      const newOrder: Order = {
        id: `ord-${Date.now()}`,
        orderNumber: generatedOrderNumber,
        date: formatNowPersian(),
        status: 'paid',
        items: cart.map((i) => ({
          productId: i.product.id,
          productName: i.product.name,
          priceAtPurchase: i.product.discountPrice || i.product.price,
          quantity: i.quantity,
          image: i.product.image,
          ircCode: i.product.ircCode,
          sku: i.product.sku,
        })),
        totalProductsPrice,
        shippingCost,
        discountAmount: appliedDiscount,
        couponCode: appliedCoupon?.code,
        finalAmount,
        shippingMethod: selectedShipping,
        shippingTrackingCode: trackingCode,
        paymentGateway: gateway,
        bankRefId: `REF-${Math.floor(10000000 + Math.random() * 90000000)}`,
        address: {
          ...address,
          phone: toEnglishDigits(address.phone.trim()),
          postalCode: toEnglishDigits(address.postalCode.trim()),
        },
        customerNotes: customerNotes.trim() || undefined,
      };

      setCompletedOrder(newOrder);
      onOrderCreated(newOrder);
      onClearCart();
      setStep('receipt');
    }, 900);
  };

  const activeCoupons = coupons.filter((c) => c.isActive);

  return (
    <ModalDialog
      isOpen={isOpen}
      onClose={onClose}
      title={
        step === 'details'
          ? 'تکمیل اطلاعات ارسال و تسویه‌حساب'
          : step === 'payment_gateway'
          ? 'درگاه پرداخت اینترنتی شاپرک'
          : 'فاکتور و رسید ثبت سفارش'
      }
      icon={<CreditCard className="w-5 h-5" />}
      maxWidthClass="max-w-3xl"
      closedBy={step === 'payment_gateway' ? 'closerequest' : 'any'}
    >
      {/* Progress Indicator */}
      <nav aria-label="مراحل ثبت سفارش" className="mb-5 no-print">
        <ol className="grid grid-cols-3 gap-2 text-[11px] font-bold text-center">
          <li
            aria-current={step === 'details' ? 'step' : undefined}
            className={`py-2 rounded-xl border ${
              step === 'details'
                ? 'bg-teal-50 dark:bg-teal-950/60 text-teal-800 dark:text-teal-300 border-teal-200 dark:border-teal-800'
                : 'bg-slate-50 dark:bg-slate-800/60 text-slate-500 dark:text-slate-400 border-slate-200 dark:border-slate-700'
            }`}
          >
            ۱. نشانی و روش ارسال
          </li>
          <li
            aria-current={step === 'payment_gateway' ? 'step' : undefined}
            className={`py-2 rounded-xl border ${
              step === 'payment_gateway'
                ? 'bg-teal-50 dark:bg-teal-950/60 text-teal-800 dark:text-teal-300 border-teal-200 dark:border-teal-800'
                : 'bg-slate-50 dark:bg-slate-800/60 text-slate-500 dark:text-slate-400 border-slate-200 dark:border-slate-700'
            }`}
          >
            ۲. پرداخت شاپرک
          </li>
          <li
            aria-current={step === 'receipt' ? 'step' : undefined}
            className={`py-2 rounded-xl border ${
              step === 'receipt'
                ? 'bg-teal-50 dark:bg-teal-950/60 text-teal-800 dark:text-teal-300 border-teal-200 dark:border-teal-800'
                : 'bg-slate-50 dark:bg-slate-800/60 text-slate-500 dark:text-slate-400 border-slate-200 dark:border-slate-700'
            }`}
          >
            ۳. صدور کد رهگیری
          </li>
        </ol>
      </nav>

      {/* STEP 1 */}
      {step === 'details' && (
        <form onSubmit={handleStartPayment} className="space-y-5 text-xs">
          <div className="p-4 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-200/80 dark:border-slate-700 space-y-3">
            <div className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
              <MapPin className="w-4 h-4 text-teal-600 dark:text-teal-400" />
              <span>مشخصات گیرنده مرسوله</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="chk-name"
                  className="block font-semibold text-slate-700 dark:text-slate-300 mb-1"
                >
                  نام و نام خانوادگی گیرنده *
                </label>
                <input
                  id="chk-name"
                  type="text"
                  required
                  autoComplete="name"
                  placeholder="مثلاً: سارا محمدی"
                  value={address.recipientName}
                  onChange={(e) => setAddress({ ...address, recipientName: e.target.value })}
                  className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl p-2.5 focus:outline-none focus:border-teal-500"
                />
              </div>

              <div>
                <label
                  htmlFor="chk-phone"
                  className="block font-semibold text-slate-700 dark:text-slate-300 mb-1"
                >
                  شماره موبایل *
                </label>
                <input
                  id="chk-phone"
                  type="tel"
                  inputMode="numeric"
                  autoComplete="tel"
                  required
                  placeholder="09123456789"
                  value={address.phone}
                  onChange={(e) => setAddress({ ...address, phone: e.target.value })}
                  className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl p-2.5 font-mono focus:outline-none focus:border-teal-500"
                  dir="ltr"
                />
              </div>

              <div>
                <label
                  htmlFor="chk-prov"
                  className="block font-semibold text-slate-700 dark:text-slate-300 mb-1"
                >
                  استان *
                </label>
                <input
                  id="chk-prov"
                  type="text"
                  required
                  autoComplete="address-level1"
                  value={address.province}
                  onChange={(e) => setAddress({ ...address, province: e.target.value })}
                  className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl p-2.5 focus:outline-none focus:border-teal-500"
                />
              </div>

              <div>
                <label
                  htmlFor="chk-city"
                  className="block font-semibold text-slate-700 dark:text-slate-300 mb-1"
                >
                  شهر *
                </label>
                <input
                  id="chk-city"
                  type="text"
                  required
                  autoComplete="address-level2"
                  value={address.city}
                  onChange={(e) => setAddress({ ...address, city: e.target.value })}
                  className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl p-2.5 focus:outline-none focus:border-teal-500"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="chk-addr"
                className="block font-semibold text-slate-700 dark:text-slate-300 mb-1"
              >
                نشانی کامل پستی (خیابان، کوچه، پلاک، واحد) *
              </label>
              <textarea
                id="chk-addr"
                rows={2}
                required
                autoComplete="street-address"
                placeholder="نشانی دقیق جهت تحویل پیک یا مامور پست..."
                value={address.postalAddress}
                onChange={(e) => setAddress({ ...address, postalAddress: e.target.value })}
                className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl p-2.5 focus:outline-none focus:border-teal-500"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="chk-zip"
                  className="block font-semibold text-slate-700 dark:text-slate-300 mb-1"
                >
                  کد پستی ۱۰ رقمی (اختیاری در تهران)
                </label>
                <input
                  id="chk-zip"
                  type="text"
                  inputMode="numeric"
                  autoComplete="postal-code"
                  maxLength={10}
                  placeholder="1969814321"
                  value={address.postalCode}
                  onChange={(e) => setAddress({ ...address, postalCode: e.target.value })}
                  className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl p-2.5 font-mono focus:outline-none focus:border-teal-500"
                  dir="ltr"
                />
              </div>

              <div>
                <label
                  htmlFor="chk-note"
                  className="block font-semibold text-slate-700 dark:text-slate-300 mb-1"
                >
                  توضیحات سفارش (اختیاری)
                </label>
                <input
                  id="chk-note"
                  type="text"
                  placeholder="ساعت حضور یا توضیح برای پیک..."
                  value={customerNotes}
                  onChange={(e) => setCustomerNotes(e.target.value)}
                  className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl p-2.5 focus:outline-none focus:border-teal-500"
                />
              </div>
            </div>
          </div>

          {/* Shipping Options */}
          <fieldset className="space-y-2.5">
            <legend className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5 mb-1">
              <Truck className="w-4 h-4 text-teal-600 dark:text-teal-400" />
              <span>روش ارسال مرسوله</span>
            </legend>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {SHIPPING_METHODS.map((method) => {
                const isSelected = selectedShipping === method.id;
                return (
                  <label
                    key={method.id}
                    className={`p-3.5 rounded-2xl border transition-all cursor-pointer flex items-start gap-2.5 ${
                      isSelected
                        ? 'border-teal-500 bg-teal-50/50 dark:bg-teal-950/40'
                        : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/50 hover:border-slate-300 dark:hover:border-slate-600'
                    }`}
                  >
                    <input
                      type="radio"
                      name="shippingMethod"
                      value={method.id}
                      checked={isSelected}
                      onChange={() => setSelectedShipping(method.id)}
                      className="mt-1"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-slate-900 dark:text-white">
                          {method.name}
                        </span>
                        <span className="font-bold text-teal-700 dark:text-teal-400">
                          {shippingCost === 0 ? 'رایگان' : formatPrice(method.baseCost)}
                        </span>
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                        تحویل: {method.estimatedTime}
                      </div>
                    </div>
                  </label>
                );
              })}
            </div>
          </fieldset>

          {/* Coupon Code */}
          <div className="p-4 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-200/80 dark:border-slate-700 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-bold text-slate-800 dark:text-slate-100 flex items-center gap-1.5">
                <Tag className="w-4 h-4 text-teal-600 dark:text-teal-400" />
                <span>کد تخفیف</span>
              </span>
              {activeCoupons.length > 0 && (
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-[11px] text-slate-400">کدهای فعال:</span>
                  {activeCoupons.slice(0, 3).map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => applyCodeString(c.code)}
                      className="text-[10px] font-mono font-bold bg-white dark:bg-slate-900 hover:bg-teal-50 dark:hover:bg-teal-950/50 text-teal-700 dark:text-teal-300 border border-teal-200 dark:border-teal-800 px-2 py-0.5 rounded-md cursor-pointer"
                    >
                      {c.code}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="flex gap-2">
              <input
                type="text"
                aria-label="کد تخفیف"
                placeholder="کد تخفیف را وارد کنید"
                value={couponInput}
                onChange={(e) => setCouponInput(e.target.value)}
                autoCorrect="off"
                autoCapitalize="none"
                spellCheck={false}
                className="flex-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 font-mono uppercase focus:outline-none focus:border-teal-500"
                dir="ltr"
              />
              <button
                type="button"
                onClick={() => applyCodeString(couponInput)}
                className="bg-slate-900 dark:bg-teal-600 hover:bg-slate-800 dark:hover:bg-teal-500 text-white px-4 py-2 rounded-xl font-bold cursor-pointer"
              >
                اعمال کد
              </button>
            </div>
            {couponFeedback && (
              <p
                role="status"
                className={`text-[11px] font-semibold ${
                  couponFeedback.isError
                    ? 'text-rose-600 dark:text-rose-400'
                    : 'text-teal-700 dark:text-teal-400'
                }`}
              >
                {couponFeedback.text}
              </p>
            )}
          </div>

          {/* Gateway & Total Summary */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
            <fieldset className="space-y-2">
              <legend className="font-bold text-slate-800 dark:text-slate-100 mb-1">
                درگاه پرداخت بانکی
              </legend>
              <div className="grid grid-cols-3 gap-2">
                {(
                  [
                    { id: 'zarinpal', label: 'زرین‌پال' },
                    { id: 'mellat', label: 'بانک ملت' },
                    { id: 'saman', label: 'بانک سامان' },
                  ] as const
                ).map((g) => (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => setGateway(g.id)}
                    className={`py-2.5 px-2 rounded-xl border font-bold text-center cursor-pointer transition-colors ${
                      gateway === g.id
                        ? 'border-teal-500 bg-teal-50 dark:bg-teal-950/50 text-teal-800 dark:text-teal-300'
                        : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/60 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {g.label}
                  </button>
                ))}
              </div>
            </fieldset>

            <div className="p-4 bg-teal-50/70 dark:bg-teal-950/40 rounded-2xl border border-teal-200/80 dark:border-teal-800/60 space-y-1.5">
              <div className="flex justify-between text-slate-600 dark:text-slate-300">
                <span>جمع اقلام:</span>
                <span>{formatPrice(totalProductsPrice)}</span>
              </div>
              <div className="flex justify-between text-slate-600 dark:text-slate-300">
                <span>هزینه ارسال:</span>
                <span>{shippingCost === 0 ? 'رایگان' : formatPrice(shippingCost)}</span>
              </div>
              {appliedDiscount > 0 && (
                <div className="flex justify-between text-teal-700 dark:text-teal-400 font-semibold">
                  <span>تخفیف ({appliedCoupon?.code}):</span>
                  <span>- {formatPrice(appliedDiscount)}</span>
                </div>
              )}
              <div className="flex justify-between text-sm font-black text-slate-900 dark:text-white pt-1.5 border-t border-teal-200 dark:border-teal-800">
                <span>قابل پرداخت:</span>
                <span className="text-teal-800 dark:text-teal-300">
                  {formatPrice(finalAmount)}
                </span>
              </div>
            </div>
          </div>

          <button
            type="submit"
            className="w-full bg-gradient-to-l from-teal-600 to-emerald-600 hover:from-teal-500 hover:to-emerald-500 text-white py-3.5 rounded-xl font-bold flex items-center justify-center gap-2 shadow-lg shadow-teal-600/25 transition-all cursor-pointer"
          >
            <span>پرداخت آنلاین {formatPrice(finalAmount)}</span>
            <ChevronLeft className="w-4 h-4" />
          </button>
        </form>
      )}

      {/* STEP 2 */}
      {step === 'payment_gateway' && (
        <div className="space-y-5 text-xs">
          <div className="p-4 bg-gradient-to-l from-slate-900 to-teal-950 rounded-2xl text-white flex items-center justify-between border border-slate-800">
            <div>
              <div className="text-[11px] text-slate-400">شبکه الکترونیکی پرداخت کارت (شاپرک)</div>
              <div className="font-bold text-sm mt-0.5">
                درگاه امن{' '}
                {gateway === 'zarinpal'
                  ? 'زرین‌پال'
                  : gateway === 'mellat'
                  ? 'به‌پرداخت ملت'
                  : 'پرداخت الکترونیک سامان'}
              </div>
            </div>
            <div className="text-left">
              <div className="text-[11px] text-slate-400">مبلغ قابل پرداخت</div>
              <div className="font-black text-sm text-teal-300">{formatPrice(finalAmount)}</div>
            </div>
          </div>

          <div className="space-y-3">
            <div>
              <label
                htmlFor="cc-num"
                className="block font-semibold text-slate-700 dark:text-slate-300 mb-1"
              >
                شماره ۱۶ رقمی کارت بانکی
              </label>
              <input
                id="cc-num"
                type="text"
                inputMode="numeric"
                autoComplete="cc-number"
                value={cardNumber}
                onChange={(e) => setCardNumber(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-3 font-mono tracking-widest text-left focus:outline-none focus:border-teal-500"
                dir="ltr"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="cc-cvv"
                  className="block font-semibold text-slate-700 dark:text-slate-300 mb-1"
                >
                  کد CVV2
                </label>
                <input
                  id="cc-cvv"
                  type="password"
                  inputMode="numeric"
                  autoComplete="cc-csc"
                  maxLength={4}
                  value={cvv2}
                  onChange={(e) => setCvv2(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-3 font-mono text-left focus:outline-none focus:border-teal-500"
                  dir="ltr"
                />
              </div>

              <div>
                <label
                  htmlFor="cc-otp"
                  className="block font-semibold text-slate-700 dark:text-slate-300 mb-1"
                >
                  رمز دوم پویا
                </label>
                <input
                  id="cc-otp"
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  value={otpCode}
                  onChange={(e) => setOtpCode(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-3 font-mono text-left focus:outline-none focus:border-teal-500"
                  dir="ltr"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 pt-2">
            <button
              type="button"
              onClick={() => setStep('details')}
              className="py-3 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 font-bold text-slate-700 dark:text-slate-300 cursor-pointer"
            >
              بازگشت و ویرایش آدرس
            </button>
            <button
              type="button"
              onClick={handleExecutePayment}
              disabled={isProcessingPayment}
              className="py-3 rounded-xl bg-gradient-to-l from-teal-600 to-emerald-600 hover:from-teal-500 hover:to-emerald-500 text-white font-bold flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60 shadow-md shadow-teal-600/20"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>
                {isProcessingPayment
                  ? 'در حال تایید تراکنش...'
                  : `تایید و پرداخت ${formatPrice(finalAmount)}`}
              </span>
            </button>
          </div>
        </div>
      )}

      {/* STEP 3 */}
      {step === 'receipt' && completedOrder && (
        <div className="printable-invoice space-y-5 text-xs text-center">
          <div className="w-14 h-14 rounded-2xl bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800 flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-8 h-8" />
          </div>

          <div>
            <h3 className="text-base font-black text-slate-900 dark:text-white">
              سفارش شما با موفقیت ثبت شد
            </h3>
            <p className="text-slate-500 dark:text-slate-400 mt-0.5">
              واحد بسته‌بندی داروخانه سفارش شما را آماده و ارسال خواهد کرد.
            </p>
          </div>

          <div className="bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 rounded-2xl p-4 space-y-2.5 text-right">
            <div className="flex justify-between">
              <span className="text-slate-500 dark:text-slate-400">شماره سفارش:</span>
              <strong className="font-mono text-slate-900 dark:text-white">
                {completedOrder.orderNumber}
              </strong>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500 dark:text-slate-400">شماره پیگیری بانکی:</span>
              <strong className="font-mono text-teal-700 dark:text-teal-400">
                {completedOrder.bankRefId}
              </strong>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-slate-500 dark:text-slate-400">کد رهگیری ارسال:</span>
              <div className="flex items-center gap-1.5">
                <strong className="font-mono text-slate-900 dark:text-white">
                  {completedOrder.shippingTrackingCode}
                </strong>
                <button
                  type="button"
                  onClick={() => {
                    if (completedOrder.shippingTrackingCode) {
                      navigator.clipboard.writeText(completedOrder.shippingTrackingCode);
                      setCopiedTracking(true);
                      setTimeout(() => setCopiedTracking(false), 2000);
                    }
                  }}
                  className="p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer no-print"
                  title="کپی کد رهگیری"
                >
                  <Copy className="w-3.5 h-3.5" />
                </button>
                {copiedTracking && (
                  <span className="text-[10px] text-teal-600 dark:text-teal-400">کپی شد</span>
                )}
              </div>
            </div>
            <div className="flex justify-between pt-2 border-t border-slate-200 dark:border-slate-700 text-sm font-black">
              <span>مبلغ پرداخت‌شده:</span>
              <span className="text-teal-700 dark:text-teal-400">
                {formatPrice(completedOrder.finalAmount)}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 no-print">
            <button
              type="button"
              onClick={() => window.print()}
              className="py-2.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-xl font-bold flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              <span>چاپ فاکتور</span>
            </button>

            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenTracking();
              }}
              className="py-2.5 bg-teal-50 dark:bg-teal-950/50 hover:bg-teal-100 dark:hover:bg-teal-950 text-teal-800 dark:text-teal-300 border border-teal-200 dark:border-teal-800 rounded-xl font-bold flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <PackageSearch className="w-4 h-4" />
              <span>پیگیری سفارش</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              className="py-2.5 bg-teal-600 hover:bg-teal-500 text-white rounded-xl font-bold cursor-pointer"
            >
              بازگشت به فروشگاه
            </button>
          </div>
        </div>
      )}
    </ModalDialog>
  );
};
