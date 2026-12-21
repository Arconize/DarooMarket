import React, { useEffect, useState } from 'react';
import {
  ShieldCheck,
  Star,
  CheckCircle2,
  Plus,
  Minus,
  ShoppingBag,
  MessageSquare,
  CornerDownLeft,
  AlertCircle,
  Heart,
  FileText,
  Calendar,
} from 'lucide-react';
import { Product, Review } from '../types/pharmacy';
import { formatPrice, toPersianDigits, calculateDiscountPercent } from '../utils/formatters';
import { ModalDialog } from './ModalDialog';

interface ProductDetailModalProps {
  product: Product | null;
  onClose: () => void;
  onAddToCart: (product: Product, quantity: number) => void;
  isWishlisted: boolean;
  onToggleWishlist: (productId: string) => void;
  onOpenPrescription: () => void;
  reviews: Review[];
  onSubmitReview: (productId: string, rating: number, comment: string, name: string) => void;
}

export const ProductDetailModal: React.FC<ProductDetailModalProps> = ({
  product,
  onClose,
  onAddToCart,
  isWishlisted,
  onToggleWishlist,
  onOpenPrescription,
  reviews,
  onSubmitReview,
}) => {
  const [selectedImage, setSelectedImage] = useState<string>('');
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState<'info' | 'instructions' | 'ingredients' | 'reviews'>(
    'info'
  );

  // Review form
  const [newRating, setNewRating] = useState(5);
  const [newComment, setNewComment] = useState('');
  const [newName, setNewName] = useState('');
  const [reviewSuccess, setReviewSuccess] = useState(false);

  useEffect(() => {
    if (product) {
      setSelectedImage(product.image);
      setQuantity(1);
      setActiveTab('info');
      setReviewSuccess(false);
    }
  }, [product]);

  if (!product) return null;

  const gallery =
    product.images && product.images.length > 0
      ? Array.from(new Set([product.image, ...product.images]))
      : [product.image];
  const currentImage = selectedImage || product.image;
  const discountPercent = calculateDiscountPercent(product.price, product.discountPrice);
  const productReviews = reviews.filter((r) => r.productId === product.id && r.isApproved);

  const handleReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim() || !newName.trim()) return;
    onSubmitReview(product.id, newRating, newComment.trim(), newName.trim());
    setReviewSuccess(true);
    setNewComment('');
    setNewName('');
  };

  return (
    <ModalDialog
      isOpen={Boolean(product)}
      onClose={onClose}
      title={product.name}
      subtitle={`${product.brand} · کد انبار: ${product.sku}`}
      maxWidthClass="max-w-4xl"
    >
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
          {/* Gallery Column */}
          <div className="md:col-span-5 space-y-3">
            <div className="relative aspect-square rounded-2xl overflow-hidden bg-slate-50 border border-slate-200/80 flex items-center justify-center p-4">
              <img
                src={currentImage}
                alt={product.name}
                className="w-full h-full object-contain"
              />
              {discountPercent > 0 && (
                <span className="absolute top-3 right-3 bg-rose-500 text-white text-xs font-bold px-2.5 py-0.5 rounded-lg">
                  {toPersianDigits(discountPercent)}٪ تخفیف
                </span>
              )}
              <button
                type="button"
                onClick={() => onToggleWishlist(product.id)}
                aria-label="افزودن به علاقه‌مندی‌ها"
                className={`absolute top-3 left-3 w-9 h-9 rounded-full flex items-center justify-center border transition-colors cursor-pointer ${
                  isWishlisted
                    ? 'bg-rose-50 text-rose-500 border-rose-200'
                    : 'bg-white text-slate-400 hover:text-rose-500 border-slate-200'
                }`}
              >
                <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-rose-500' : ''}`} />
              </button>
            </div>

            {gallery.length > 1 && (
              <div className="flex gap-2 overflow-x-auto pb-1">
                {gallery.map((img, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setSelectedImage(img)}
                    className={`w-16 h-16 rounded-xl border-2 overflow-hidden shrink-0 transition-all cursor-pointer ${
                      currentImage === img
                        ? 'border-teal-600'
                        : 'border-slate-200 opacity-70 hover:opacity-100'
                    }`}
                  >
                    <img src={img} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}

            <div className="p-3.5 bg-teal-50/60 border border-teal-200/80 rounded-2xl flex items-start gap-2.5 text-xs">
              <ShieldCheck className="w-5 h-5 text-teal-700 shrink-0 mt-0.5" />
              <div>
                <div className="font-bold text-teal-950">تضمین اصالت فرآورده دارویی</div>
                <div className="text-teal-800 mt-0.5">
                  شناسه IRC سازمان غذا و دارو:{' '}
                  <span className="font-mono font-bold">{product.ircCode}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Info Column */}
          <div className="md:col-span-7 flex flex-col justify-between space-y-5">
            <div className="space-y-4">
              <div>
                <p className="text-xs text-slate-400 font-sans mb-1" dir="ltr">
                  {product.englishName}
                </p>
                <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600">
                  <span className="inline-flex items-center gap-1 text-amber-500 font-bold">
                    <Star className="w-4 h-4 fill-amber-400" />
                    {toPersianDigits(product.rating)}
                  </span>
                  <span className="text-slate-300">|</span>
                  <span>
                    {toPersianDigits(productReviews.length || product.reviewCount)} دیدگاه
                  </span>
                  <span className="text-slate-300">|</span>
                  <span className="text-teal-700 font-medium">{product.countryOfOrigin}</span>
                </div>
              </div>

              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                {product.shortDescription || product.description}
              </p>

              {product.requiresPrescription && (
                <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl flex items-center justify-between gap-3 text-xs text-amber-900">
                  <div className="flex items-center gap-2">
                    <FileText className="w-4 h-4 text-amber-700 shrink-0" />
                    <span>تحویل این دارو منوط به ثبت یا ارائه نسخه پزشک می‌باشد.</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenPrescription();
                    }}
                    className="bg-amber-600 hover:bg-amber-700 text-white px-3 py-1.5 rounded-lg font-bold shrink-0 cursor-pointer"
                  >
                    ارسال نسخه
                  </button>
                </div>
              )}

              {/* Specs Grid */}
              <div className="grid grid-cols-2 gap-2.5 text-xs">
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/70">
                  <span className="text-slate-400 block text-[11px]">شکل دارویی</span>
                  <strong className="text-slate-800">{product.dosageForm}</strong>
                </div>
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/70">
                  <span className="text-slate-400 block text-[11px]">برند سازنده</span>
                  <strong className="text-slate-800">{product.brand}</strong>
                </div>
                {product.expiryDate && (
                  <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/70">
                    <span className="text-slate-400 block text-[11px]">تاریخ انقضا / گارانتی</span>
                    <strong className="text-slate-800 inline-flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5 text-teal-600" />
                      {product.expiryDate}
                    </strong>
                  </div>
                )}
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/70">
                  <span className="text-slate-400 block text-[11px]">وضعیت انبار</span>
                  <strong
                    className={product.stock > 0 ? 'text-emerald-600' : 'text-rose-600'}
                  >
                    {product.stock > 0
                      ? `موجود (${toPersianDigits(product.stock)} عدد)`
                      : 'ناموجود'}
                  </strong>
                </div>
              </div>
            </div>

            {/* Purchase Box */}
            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200/80 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs text-slate-500">قیمت مصرف‌کننده:</span>
                <div className="text-left">
                  {product.discountPrice ? (
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-slate-400 line-through">
                        {formatPrice(product.price)}
                      </span>
                      <span className="text-lg font-black text-teal-700">
                        {formatPrice(product.discountPrice)}
                      </span>
                    </div>
                  ) : (
                    <span className="text-lg font-black text-slate-900">
                      {formatPrice(product.price)}
                    </span>
                  )}
                </div>
              </div>

              {product.stock > 0 ? (
                <div className="flex items-center gap-3">
                  <div className="inline-flex items-center border border-slate-200 rounded-xl bg-white p-1">
                    <button
                      type="button"
                      onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}
                      aria-label="افزایش تعداد"
                      className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-700 cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                    <span className="w-8 text-center font-bold text-xs">
                      {toPersianDigits(quantity)}
                    </span>
                    <button
                      type="button"
                      onClick={() => setQuantity(Math.max(1, quantity - 1))}
                      aria-label="کاهش تعداد"
                      className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-700 cursor-pointer"
                    >
                      <Minus className="w-4 h-4" />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      onAddToCart(product, quantity);
                      onClose();
                    }}
                    className="flex-1 bg-teal-600 hover:bg-teal-700 text-white py-3 px-4 rounded-xl text-xs font-bold flex items-center justify-center gap-2 shadow-xs transition-colors cursor-pointer"
                  >
                    <ShoppingBag className="w-4 h-4" />
                    <span>
                      افزودن به سبد خرید (
                      {formatPrice((product.discountPrice || product.price) * quantity)})
                    </span>
                  </button>
                </div>
              ) : (
                <div className="text-center p-2.5 bg-slate-200/70 rounded-xl text-xs font-semibold text-slate-500">
                  این فرآورده در حال حاضر ناموجود است
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Accessible Tabs Area */}
        <div className="pt-4 border-t border-slate-200">
          <div
            role="tablist"
            aria-label="اطلاعات تکمیلی محصول"
            className="flex gap-1 overflow-x-auto no-scrollbar border-b border-slate-200"
          >
            {(
              [
                { id: 'info', label: 'معرفی محصول' },
                { id: 'instructions', label: 'نحوه مصرف و هشدارها' },
                { id: 'ingredients', label: 'ترکیبات موثره' },
                { id: 'reviews', label: `دیدگاه‌ها (${toPersianDigits(productReviews.length)})` },
              ] as const
            ).map((tab) => {
              const selected = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setActiveTab(tab.id)}
                  className={`relative px-4 py-2.5 text-xs font-bold whitespace-nowrap transition-colors cursor-pointer ${
                    selected
                      ? 'text-teal-700 after:content-[""] after:absolute after:inset-x-0 after:bottom-0 after:border-b-2 after:border-teal-600'
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div role="tabpanel" className="py-4 text-xs sm:text-sm">
            {activeTab === 'info' && (
              <p className="text-slate-700 leading-relaxed whitespace-pre-line">
                {product.description}
              </p>
            )}

            {activeTab === 'instructions' && (
              <div className="space-y-3">
                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200/80 space-y-1.5">
                  <div className="font-bold text-slate-900">مقدار و روش مصرف پیشنهادی:</div>
                  <p className="text-slate-700 leading-relaxed">{product.usageInstructions}</p>
                </div>
                <div className="p-3.5 bg-amber-50/70 rounded-2xl border border-amber-200/80 flex items-start gap-2 text-xs text-amber-900">
                  <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                  <span>
                    {product.warnings ||
                      'در دوران بارداری و شیردهی یا در صورت مصرف داروهای تخصصی دیگر، پیش از مصرف با دکتر داروساز مشورت فرمایید.'}
                  </span>
                </div>
              </div>
            )}

            {activeTab === 'ingredients' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {product.ingredients.map((ing, i) => (
                  <div
                    key={i}
                    className="flex items-center gap-2 p-3 bg-slate-50 rounded-xl text-xs text-slate-700 border border-slate-200/70"
                  >
                    <CheckCircle2 className="w-4 h-4 text-teal-600 shrink-0" />
                    <span>{ing}</span>
                  </div>
                ))}
              </div>
            )}

            {activeTab === 'reviews' && (
              <div className="space-y-5 text-xs">
                {productReviews.length === 0 ? (
                  <p className="text-center py-4 text-slate-400">
                    هنوز دیدگاهی برای این محصول ثبت نشده است.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {productReviews.map((rev) => (
                      <div
                        key={rev.id}
                        className="p-4 bg-slate-50 rounded-2xl border border-slate-200/80 space-y-2"
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <strong className="text-slate-800">{rev.userName}</strong>
                            {rev.purchaseVerified && (
                              <span className="text-[10px] text-teal-700 bg-teal-50 border border-teal-200 px-2 py-0.5 rounded-full">
                                خریدار
                              </span>
                            )}
                          </div>
                          <span className="inline-flex items-center gap-1 text-amber-500 font-bold">
                            <Star className="w-3.5 h-3.5 fill-amber-400" />
                            {toPersianDigits(rev.rating)}
                          </span>
                        </div>
                        <p className="text-slate-700 leading-relaxed">{rev.comment}</p>
                        {rev.adminReply && (
                          <div className="p-3 bg-white rounded-xl border border-teal-200 space-y-1">
                            <div className="font-bold text-teal-800 flex items-center gap-1 text-[11px]">
                              <CornerDownLeft className="w-3.5 h-3.5" />
                              <span>پاسخ دکتر داروساز:</span>
                            </div>
                            <p className="text-slate-600 leading-relaxed">{rev.adminReply}</p>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}

                <form
                  onSubmit={handleReviewSubmit}
                  className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-3"
                >
                  <div className="font-bold text-slate-800 flex items-center gap-1.5">
                    <MessageSquare className="w-4 h-4 text-teal-600" />
                    <span>ثبت دیدگاه یا پرسش از داروساز</span>
                  </div>

                  {reviewSuccess && (
                    <div
                      role="status"
                      className="p-2.5 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl font-medium"
                    >
                      دیدگاه شما ثبت شد و پس از بررسی داروساز نمایش داده می‌شود.
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label htmlFor="rev-name" className="block font-semibold text-slate-700 mb-1">
                        نام و نام خانوادگی *
                      </label>
                      <input
                        id="rev-name"
                        type="text"
                        required
                        autoComplete="name"
                        value={newName}
                        onChange={(e) => setNewName(e.target.value)}
                        className="w-full bg-white border border-slate-200 rounded-xl p-2.5 focus:outline-none focus:border-teal-600"
                      />
                    </div>
                    <div>
                      <label htmlFor="rev-rate" className="block font-semibold text-slate-700 mb-1">
                        امتیاز
                      </label>
                      <select
                        id="rev-rate"
                        value={newRating}
                        onChange={(e) => setNewRating(Number(e.target.value))}
                        className="w-full bg-white border border-slate-200 rounded-xl p-2.5 focus:outline-none focus:border-teal-600"
                      >
                        <option value={5}>۵ ستاره (عالی)</option>
                        <option value={4}>۴ ستاره (خوب)</option>
                        <option value={3}>۳ ستاره (متوسط)</option>
                        <option value={2}>۲ ستاره (ضعیف)</option>
                        <option value={1}>۱ ستاره (بسیار ضعیف)</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label htmlFor="rev-body" className="block font-semibold text-slate-700 mb-1">
                      متن پرسش یا تجربه مصرف *
                    </label>
                    <textarea
                      id="rev-body"
                      rows={3}
                      required
                      value={newComment}
                      onChange={(e) => setNewComment(e.target.value)}
                      className="w-full bg-white border border-slate-200 rounded-xl p-2.5 focus:outline-none focus:border-teal-600"
                    />
                  </div>

                  <button
                    type="submit"
                    className="bg-teal-600 hover:bg-teal-700 text-white px-4 py-2 rounded-xl font-bold cursor-pointer"
                  >
                    ثبت دیدگاه
                  </button>
                </form>
              </div>
            )}
          </div>
        </div>
      </div>
    </ModalDialog>
  );
};
