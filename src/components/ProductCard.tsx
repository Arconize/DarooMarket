import React from 'react';
import { Star, Plus, Minus, Trash2, Heart, FileText } from 'lucide-react';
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

  return (
    <article
      onClick={() => onSelect(product)}
      className="group bg-white rounded-2xl border border-slate-200/80 p-3.5 hover:border-teal-300 hover:shadow-lg hover:shadow-slate-200/50 transition-all duration-200 flex flex-col justify-between cursor-pointer"
    >
      <div>
        {/* Product Image Container */}
        <div className="relative aspect-square w-full rounded-xl overflow-hidden bg-slate-50 mb-3 flex items-center justify-center">
          <img
            src={product.image}
            alt={product.name}
            className="w-full h-full object-cover group-hover:scale-103 transition-transform duration-300"
            loading="lazy"
          />

          {/* Discount Pill */}
          {discountPercent > 0 && (
            <span className="absolute top-2 right-2 bg-rose-500 text-white text-[11px] font-bold px-2 py-0.5 rounded-lg">
              {toPersianDigits(discountPercent)}٪
            </span>
          )}

          {/* Wishlist Toggle */}
          <button
            type="button"
            onClick={(e) => onToggleWishlist(product.id, e)}
            aria-label={isWishlisted ? 'حذف از علاقه‌مندی‌ها' : 'افزودن به علاقه‌مندی‌ها'}
            className={`absolute top-2 left-2 w-8 h-8 rounded-full flex items-center justify-center backdrop-blur-xs transition-colors cursor-pointer ${
              isWishlisted
                ? 'bg-rose-50 text-rose-500 border border-rose-200'
                : 'bg-white/85 text-slate-400 hover:text-rose-500 border border-slate-200/60'
            }`}
          >
            <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-rose-500' : ''}`} />
          </button>

          {/* Prescription badge if required */}
          {product.requiresPrescription && (
            <span className="absolute bottom-2 right-2 bg-amber-50/95 text-amber-800 border border-amber-200 text-[10px] font-semibold px-2 py-0.5 rounded-md flex items-center gap-1">
              <FileText className="w-3 h-3" />
              <span>نیازمند نسخه</span>
            </span>
          )}
        </div>

        {/* Brand & Dosage Form */}
        <div className="flex items-center gap-1.5 text-[11px] text-slate-500 mb-1 truncate">
          <span className="font-semibold text-teal-700 truncate">{product.brand}</span>
          <span aria-hidden="true" className="text-slate-300">
            ·
          </span>
          <span className="truncate">{product.dosageForm}</span>
        </div>

        {/* Product Title */}
        <h3 className="text-xs sm:text-sm font-bold text-slate-900 leading-snug line-clamp-2 group-hover:text-teal-700 transition-colors min-h-[2.5em]">
          {product.name}
        </h3>

        {/* English Name */}
        <p className="text-[11px] text-slate-400 font-sans truncate mt-0.5 mb-2" dir="ltr">
          {product.englishName}
        </p>
      </div>

      {/* Footer: Rating, Stock, Price & Cart Control */}
      <div className="pt-2.5 border-t border-slate-100 space-y-2.5">
        <div className="flex items-center justify-between text-[11px]">
          <div className="inline-flex items-center gap-1 text-slate-600">
            <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
            <span className="font-bold">{toPersianDigits(product.rating)}</span>
            <span className="text-slate-400">({toPersianDigits(product.reviewCount)})</span>
          </div>

          {isOutOfStock ? (
            <span className="text-rose-500 font-semibold">ناموجود</span>
          ) : product.stock < 10 ? (
            <span className="text-amber-600 font-medium">
              {toPersianDigits(product.stock)} عدد باقی‌مانده
            </span>
          ) : (
            <span className="text-emerald-600 font-medium">موجود</span>
          )}
        </div>

        <div className="flex items-end justify-between gap-2">
          <div>
            {product.discountPrice ? (
              <div className="flex flex-col">
                <span className="text-[11px] text-slate-400 line-through">
                  {formatPrice(product.price)}
                </span>
                <span className="text-sm font-extrabold text-slate-900">
                  {formatPrice(product.discountPrice)}
                </span>
              </div>
            ) : (
              <span className="text-sm font-extrabold text-slate-900">
                {formatPrice(product.price)}
              </span>
            )}
          </div>

          {cartQuantity > 0 ? (
            <div
              onClick={(e) => e.stopPropagation()}
              className="inline-flex items-center gap-1 bg-teal-50 border border-teal-200 rounded-xl p-1"
            >
              <button
                type="button"
                onClick={(e) => onUpdateCartQuantity(product.id, 1, e)}
                disabled={cartQuantity >= product.stock}
                aria-label="افزایش تعداد"
                className="w-6 h-6 rounded-lg bg-white text-teal-700 hover:bg-teal-600 hover:text-white flex items-center justify-center transition-colors disabled:opacity-40 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
              <span className="w-5 text-center text-xs font-extrabold text-teal-900">
                {toPersianDigits(cartQuantity)}
              </span>
              <button
                type="button"
                onClick={(e) => onUpdateCartQuantity(product.id, -1, e)}
                aria-label="کاهش تعداد"
                className="w-6 h-6 rounded-lg bg-white text-slate-600 hover:bg-rose-50 hover:text-rose-600 flex items-center justify-center transition-colors cursor-pointer"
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
              className={`px-3 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1 transition-colors ${
                isOutOfStock
                  ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                  : 'bg-teal-50 text-teal-700 hover:bg-teal-600 hover:text-white border border-teal-200/80 hover:border-teal-600 cursor-pointer'
              }`}
            >
              <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
              <span>افزودن</span>
            </button>
          )}
        </div>
      </div>
    </article>
  );
};
