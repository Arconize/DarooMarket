import React from 'react';
import {
  Star,
  Plus,
  Minus,
  Trash2,
  Heart,
  FileText,
  ShieldCheck,
  Eye,
  Flame,
} from 'lucide-react';
import { Product } from '../types/pharmacy';
import { formatPrice, toPersianDigits, calculateDiscountPercent } from '../utils/formatters';

interface ProductCardProps {
  product: Product;
  cartQuantity: number;
  isWishlisted: boolean;
  onToggleWishlist: (productId: string, e: React.MouseEvent) => void;
  onSelect: (product: Product) => void;
  onAddToCart: (product: Product, e: React.MouseEvent) => void;
  onUpdateCartQuantity: (productId: string, delta: number, e: React.MouseEvent) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  cartQuantity,
  isWishlisted,
  onToggleWishlist,
  onSelect,
  onAddToCart,
  onUpdateCartQuantity,
}) => {
  const discountPercent = calculateDiscountPercent(product.price, product.discountPrice);
  const isOutOfStock = product.stock <= 0;
  const lowStockRatio =
    product.stock > 0 && product.stock <= 15
      ? Math.max(15, Math.round((product.stock / 15) * 100))
      : null;

  return (
    <article
      onClick={() => onSelect(product)}
      className="group relative bg-white dark:bg-slate-900/95 rounded-3xl border border-slate-200/85 dark:border-slate-800 p-3.5 sm:p-4 hover:border-teal-400 dark:hover:border-teal-500/70 hover:-translate-y-1 hover:shadow-2xl hover:shadow-teal-900/10 dark:hover:shadow-teal-500/10 transition-all duration-300 flex flex-col justify-between cursor-pointer overflow-hidden"
    >
      {/* Subtle Top Hover Accent */}
      <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-l from-teal-500 via-emerald-500 to-cyan-500 opacity-0 group-hover:opacity-100 transition-opacity" />

      <div>
        {/* Product Image Stage */}
        <div className="relative aspect-square w-full rounded-2xl overflow-hidden bg-gradient-to-b from-slate-50 via-white to-slate-100/80 dark:from-slate-800/90 dark:via-slate-800/50 dark:to-slate-900 border border-slate-100 dark:border-slate-800/80 mb-3.5 flex items-center justify-center">
          <img
            src={product.image}
            alt={product.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            loading="lazy"
          />

          {/* Top-Right Badges */}
          <div className="absolute top-2.5 right-2.5 flex flex-col gap-1.5 items-start">
            {discountPercent > 0 && (
              <span className="bg-gradient-to-l from-rose-500 to-pink-600 text-white text-[11px] font-black px-2.5 py-0.5 rounded-xl shadow-md shadow-rose-500/25">
                {toPersianDigits(discountPercent)}٪ تخفیف
              </span>
            )}
            {product.isPopular && !discountPercent && (
              <span className="bg-amber-500/95 text-white text-[10px] font-bold px-2 py-0.5 rounded-lg inline-flex items-center gap-1 shadow-xs">
                <Flame className="w-3 h-3" />
                <span>پرفروش</span>
              </span>
            )}
          </div>

          {/* Top-Left Floating Actions */}
          <div className="absolute top-2.5 left-2.5 flex flex-col gap-1.5">
            <button
              type="button"
              onClick={(e) => onToggleWishlist(product.id, e)}
              aria-label={isWishlisted ? 'حذف از علاقه‌مندی‌ها' : 'افزودن به علاقه‌مندی‌ها'}
              className={`w-8 h-8 rounded-xl flex items-center justify-center backdrop-blur-md transition-all cursor-pointer shadow-xs ${
                isWishlisted
                  ? 'bg-rose-50 dark:bg-rose-950/80 text-rose-500 border border-rose-200 dark:border-rose-800'
                  : 'bg-white/90 dark:bg-slate-900/85 text-slate-400 hover:text-rose-500 border border-slate-200/70 dark:border-slate-700'
              }`}
            >
              <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-rose-500' : ''}`} />
            </button>

            <span
              aria-hidden="true"
              className="w-8 h-8 rounded-xl bg-white/90 dark:bg-slate-900/85 text-slate-500 dark:text-slate-300 border border-slate-200/70 dark:border-slate-700 backdrop-blur-md flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity shadow-xs"
            >
              <Eye className="w-4 h-4" />
            </span>
          </div>

          {/* Bottom Authenticity / Prescription Pill */}
          {product.requiresPrescription ? (
            <span className="absolute bottom-2.5 right-2.5 bg-amber-50/95 dark:bg-amber-950/90 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800 text-[10px] font-bold px-2 py-0.5 rounded-lg flex items-center gap-1 backdrop-blur-xs">
              <FileText className="w-3 h-3" />
              <span>نیازمند نسخه</span>
            </span>
          ) : (
            <span className="absolute bottom-2.5 right-2.5 bg-white/90 dark:bg-slate-900/85 text-teal-800 dark:text-teal-300 border border-teal-200/70 dark:border-teal-800/60 text-[10px] font-semibold px-2 py-0.5 rounded-lg flex items-center gap-1 backdrop-blur-xs">
              <ShieldCheck className="w-3 h-3 text-teal-600 dark:text-teal-400" />
              <span>اصالت IRC</span>
            </span>
          )}
        </div>

        {/* Brand & Dosage Form */}
        <div className="flex items-center justify-between gap-1.5 text-[11px] mb-1.5">
          <span className="font-bold text-teal-700 dark:text-teal-400 bg-teal-50 dark:bg-teal-950/50 px-2 py-0.5 rounded-md truncate">
            {product.brand}
          </span>
          <span className="text-slate-400 dark:text-slate-500 truncate text-[10px]">
            {product.dosageForm}
          </span>
        </div>

        {/* Product Title */}
        <h3 className="text-xs sm:text-sm font-extrabold text-slate-900 dark:text-slate-100 leading-snug line-clamp-2 group-hover:text-teal-700 dark:group-hover:text-teal-400 transition-colors min-h-[2.6em]">
          {product.name}
        </h3>

        {/* English Name */}
        <p
          className="text-[11px] text-slate-400 dark:text-slate-500 font-sans truncate mt-0.5 mb-2.5"
          dir="ltr"
        >
          {product.englishName}
        </p>

        {/* Scarcity Progress Bar for Low Stock */}
        {lowStockRatio !== null && (
          <div className="mb-2.5 space-y-1">
            <div className="flex justify-between text-[10px]">
              <span className="text-amber-600 dark:text-amber-400 font-semibold">
                تنها {toPersianDigits(product.stock)} عدد در قفسه
              </span>
              <span className="text-slate-400">فروش سریع</span>
            </div>
            <div className="h-1 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-l from-amber-500 to-orange-500 rounded-full"
                style={{ width: `${lowStockRatio}%` }}
              />
            </div>
          </div>
        )}
      </div>

      {/* Footer: Rating, Stock, Price & Cart Control */}
      <div className="pt-2.5 border-t border-slate-100 dark:border-slate-800/90 space-y-2.5">
        <div className="flex items-center justify-between text-[11px]">
          <div className="inline-flex items-center gap-1 text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-800/80 px-2 py-0.5 rounded-lg">
            <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
            <span className="font-bold">{toPersianDigits(product.rating)}</span>
            <span className="text-slate-400 dark:text-slate-500">
              ({toPersianDigits(product.reviewCount)})
            </span>
          </div>

          {isOutOfStock ? (
            <span className="text-rose-500 dark:text-rose-400 font-bold">اتمام موجودی</span>
          ) : (
            <span className="text-emerald-600 dark:text-emerald-400 font-semibold">
              آماده ارسال
            </span>
          )}
        </div>

        <div className="flex items-end justify-between gap-2">
          <div>
            {product.discountPrice ? (
              <div className="flex flex-col">
                <span className="text-[11px] text-slate-400 dark:text-slate-500 line-through">
                  {formatPrice(product.price)}
                </span>
                <span className="text-sm font-black text-slate-900 dark:text-white">
                  {formatPrice(product.discountPrice)}
                </span>
              </div>
            ) : (
              <span className="text-sm font-black text-slate-900 dark:text-white">
                {formatPrice(product.price)}
              </span>
            )}
          </div>

          {cartQuantity > 0 ? (
            <div
              onClick={(e) => e.stopPropagation()}
              className="inline-flex items-center gap-1 bg-teal-50 dark:bg-teal-950/70 border border-teal-200 dark:border-teal-800 rounded-xl p-1 shadow-xs"
            >
              <button
                type="button"
                onClick={(e) => onUpdateCartQuantity(product.id, 1, e)}
                disabled={cartQuantity >= product.stock}
                aria-label="افزایش تعداد"
                className="w-6 h-6 rounded-lg bg-white dark:bg-slate-900 text-teal-700 dark:text-teal-300 hover:bg-teal-600 hover:text-white flex items-center justify-center transition-colors disabled:opacity-40 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
              <span className="w-5 text-center text-xs font-extrabold text-teal-900 dark:text-teal-200">
                {toPersianDigits(cartQuantity)}
              </span>
              <button
                type="button"
                onClick={(e) => onUpdateCartQuantity(product.id, -1, e)}
                aria-label="کاهش تعداد"
                className="w-6 h-6 rounded-lg bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:bg-rose-50 dark:hover:bg-rose-950 hover:text-rose-600 flex items-center justify-center transition-colors cursor-pointer"
              >
                {cartQuantity === 1 ? (
                  <Trash2 className="w-3.5 h-3.5 text-rose-500" />
                ) : (
                  <Minus className="w-3.5 h-3.5" />
                )}
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={(e) => onAddToCart(product, e)}
              disabled={isOutOfStock}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1 transition-all ${
                isOutOfStock
                  ? 'bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-slate-600 cursor-not-allowed'
                  : 'bg-gradient-to-l from-teal-600 to-emerald-600 hover:from-teal-500 hover:to-emerald-500 text-white shadow-md shadow-teal-600/20 hover:shadow-lg hover:shadow-teal-600/30 cursor-pointer'
              }`}
            >
              <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
              <span>خرید</span>
            </button>
          )}
        </div>
      </div>
    </article>
  );
};
