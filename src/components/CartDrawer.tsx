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
      className="fixed inset-0 z-50 overflow-hidden bg-slate-900/50 backdrop-blur-xs flex justify-end"
    >
      <aside
        onClick={(e) => e.stopPropagation()}
        aria-label="سبد خرید داروخانه"
        className="w-full max-w-md bg-white h-full shadow-2xl flex flex-col justify-between border-r border-slate-200"
        dir="rtl"
      >
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShoppingBag className="w-5 h-5 text-teal-600" />
            <h2 className="font-bold text-sm sm:text-base text-slate-900">
              سبد خرید ({toPersianDigits(cart.reduce((s, i) => s + i.quantity, 0))} عدد)
            </h2>
          </div>

          <div className="flex items-center gap-2">
            {cart.length > 0 && (
              <button
                type="button"
                onClick={onClearCart}
                className="text-[11px] text-rose-500 hover:text-rose-700 font-semibold px-2 py-1 rounded-lg hover:bg-rose-50 cursor-pointer"
              >
                حذف همه
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="بستن سبد خرید"
              className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Free Shipping Bar */}
        {freeShippingThreshold > 0 && (
          <div className="px-5 py-3 bg-teal-50/70 border-b border-teal-100">
            <div className="flex items-center justify-between text-xs text-teal-900 mb-1.5">
              <span className="flex items-center gap-1.5">
                <Truck className="w-3.5 h-3.5 text-teal-600" />
                {remainingForFreeShipping === 0 ? (
                  <strong className="text-teal-700">ارسال این سفارش رایگان است</strong>
                ) : (
                  <span>
                    <strong>{formatPrice(remainingForFreeShipping)}</strong> تا ارسال رایگان
                  </span>
                )}
              </span>
              <span className="text-[11px] font-bold text-teal-700">
                {toPersianDigits(freeShippingPercent)}٪
              </span>
            </div>
            <div className="w-full h-1.5 bg-teal-200/70 rounded-full overflow-hidden">
              <div
                className="h-full bg-teal-600 transition-all duration-300 rounded-full"
                style={{ width: `${freeShippingPercent}%` }}
              />
            </div>
          </div>
        )}

        {/* Cart Items */}
        <div className="overflow-y-auto p-4 space-y-2.5 flex-1">
          {cart.length === 0 ? (
            <div className="text-center py-16 space-y-3">
              <div className="w-14 h-14 rounded-2xl bg-slate-100 flex items-center justify-center mx-auto text-slate-400">
                <ShoppingBag className="w-7 h-7" />
              </div>
              <p className="text-slate-700 text-sm font-bold">سبد خرید شما خالی است</p>
              <p className="text-slate-400 text-xs max-w-xs mx-auto leading-relaxed">
                داروها، مکمل‌ها و محصولات مراقبتی مورد نظر خود را به سبد خرید اضافه کنید.
              </p>
              <button
                type="button"
                onClick={onClose}
                className="mt-2 px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white rounded-xl text-xs font-bold transition-colors cursor-pointer"
              >
                بازگشت به فروشگاه
              </button>
            </div>
          ) : (
            cart.map((item) => {
              const unitPrice = item.product.discountPrice || item.product.price;
              return (
                <div
                  key={item.product.id}
                  className="p-3 bg-white rounded-2xl border border-slate-200/80 flex gap-3 items-center"
                >
                  <img
                    src={item.product.image}
                    alt={item.product.name}
                    className="w-15 h-15 rounded-xl object-cover border border-slate-100 shrink-0"
                  />

                  <div className="flex-1 min-w-0">
                    <h4 className="text-xs font-bold text-slate-800 line-clamp-1 mb-0.5">
                      {item.product.name}
                    </h4>
                    <div className="text-[11px] text-slate-400 mb-2">{item.product.brand}</div>

                    <div className="flex items-center justify-between">
                      <span className="text-xs font-extrabold text-teal-700">
                        {formatPrice(unitPrice * item.quantity)}
                      </span>

                      <div className="inline-flex items-center border border-slate-200 rounded-xl bg-slate-50 p-0.5">
                        <button
                          type="button"
                          onClick={() => onUpdateQuantity(item.product.id, 1)}
                          disabled={item.quantity >= item.product.stock}
                          aria-label="افزایش تعداد"
                          className="p-1 hover:bg-white rounded-lg text-slate-600 disabled:opacity-35 cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                        <span className="w-6 text-center text-xs font-bold text-slate-800">
                          {toPersianDigits(item.quantity)}
                        </span>
                        <button
                          type="button"
                          onClick={() => onUpdateQuantity(item.product.id, -1)}
                          aria-label="کاهش تعداد"
                          className="p-1 hover:bg-white rounded-lg text-slate-600 cursor-pointer"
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
          <div className="p-5 border-t border-slate-200 bg-slate-50/80 space-y-3">
            <div className="flex justify-between items-center text-sm font-extrabold text-slate-900">
              <span>جمع سبد خرید:</span>
              <span className="text-base text-teal-700">{formatPrice(totalAmount)}</span>
            </div>

            <button
              type="button"
              onClick={() => {
                onClose();
                onProceedToCheckout();
              }}
              className="w-full bg-teal-600 hover:bg-teal-700 text-white py-3 rounded-xl text-xs font-bold flex items-center justify-center gap-2 shadow-xs transition-colors cursor-pointer"
            >
              <span>ادامه و ثبت سفارش</span>
              <ArrowLeft className="w-4 h-4" />
            </button>

            <div className="flex items-center justify-center gap-1.5 text-[11px] text-slate-400">
              <ShieldCheck className="w-3.5 h-3.5 text-teal-600" />
              <span>تضمین اصالت دارو و پرداخت امن شاپرک</span>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
};
