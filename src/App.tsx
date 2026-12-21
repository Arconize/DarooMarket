import React, { useEffect, useMemo, useState } from 'react';
import {
  ShieldCheck,
  Truck,
  PhoneCall,
  FileText,
  ArrowUpDown,
  CheckCircle2,
  Flame,
  Award,
  Search,
  Sparkles,
  PackageSearch,
  ChevronLeft,
} from 'lucide-react';
import {
  Product,
  ProductCategory,
  CartItem,
  Order,
  Review,
  PrescriptionRequest,
  UserSession,
  Coupon,
  StoreSettings,
} from './types/pharmacy';
import {
  INITIAL_PRODUCTS,
  INITIAL_ORDERS,
  INITIAL_REVIEWS,
  INITIAL_PRESCRIPTIONS,
  INITIAL_COUPONS,
  INITIAL_STORE_SETTINGS,
  CATEGORIES_CONFIG,
} from './data/mockData';
import { Header } from './components/Header';
import { ProductCard } from './components/ProductCard';
import { ProductDetailModal } from './components/ProductDetailModal';
import { CartDrawer } from './components/CartDrawer';
import { CheckoutModal } from './components/CheckoutModal';
import { PrescriptionUploadModal } from './components/PrescriptionUploadModal';
import { OrderTrackingModal } from './components/OrderTrackingModal';
import { OtpAuthModal } from './components/OtpAuthModal';
import { AdminPanel } from './components/AdminPanel';
import { Footer } from './components/Footer';
import { formatPrice, toPersianDigits, calculateDiscountPercent } from './utils/formatters';

function loadStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [products, setProducts] = useState<Product[]>(() =>
    loadStorage('pharmacy_products', INITIAL_PRODUCTS)
  );
  const [cart, setCart] = useState<CartItem[]>(() => loadStorage('pharmacy_cart', []));
  const [orders, setOrders] = useState<Order[]>(() =>
    loadStorage('pharmacy_orders', INITIAL_ORDERS)
  );
  const [reviews, setReviews] = useState<Review[]>(() =>
    loadStorage('pharmacy_reviews', INITIAL_REVIEWS)
  );
  const [prescriptions, setPrescriptions] = useState<PrescriptionRequest[]>(() => {
    const loaded = loadStorage<PrescriptionRequest[]>(
      'pharmacy_prescriptions',
      INITIAL_PRESCRIPTIONS
    );
    return loaded.map((p, idx) => ({
      ...p,
      trackingCode: p.trackingCode || `RX-${480000 + idx}`,
    }));
  });
  const [coupons, setCoupons] = useState<Coupon[]>(() =>
    loadStorage('pharmacy_coupons', INITIAL_COUPONS)
  );
  const [settings, setSettings] = useState<StoreSettings>(() =>
    loadStorage('pharmacy_settings', INITIAL_STORE_SETTINGS)
  );
  const [wishlist, setWishlist] = useState<string[]>(() => loadStorage('pharmacy_wishlist', []));
  const [user, setUser] = useState<UserSession | null>(() =>
    loadStorage('pharmacy_user', null)
  );

  // View Mode
  const [isAdminView, setIsAdminView] = useState(false);

  // Modals
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [isPrescriptionOpen, setIsPrescriptionOpen] = useState(false);
  const [isTrackingOpen, setIsTrackingOpen] = useState(false);
  const [isAuthOpen, setIsAuthOpen] = useState(false);

  // Storefront Filters
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [onlyInStock, setOnlyInStock] = useState(false);
  const [onlySpecialOffers, setOnlySpecialOffers] = useState(false);
  const [onlyWishlist, setOnlyWishlist] = useState(false);
  const [sortBy, setSortBy] = useState<'popular' | 'cheap' | 'expensive' | 'rating'>('popular');

  // Toast
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((curr) => (curr === msg ? null : curr));
    }, 3200);
  };

  // Persist to localStorage safely
  useEffect(() => {
    try {
      localStorage.setItem('pharmacy_products', JSON.stringify(products));
    } catch {
      showToast('فضای ذخیره‌سازی مرورگر پر شده است؛ لطفاً تصاویر سبک‌تر انتخاب کنید.');
    }
  }, [products]);

  useEffect(() => {
    localStorage.setItem('pharmacy_cart', JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    localStorage.setItem('pharmacy_orders', JSON.stringify(orders));
  }, [orders]);

  useEffect(() => {
    localStorage.setItem('pharmacy_reviews', JSON.stringify(reviews));
  }, [reviews]);

  useEffect(() => {
    localStorage.setItem('pharmacy_prescriptions', JSON.stringify(prescriptions));
  }, [prescriptions]);

  useEffect(() => {
    localStorage.setItem('pharmacy_coupons', JSON.stringify(coupons));
  }, [coupons]);

  useEffect(() => {
    localStorage.setItem('pharmacy_settings', JSON.stringify(settings));
  }, [settings]);

  useEffect(() => {
    localStorage.setItem('pharmacy_wishlist', JSON.stringify(wishlist));
  }, [wishlist]);

  useEffect(() => {
    if (user) {
      localStorage.setItem('pharmacy_user', JSON.stringify(user));
    } else {
      localStorage.removeItem('pharmacy_user');
    }
  }, [user]);

  // Keep cart items synchronized if admin edits product price/image/stock or deletes a product
  useEffect(() => {
    setCart((prev) =>
      prev
        .map((item) => {
          const fresh = products.find((p) => p.id === item.product.id);
          if (!fresh || fresh.isActive === false || fresh.stock <= 0) return null;
          return {
            product: fresh,
            quantity: Math.min(item.quantity, fresh.stock),
          };
        })
        .filter(Boolean) as CartItem[]
    );
  }, [products]);

  // Cart Handlers
  const handleAddToCart = (product: Product, quantity = 1, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    if (product.stock <= 0) return;

    setCart((prev) => {
      const existing = prev.find((item) => item.product.id === product.id);
      if (existing) {
        return prev.map((item) =>
          item.product.id === product.id
            ? { ...item, quantity: Math.min(product.stock, item.quantity + quantity) }
            : item
        );
      }
      return [...prev, { product, quantity: Math.min(product.stock, quantity) }];
    });

    showToast(`«${product.name}» به سبد خرید اضافه شد.`);
  };

  const handleUpdateCartQuantity = (productId: string, delta: number, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setCart((prev) =>
      prev
        .map((item) => {
          if (item.product.id === productId) {
            const nextQty = item.quantity + delta;
            return nextQty > 0
              ? { ...item, quantity: Math.min(item.product.stock, nextQty) }
              : null;
          }
          return item;
        })
        .filter(Boolean) as CartItem[]
    );
  };

  const handleToggleWishlist = (productId: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setWishlist((prev) =>
      prev.includes(productId) ? prev.filter((id) => id !== productId) : [...prev, productId]
    );
  };

  // Order creation: deduct stock & increment coupon usage
  const handleOrderCreated = (newOrder: Order) => {
    setOrders((prev) => [newOrder, ...prev]);
    setProducts((prev) =>
      prev.map((prod) => {
        const bought = newOrder.items.find((i) => i.productId === prod.id);
        if (!bought) return prod;
        return { ...prod, stock: Math.max(0, prod.stock - bought.quantity) };
      })
    );
    if (newOrder.couponCode) {
      setCoupons((prev) =>
        prev.map((c) =>
          c.code.toUpperCase() === newOrder.couponCode?.toUpperCase()
            ? { ...c, usedCount: c.usedCount + 1 }
            : c
        )
      );
    }
    showToast(`سفارش ${newOrder.orderNumber} با موفقیت ثبت شد.`);
  };

  // Admin Product CRUD
  const handleAddProduct = (newProd: Product) => {
    setProducts((prev) => [newProd, ...prev]);
    showToast(`محصول «${newProd.name}» به فروشگاه اضافه شد.`);
  };

  const handleUpdateProduct = (updated: Product) => {
    setProducts((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
    showToast(`تغییرات «${updated.name}» ذخیره شد.`);
  };

  const handleDeleteProduct = (productId: string) => {
    setProducts((prev) => prev.filter((p) => p.id !== productId));
    showToast('محصول از انبار داروخانه حذف شد.');
  };

  // Admin Order Update (restores stock if transitioning to 'canceled')
  const handleUpdateOrder = (
    orderId: string,
    updates: Partial<Pick<Order, 'status' | 'shippingTrackingCode' | 'adminNotes'>>
  ) => {
    const target = orders.find((o) => o.id === orderId);
    if (target && updates.status === 'canceled' && target.status !== 'canceled') {
      setProducts((prev) =>
        prev.map((prod) => {
          const item = target.items.find((i) => i.productId === prod.id);
          return item ? { ...prod, stock: prod.stock + item.quantity } : prod;
        })
      );
    }

    setOrders((prev) =>
      prev.map((ord) => (ord.id === orderId ? { ...ord, ...updates } : ord))
    );
    showToast('اطلاعات سفارش بروزرسانی شد.');
  };

  // Admin Review Handlers
  const handleApproveReview = (reviewId: string, approved: boolean) => {
    setReviews((prev) =>
      prev.map((r) => (r.id === reviewId ? { ...r, isApproved: approved } : r))
    );
    showToast(approved ? 'دیدگاه تایید و در صفحه محصول منتشر شد.' : 'نمایش دیدگاه متوقف شد.');
  };

  const handleDeleteReview = (reviewId: string) => {
    setReviews((prev) => prev.filter((r) => r.id !== reviewId));
    showToast('دیدگاه حذف شد.');
  };

  const handleReplyReview = (reviewId: string, reply: string) => {
    setReviews((prev) =>
      prev.map((r) => (r.id === reviewId ? { ...r, adminReply: reply } : r))
    );
    showToast('پاسخ داروساز ذخیره شد.');
  };

  // Admin Prescription Handler
  const handleUpdatePrescription = (
    presId: string,
    updates: Partial<Pick<PrescriptionRequest, 'status' | 'pharmacistNotes' | 'estimatedPrice'>>
  ) => {
    setPrescriptions((prev) =>
      prev.map((p) => (p.id === presId ? { ...p, ...updates } : p))
    );
    showToast('نتیجه بررسی نسخه ثبت شد.');
  };

  // Admin Coupon Handlers
  const handleAddCoupon = (cpn: Coupon) => {
    setCoupons((prev) => [cpn, ...prev]);
    showToast(`کد تخفیف ${cpn.code} ایجاد شد.`);
  };

  const handleToggleCoupon = (couponId: string) => {
    setCoupons((prev) =>
      prev.map((c) => (c.id === couponId ? { ...c, isActive: !c.isActive } : c))
    );
  };

  const handleDeleteCoupon = (couponId: string) => {
    setCoupons((prev) => prev.filter((c) => c.id !== couponId));
    showToast('کد تخفیف حذف شد.');
  };

  // Storefront visible products
  const visibleProducts = useMemo(
    () => products.filter((p) => p.isActive !== false),
    [products]
  );

  const displayProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return visibleProducts
      .filter((p) => {
        const matchCategory = activeCategory === 'all' || p.category === activeCategory;
        const matchSearch =
          !q ||
          p.name.toLowerCase().includes(q) ||
          p.englishName.toLowerCase().includes(q) ||
          p.brand.toLowerCase().includes(q) ||
          p.ircCode.includes(q);
        const matchStock = !onlyInStock || p.stock > 0;
        const matchSpecial =
          !onlySpecialOffers || Boolean(p.discountPrice && p.discountPrice < p.price);
        const matchWish = !onlyWishlist || wishlist.includes(p.id);
        return matchCategory && matchSearch && matchStock && matchSpecial && matchWish;
      })
      .sort((a, b) => {
        if (sortBy === 'cheap') {
          return (a.discountPrice || a.price) - (b.discountPrice || b.price);
        }
        if (sortBy === 'expensive') {
          return (b.discountPrice || b.price) - (a.discountPrice || a.price);
        }
        if (sortBy === 'rating') {
          return b.rating - a.rating;
        }
        return (b.reviewCount || 0) - (a.reviewCount || 0);
      });
  }, [
    visibleProducts,
    activeCategory,
    searchQuery,
    onlyInStock,
    onlySpecialOffers,
    onlyWishlist,
    wishlist,
    sortBy,
  ]);

  const specialOffers = useMemo(
    () =>
      visibleProducts.filter(
        (p) => (p.isSpecialOffer || (p.discountPrice && p.discountPrice < p.price)) && p.stock > 0
      ),
    [visibleProducts]
  );

  const spotlightProduct = specialOffers[0] || visibleProducts[0] || null;
  const cartQuantityMap = useMemo(() => {
    const map = new Map<string, number>();
    cart.forEach((item) => map.set(item.product.id, item.quantity));
    return map;
  }, [cart]);

  const pendingAdminActions = useMemo(() => {
    const pendingOrd = orders.filter((o) => o.status === 'paid' || o.status === 'preparing').length;
    const pendingRx = prescriptions.filter((p) => p.status === 'pending_review').length;
    const pendingRev = reviews.filter((r) => !r.isApproved).length;
    return pendingOrd + pendingRx + pendingRev;
  }, [orders, prescriptions, reviews]);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900" dir="rtl">
      {/* Subtle Live Toast */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 left-5 z-50 bg-slate-900 text-white px-4 py-3 rounded-2xl shadow-xl flex items-center gap-2 text-xs font-semibold border border-slate-700"
        >
          <CheckCircle2 className="w-4 h-4 text-teal-400 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Header */}
      <Header
        settings={settings}
        cartCount={cart.reduce((s, i) => s + i.quantity, 0)}
        wishlistCount={wishlist.length}
        onlyWishlist={onlyWishlist}
        onToggleWishlistFilter={() => {
          setOnlyWishlist((w) => !w);
          if (isAdminView) setIsAdminView(false);
          document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' });
        }}
        onOpenCart={() => setIsCartOpen(true)}
        onOpenPrescription={() => setIsPrescriptionOpen(true)}
        onOpenTracking={() => setIsTrackingOpen(true)}
        onOpenAuth={() => setIsAuthOpen(true)}
        user={user}
        activeCategory={activeCategory}
        onSelectCategory={(catId) => {
          setActiveCategory(catId);
          setOnlyWishlist(false);
          if (isAdminView) setIsAdminView(false);
        }}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        products={visibleProducts}
        onSelectProduct={(p) => setSelectedProduct(p)}
        isAdminView={isAdminView}
        onToggleAdminView={() => setIsAdminView((v) => !v)}
        pendingAdminActions={pendingAdminActions}
      />

      {isAdminView ? (
        <main className="flex-1">
          <AdminPanel
            products={products}
            onAddProduct={handleAddProduct}
            onUpdateProduct={handleUpdateProduct}
            onDeleteProduct={handleDeleteProduct}
            orders={orders}
            onUpdateOrder={handleUpdateOrder}
            reviews={reviews}
            onApproveReview={handleApproveReview}
            onDeleteReview={handleDeleteReview}
            onReplyReview={handleReplyReview}
            prescriptions={prescriptions}
            onUpdatePrescription={handleUpdatePrescription}
            coupons={coupons}
            onAddCoupon={handleAddCoupon}
            onToggleCoupon={handleToggleCoupon}
            onDeleteCoupon={handleDeleteCoupon}
            settings={settings}
            onUpdateSettings={(next) => {
              setSettings(next);
              showToast('تنظیمات داروخانه ذخیره شد.');
            }}
            onImportBackup={(data) => {
              if (data.products) setProducts(data.products);
              if (data.orders) setOrders(data.orders);
              if (data.reviews) setReviews(data.reviews);
              if (data.prescriptions) setPrescriptions(data.prescriptions);
              if (data.coupons) setCoupons(data.coupons);
              if (data.settings) setSettings(data.settings);
              showToast('اطلاعات داروخانه از فایل پشتیبان بازیابی شد.');
            }}
            onResetDemoData={() => {
              setProducts(INITIAL_PRODUCTS);
              setOrders(INITIAL_ORDERS);
              setReviews(INITIAL_REVIEWS);
              setPrescriptions(INITIAL_PRESCRIPTIONS);
              setCoupons(INITIAL_COUPONS);
              setSettings(INITIAL_STORE_SETTINGS);
              setCart([]);
              showToast('اطلاعات فروشگاه به حالت پیش‌فرض بازنشانی شد.');
            }}
            onSwitchToStore={() => setIsAdminView(false)}
          />
        </main>
      ) : (
        <main className="flex-1 pb-16">
          {/* Clean, Calm Modern Clinical Hero */}
          <section className="bg-gradient-to-b from-teal-50/80 via-white to-slate-50 border-b border-slate-200/70 py-8 sm:py-12 px-4">
            <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-7 space-y-4">
                <div className="inline-flex items-center gap-2 bg-white border border-teal-200/80 text-teal-800 px-3 py-1 rounded-full text-xs font-semibold shadow-2xs">
                  <ShieldCheck className="w-4 h-4 text-teal-600" />
                  <span>داروخانه رسمی با نظارت مستقیم دکتر داروساز و استعلام کد IRC</span>
                </div>

                <h1 className="text-2xl sm:text-4xl font-black leading-tight text-slate-900">
                  سفارش آنلاین مکمل، محصولات مراقبتی و داروهای بدون نسخه
                </h1>

                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed max-w-2xl">
                  تمامی اقلام مستقیماً از قفسه داروخانه با تاریخ انقضای معتبر، برچسب اصالت سازمان
                  غذا و دارو و بسته‌بندی ایمن ارسال می‌شوند. امکان ثبت نسخه الکترونیک تامین اجتماعی
                  و سلامت نیز فراهم است.
                </p>

                <div className="flex flex-wrap items-center gap-2.5 pt-1">
                  <button
                    type="button"
                    onClick={() =>
                      document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' })
                    }
                    className="bg-teal-600 hover:bg-teal-700 text-white font-bold px-5 py-3 rounded-xl text-xs shadow-sm transition-colors cursor-pointer inline-flex items-center gap-1.5"
                  >
                    <span>مشاهده محصولات داروخانه</span>
                    <ChevronLeft className="w-4 h-4" />
                  </button>

                  <button
                    type="button"
                    onClick={() => setIsPrescriptionOpen(true)}
                    className="bg-white hover:bg-slate-50 text-slate-800 border border-slate-200 font-bold px-5 py-3 rounded-xl text-xs inline-flex items-center gap-2 transition-colors cursor-pointer shadow-2xs"
                  >
                    <FileText className="w-4 h-4 text-teal-600" />
                    <span>ارسال نسخه پزشک</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setIsTrackingOpen(true)}
                    className="bg-white hover:bg-slate-50 text-slate-600 border border-slate-200 font-semibold px-4 py-3 rounded-xl text-xs inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <PackageSearch className="w-4 h-4 text-slate-500" />
                    <span>پیگیری سفارش</span>
                  </button>
                </div>
              </div>

              {/* Clean Spotlight Card */}
              {spotlightProduct && (
                <div className="lg:col-span-5">
                  <div
                    onClick={() => setSelectedProduct(spotlightProduct)}
                    className="bg-white rounded-3xl border border-slate-200/90 p-5 shadow-md shadow-slate-200/50 hover:border-teal-300 transition-all cursor-pointer"
                  >
                    <div className="flex items-center justify-between text-xs mb-3">
                      <span className="inline-flex items-center gap-1.5 font-bold text-teal-700">
                        <Sparkles className="w-4 h-4" />
                        <span>پیشنهاد منتخب داروساز</span>
                      </span>
                      {calculateDiscountPercent(
                        spotlightProduct.price,
                        spotlightProduct.discountPrice
                      ) > 0 && (
                        <span className="bg-rose-50 text-rose-600 border border-rose-200 font-bold px-2.5 py-0.5 rounded-full text-[11px]">
                          {toPersianDigits(
                            calculateDiscountPercent(
                              spotlightProduct.price,
                              spotlightProduct.discountPrice
                            )
                          )}
                          ٪ تخفیف ویژه
                        </span>
                      )}
                    </div>

                    <div className="flex gap-4 items-center">
                      <img
                        src={spotlightProduct.image}
                        alt={spotlightProduct.name}
                        className="w-24 h-24 rounded-2xl object-cover border border-slate-100 shrink-0 bg-slate-50"
                      />
                      <div className="space-y-1.5 min-w-0">
                        <span className="text-[11px] text-teal-700 font-semibold block">
                          {spotlightProduct.brand}
                        </span>
                        <h2 className="font-extrabold text-sm text-slate-900 line-clamp-2">
                          {spotlightProduct.name}
                        </h2>
                        <div className="flex items-center gap-2 pt-0.5">
                          {spotlightProduct.discountPrice && (
                            <span className="text-xs text-slate-400 line-through">
                              {formatPrice(spotlightProduct.price)}
                            </span>
                          )}
                          <span className="text-sm font-black text-teal-700">
                            {formatPrice(
                              spotlightProduct.discountPrice || spotlightProduct.price
                            )}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </section>

          {/* 4 Clinical Trust Pillars */}
          <section className="max-w-7xl mx-auto px-4 mt-6">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
              <div className="bg-white p-3.5 rounded-2xl border border-slate-200/80 flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-teal-50 text-teal-700 flex items-center justify-center shrink-0">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-xs text-slate-900">ضمانت اصالت تی‌تک</h3>
                  <p className="text-[11px] text-slate-500">کد رسمی سازمان غذا و دارو</p>
                </div>
              </div>

              <div className="bg-white p-3.5 rounded-2xl border border-slate-200/80 flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-sky-50 text-sky-700 flex items-center justify-center shrink-0">
                  <Truck className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-xs text-slate-900">ارسال سریع و ایمن</h3>
                  <p className="text-[11px] text-slate-500">پیک فوری تهران و پست سراسری</p>
                </div>
              </div>

              <div className="bg-white p-3.5 rounded-2xl border border-slate-200/80 flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0">
                  <PhoneCall className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-xs text-slate-900">مشاوره رایگان دارویی</h3>
                  <p className="text-[11px] text-slate-500">پاسخگویی مستقیم دکتر داروساز</p>
                </div>
              </div>

              <div className="bg-white p-3.5 rounded-2xl border border-slate-200/80 flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center shrink-0">
                  <Award className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-xs text-slate-900">پذیرش نسخه بیمه</h3>
                  <p className="text-[11px] text-slate-500">تامین اجتماعی و بیمه سلامت</p>
                </div>
              </div>
            </div>
          </section>

          {/* Special Offers Strip (shown when viewing 'all' without active search) */}
          {specialOffers.length > 0 &&
            activeCategory === 'all' &&
            !searchQuery.trim() &&
            !onlyWishlist && (
              <section className="max-w-7xl mx-auto px-4 mt-10">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-xl bg-rose-50 text-rose-600 border border-rose-200/70 flex items-center justify-center">
                      <Flame className="w-4 h-4" />
                    </div>
                    <div>
                      <h2 className="text-sm sm:text-base font-extrabold text-slate-900">
                        تخفیف‌های منتخب داروخانه
                      </h2>
                      <p className="text-[11px] text-slate-500">
                        مکمل‌ها و محصولات مراقبتی با قیمت ویژه
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setOnlySpecialOffers(true);
                      document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' });
                    }}
                    className="text-xs font-bold text-teal-700 hover:text-teal-800 cursor-pointer"
                  >
                    مشاهده همه تخفیف‌ها ←
                  </button>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3.5 sm:gap-4">
                  {specialOffers.slice(0, 4).map((product) => (
                    <ProductCard
                      key={product.id}
                      product={product}
                      cartQuantity={cartQuantityMap.get(product.id) || 0}
                      isWishlisted={wishlist.includes(product.id)}
                      onToggleWishlist={handleToggleWishlist}
                      onSelect={(p) => setSelectedProduct(p)}
                      onAddToCart={(p, e) => handleAddToCart(p, 1, e)}
                      onUpdateCartQuantity={handleUpdateCartQuantity}
                    />
                  ))}
                </div>
              </section>
            )}

          {/* Main Product Catalog */}
          <section id="catalog" className="max-w-7xl mx-auto px-4 mt-10 space-y-5">
            <div className="bg-white rounded-2xl border border-slate-200/80 p-4 sm:p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-sm sm:text-base font-extrabold text-slate-900">
                    {onlyWishlist
                      ? 'محصولات منتخب من (علاقه‌مندی‌ها)'
                      : activeCategory === 'all'
                      ? 'کاتالوگ محصولات داروخانه'
                      : CATEGORIES_CONFIG.find((c) => c.id === activeCategory)?.name ||
                        'محصولات داروخانه'}
                  </h2>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    نمایش {toPersianDigits(displayProducts.length)} کالا
                    {searchQuery.trim() ? ` برای جستجوی «${searchQuery}»` : ''}
                  </p>
                </div>

                {/* Clean Filter Controls */}
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <label className="inline-flex items-center gap-1.5 bg-slate-50 hover:bg-slate-100 px-3 py-2 rounded-xl border border-slate-200/80 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={onlyInStock}
                      onChange={(e) => setOnlyInStock(e.target.checked)}
                    />
                    <span className="font-medium text-slate-700">فقط موجود</span>
                  </label>

                  <label className="inline-flex items-center gap-1.5 bg-slate-50 hover:bg-slate-100 px-3 py-2 rounded-xl border border-slate-200/80 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={onlySpecialOffers}
                      onChange={(e) => setOnlySpecialOffers(e.target.checked)}
                    />
                    <span className="font-medium text-slate-700">تخفیف‌دار</span>
                  </label>

                  <div className="inline-flex items-center gap-1.5 bg-slate-50 border border-slate-200/80 px-3 py-1.5 rounded-xl">
                    <ArrowUpDown className="w-3.5 h-3.5 text-slate-400" />
                    <select
                      aria-label="مرتب‌سازی محصولات"
                      value={sortBy}
                      onChange={(e) => setSortBy(e.target.value as any)}
                      className="bg-transparent text-xs font-semibold text-slate-700 focus:outline-none cursor-pointer"
                    >
                      <option value="popular">پرفروش‌ترین</option>
                      <option value="cheap">ارزان‌ترین</option>
                      <option value="expensive">گران‌ترین</option>
                      <option value="rating">بیشترین امتیاز</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Category Filter Chips */}
              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pt-3 border-t border-slate-100">
                {CATEGORIES_CONFIG.map((cat) => {
                  const isSelected = activeCategory === cat.id && !onlyWishlist;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => {
                        setActiveCategory(cat.id);
                        setOnlyWishlist(false);
                      }}
                      className={`px-3 py-1.5 rounded-xl text-xs whitespace-nowrap transition-colors cursor-pointer ${
                        isSelected
                          ? 'bg-teal-600 text-white font-bold'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200 font-medium'
                      }`}
                    >
                      {cat.name}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Catalog Grid */}
            {displayProducts.length === 0 ? (
              <div className="bg-white rounded-2xl border border-slate-200/80 p-12 text-center space-y-3">
                <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
                  <Search className="w-6 h-6" />
                </div>
                <h3 className="font-bold text-sm text-slate-800">محصولی با این فیلتر یافت نشد</h3>
                <p className="text-xs text-slate-500 max-w-sm mx-auto">
                  عبارت جستجو یا فیلترهای انتخابی را تغییر دهید تا همه اقلام داروخانه نمایش داده
                  شوند.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setActiveCategory('all');
                    setSearchQuery('');
                    setOnlyInStock(false);
                    setOnlySpecialOffers(false);
                    setOnlyWishlist(false);
                  }}
                  className="px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white rounded-xl text-xs font-bold cursor-pointer"
                >
                  نمایش همه محصولات
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3.5 sm:gap-4">
                {displayProducts.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    cartQuantity={cartQuantityMap.get(product.id) || 0}
                    isWishlisted={wishlist.includes(product.id)}
                    onToggleWishlist={handleToggleWishlist}
                    onSelect={(p) => setSelectedProduct(p)}
                    onAddToCart={(p, e) => handleAddToCart(p, 1, e)}
                    onUpdateCartQuantity={handleUpdateCartQuantity}
                  />
                ))}
              </div>
            )}
          </section>

          {/* Clean Clinical Prescription Banner */}
          <section className="max-w-7xl mx-auto px-4 mt-12">
            <div className="bg-teal-900 rounded-3xl p-6 sm:p-8 text-white flex flex-wrap items-center justify-between gap-6">
              <div className="space-y-2 max-w-xl">
                <span className="inline-flex items-center gap-1.5 bg-white/10 text-teal-200 px-3 py-1 rounded-full text-xs font-semibold">
                  <FileText className="w-3.5 h-3.5" />
                  <span>خدمات آنلاین نسخه الکترونیک و کاغذی</span>
                </span>
                <h2 className="text-lg sm:text-2xl font-black">
                  نسخه پزشک دارید؟ آنلاین ثبت کنید و درب منزل تحویل بگیرید
                </h2>
                <p className="text-xs sm:text-sm text-teal-100/90 leading-relaxed">
                  کد رهگیری نسخه الکترونیک یا تصویر نسخه کاغذی خود را ارسال کنید تا دکتر داروساز پس
                  از استعلام بیمه، سهم قابل پرداخت را در سامانه ثبت نماید.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setIsPrescriptionOpen(true)}
                className="bg-white hover:bg-teal-50 text-teal-950 font-extrabold px-6 py-3.5 rounded-xl text-xs shadow-sm transition-colors cursor-pointer whitespace-nowrap"
              >
                ثبت آنلاین نسخه پزشک
              </button>
            </div>
          </section>
        </main>
      )}

      {/* Modals & Drawers */}
      <ProductDetailModal
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
        onAddToCart={handleAddToCart}
        isWishlisted={selectedProduct ? wishlist.includes(selectedProduct.id) : false}
        onToggleWishlist={(id) => handleToggleWishlist(id)}
        onOpenPrescription={() => setIsPrescriptionOpen(true)}
        reviews={reviews}
        onSubmitReview={(productId, rating, comment, name) => {
          const newRev: Review = {
            id: `rev-${Date.now()}`,
            productId,
            userName: name,
            userPhoneMasked: '۰۹۱۲***۰۰۰۰',
            rating,
            comment,
            date: 'لحظاتی پیش',
            isApproved: false,
            purchaseVerified: Boolean(user),
          };
          setReviews((prev) => [newRev, ...prev]);
          showToast('دیدگاه شما ثبت شد و پس از تایید داروساز منتشر می‌شود.');
        }}
      />

      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cart={cart}
        freeShippingThreshold={settings.freeShippingThreshold}
        onUpdateQuantity={(id, delta) => handleUpdateCartQuantity(id, delta)}
        onClearCart={() => setCart([])}
        onProceedToCheckout={() => setIsCheckoutOpen(true)}
      />

      <CheckoutModal
        isOpen={isCheckoutOpen}
        onClose={() => setIsCheckoutOpen(false)}
        cart={cart}
        coupons={coupons}
        freeShippingThreshold={settings.freeShippingThreshold}
        user={user}
        onOrderCreated={handleOrderCreated}
        onClearCart={() => setCart([])}
        onOpenTracking={() => setIsTrackingOpen(true)}
      />

      <PrescriptionUploadModal
        isOpen={isPrescriptionOpen}
        onClose={() => setIsPrescriptionOpen(false)}
        onSubmitPrescription={(pres) => {
          setPrescriptions((prev) => [pres, ...prev]);
          showToast(`نسخه ${pres.trackingCode} با موفقیت ثبت شد.`);
        }}
        onOpenTracking={() => setIsTrackingOpen(true)}
      />

      <OrderTrackingModal
        isOpen={isTrackingOpen}
        onClose={() => setIsTrackingOpen(false)}
        orders={orders}
        prescriptions={prescriptions}
      />

      <OtpAuthModal
        isOpen={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
        currentUser={user}
        onLoginSuccess={(loggedUser) => {
          setUser(loggedUser);
          showToast(`خوش آمدید، ${loggedUser.name}`);
        }}
        onLogout={() => {
          setUser(null);
          showToast('از حساب کاربری خارج شدید.');
        }}
        onOpenTracking={() => setIsTrackingOpen(true)}
        onSwitchToAdmin={() => setIsAdminView(true)}
      />

      <Footer
        settings={settings}
        onOpenPrescription={() => setIsPrescriptionOpen(true)}
        onOpenTracking={() => setIsTrackingOpen(true)}
        onSelectCategory={(cat: ProductCategory | 'all') => {
          setActiveCategory(cat);
          setOnlyWishlist(false);
          if (isAdminView) setIsAdminView(false);
        }}
      />
    </div>
  );
}
