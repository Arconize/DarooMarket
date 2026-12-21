import React, { useEffect } from 'react';
import { X, Trash2, Plus, Minus, ShoppingBag, ArrowLeft, ShieldCheck, Truck } from 'lucide-react';
import { CartItem } from '../types/pharmacy';
import { formatPrice, toPersianDigits } from '../utils/formatters';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  cart: CartItem[];
  freeShippingThreshold: number;
  onUpdateQuantity: (productId: string, delta: number) => void;
  onClearCart: () => void;
  onProceedToCheckout: () => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  isOpen,
  onClose,
  cart,
  freeShippingThreshold,
  onUpdateQuantity,
  onClearCart,
  onProceedToCheckout,
}) => {
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const totalAmount = cart.reduce(
    (sum, item) => sum + (item.product.discountPrice || item.product.price) * item.quantity,
    0
  );

  const remainingForFreeShipping = Math.max(0, freeShippingThreshold - totalAmount);
  const freeShippingPercent =
    freeShippingThreshold > 0
      ? Math.min(100, Math.round((totalAmount / freeShippingThreshold) * 100))
      : 100;

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 overflow-hidden bg-slate-950/60 backdrop-blur-sm flex justify-end"
    >
      <aside
        onClick={(e) => e.stopPropagation()}
        aria-label="سبد خرید داروخانه"
        className="w-full max-w-md bg-white dark:bg-slate-900 h-full shadow-2xl flex flex-col justify-between border-r border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100"
        dir="rtl"
      >
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50/70 dark:bg-slate-900">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-teal-500/15 text-teal-600 dark:text-teal-400 flex items-center justify-center">
              <ShoppingBag className="w-5 h-5" />
            </div>
            <h2 className="font-extrabold text-sm sm:text-base text-slate-900 dark:text-white">
              سبد خرید ({toPersianDigits(cart.reduce((s, i) => s + i.quantity, 0))} عدد)
            </h2>
          </div>

          <div className="flex items-center gap-2">
            {cart.length > 0 && (
              <button
                type="button"
                onClick={onClearCart}
                className="text-[11px] text-rose-500 hover:text-rose-600 font-semibold px-2 py-1 rounded-lg hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer"
              >
                حذف همه
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="بستن سبد خرید"
              className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Free Shipping Bar */}
        {freeShippingThreshold > 0 && (
          <div className="px-5 py-3.5 bg-gradient-to-l from-teal-50 to-emerald-50/60 dark:from-teal-950/50 dark:to-emerald-950/30 border-b border-teal-100 dark:border-teal-900/50">
            <div className="flex items-center justify-between text-xs text-teal-900 dark:text-teal-200 mb-1.5">
              <span className="flex items-center gap-1.5">
                <Truck className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400" />
                {remainingForFreeShipping === 0 ? (
                  <strong className="text-teal-700 dark:text-teal-300">
                    ارسال رایگان برای سفارش شما فعال شد!
                  </strong>
                ) : (
                  <span>
                    <strong>{formatPrice(remainingForFreeShipping)}</strong> تا ارسال رایگان
                  </span>
                )}
              </span>
              <span className="text-[11px] font-bold text-teal-700 dark:text-teal-300">
                {toPersianDigits(freeShippingPercent)}٪
              </span>
            </div>
            <div className="w-full h-1.5 bg-teal-200/70 dark:bg-slate-800 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-l from-teal-500 to-emerald-500 transition-all duration-300 rounded-full"
                style={{ width: `${freeShippingPercent}%` }}
              />
            </div>
          </div>
        )}

        {/* Cart Items */}
        <div className="overflow-y-auto p-4 space-y-3 flex-1">
          {cart.length === 0 ? (
            <div className="text-center py-16 space-y-3">
              <div className="w-16 h-16 rounded-2xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center mx-auto text-slate-400 dark:text-slate-500">
                <ShoppingBag className="w-8 h-8" />
              </div>
              <p className="text-slate-800 dark:text-slate-200 text-sm font-bold">
                سبد خرید شما خالی است
              </p>
              <p className="text-slate-400 dark:text-slate-500 text-xs max-w-xs mx-auto leading-relaxed">
                داروها، مکمل‌ها و محصولات مراقبتی مورد نظر خود را به سبد خرید اضافه کنید.
              </p>
              <button
                type="button"
                onClick={onClose}
                className="mt-2 px-5 py-2.5 bg-gradient-to-l from-teal-600 to-emerald-600 hover:from-teal-500 hover:to-emerald-500 text-white rounded-xl text-xs font-bold shadow-md shadow-teal-600/20 transition-all cursor-pointer"
              >
                مشاهده محصولات داروخانه
              </button>
            </div>
          ) : (
            cart.map((item) => {
              const unitPrice = item.product.discountPrice || item.product.price;
              return (
                <div
                  key={item.product.id}
                  className="p-3 bg-slate-50/70 dark:bg-slate-800/60 rounded-2xl border border-slate-200/80 dark:border-slate-700/80 flex gap-3 items-center"
                >
                  <img
                    src={item.product.image}
                    alt={item.product.name}
                    className="w-16 h-16 rounded-xl object-cover border border-slate-200 dark:border-slate-700 shrink-0 bg-white"
                  />

                  <div className="flex-1 min-w-0">
                    <h4 className="text-xs font-bold text-slate-800 dark:text-slate-100 line-clamp-1 mb-0.5">
                      {item.product.name}
                    </h4>
                    <div className="text-[11px] text-slate-400 dark:text-slate-500 mb-2">
                      {item.product.brand}
                    </div>

                    <div className="flex items-center justify-between">
                      <span className="text-xs font-extrabold text-teal-700 dark:text-teal-400">
                        {formatPrice(unitPrice * item.quantity)}
                      </span>

                      <div className="inline-flex items-center border border-slate-200 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-900 p-0.5">
                        <button
                          type="button"
                          onClick={() => onUpdateQuantity(item.product.id, 1)}
                          disabled={item.quantity >= item.product.stock}
                          aria-label="افزایش تعداد"
                          className="p-1 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg text-slate-600 dark:text-slate-300 disabled:opacity-35 cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                        <span className="w-6 text-center text-xs font-bold text-slate-800 dark:text-slate-100">
                          {toPersianDigits(item.quantity)}
                        </span>
                        <button
                          type="button"
                          onClick={() => onUpdateQuantity(item.product.id, -1)}
                          aria-label="کاهش تعداد"
                          className="p-1 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg text-slate-600 dark:text-slate-300 cursor-pointer"
                        >
                          {item.quantity === 1 ? (
                            <Trash2 className="w-3.5 h-3.5 text-rose-500" />
                          ) : (
                            <Minus className="w-3.5 h-3.5" />
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer */}
        {cart.length > 0 && (
          <div className="p-5 border-t border-slate-200 dark:border-slate-800 bg-slate-50/90 dark:bg-slate-950/70 space-y-3">
            <div className="flex justify-between items-center text-sm font-extrabold text-slate-900 dark:text-white">
              <span>مبلغ قابل پرداخت:</span>
              <span className="text-base text-teal-700 dark:text-teal-400">
                {formatPrice(totalAmount)}
              </span>
            </div>

            <button
              type="button"
              onClick={() => {
                onClose();
                onProceedToCheckout();
              }}
              className="w-full bg-gradient-to-l from-teal-600 to-emerald-600 hover:from-teal-500 hover:to-emerald-500 text-white py-3.5 rounded-xl text-xs font-bold flex items-center justify-center gap-2 shadow-lg shadow-teal-600/25 transition-all cursor-pointer"
            >
              <span>ادامه و ثبت نهایی سفارش</span>
              <ArrowLeft className="w-4 h-4" />
            </button>

            <div className="flex items-center justify-center gap-1.5 text-[11px] text-slate-400 dark:text-slate-500">
              <ShieldCheck className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400" />
              <span>تضمین اصالت دارو و پرداخت امن شاپرک</span>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
};
