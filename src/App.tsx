import React, { Suspense, lazy, useEffect, useMemo, useState } from 'react';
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
  ChevronRight,
  Pill,
  HeartPulse,
  Dumbbell,
  Stethoscope,
  Baby,
  Copy,
  Check,
  Clock,
  ShoppingBag,
  ChevronDown,
  Activity,
  Zap,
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
import { Footer } from './components/Footer';
import { formatPrice, toPersianDigits, calculateDiscountPercent } from './utils/formatters';
import { useColorScheme } from './utils/theme';

const AdminPanel = lazy(() =>
  import('./components/AdminPanel').then((m) => ({ default: m.AdminPanel }))
);

function loadStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

const VISUAL_CATEGORIES: {
  id: ProductCategory;
  title: string;
  subtitle: string;
  icon: React.ReactNode;
  gradient: string;
}[] = [
  {
    id: 'supplements',
    title: 'مکمل و ویتامین',
    subtitle: 'تقویت ایمنی و انرژی',
    icon: <Pill className="w-5 h-5" />,
    gradient: 'from-teal-500 to-emerald-600 shadow-teal-500/25',
  },
  {
    id: 'skin-hair',
    title: 'پوست، مو و زیبایی',
    subtitle: 'ضدآفتاب، سرم و ضدریزش',
    icon: <Sparkles className="w-5 h-5" />,
    gradient: 'from-rose-500 to-pink-600 shadow-rose-500/25',
  },
  {
    id: 'sports',
    title: 'مکمل ورزشی',
    subtitle: 'پروتئین وی و آمینواسید',
    icon: <Dumbbell className="w-5 h-5" />,
    gradient: 'from-indigo-500 to-violet-600 shadow-indigo-500/25',
  },
  {
    id: 'otc-medicines',
    title: 'داروهای بدون نسخه',
    subtitle: 'سرماخوردگی و تسکین درد',
    icon: <HeartPulse className="w-5 h-5" />,
    gradient: 'from-amber-500 to-orange-600 shadow-amber-500/25',
  },
  {
    id: 'medical-devices',
    title: 'تجهیزات پزشکی',
    subtitle: 'فشارسنج و پایش خانگی',
    icon: <Stethoscope className="w-5 h-5" />,
    gradient: 'from-sky-500 to-cyan-600 shadow-sky-500/25',
  },
  {
    id: 'baby-mom',
    title: 'مادر و کودک',
    subtitle: 'شیر خشک و رشد کودک',
    icon: <Baby className="w-5 h-5" />,
    gradient: 'from-fuchsia-500 to-purple-600 shadow-fuchsia-500/25',
  },
  {
    id: 'hygiene-intimate',
    title: 'بهداشت فردی',
    subtitle: 'مراقبت روزانه استاندارد',
    icon: <ShieldCheck className="w-5 h-5" />,
    gradient: 'from-emerald-500 to-green-600 shadow-emerald-500/25',
  },
];

const HEALTH_GOALS: {
  id: string;
  label: string;
  categories: ProductCategory[];
  keywords: string[];
  pharmacistTip: string;
}[] = [
  {
    id: 'immunity',
    label: 'تقویت ایمنی و رفع خستگی',
    categories: ['supplements'],
    keywords: ['ویتامین', 'فارماتون', 'جوشان'],
    pharmacistTip:
      'توصیه داروساز: مصرف مولتی‌ویتامین‌های حاوی جینسنگ همراه وعده صبحانه جذب انرژی روزانه را به حداکثر می‌رساند.',
  },
  {
    id: 'skincare',
    label: 'شفافیت پوست و تقویت مو',
    categories: ['skin-hair'],
    keywords: ['پوست', 'مو', 'کلاژن', 'ضدآفتاب', 'سرم', 'شامپو'],
    pharmacistTip:
      'توصیه داروساز: استفاده هم‌زمان سرم ویتامین C در صبح همراه با ضدآفتاب فاقد چربی، اثربخشی ضدلک را دو برابر می‌کند.',
  },
  {
    id: 'fitness',
    label: 'عضله‌سازی و ریکاوری ورزشی',
    categories: ['sports'],
    keywords: ['پروتئین', 'گلوتامین', 'ورزشی'],
    pharmacistTip:
      'توصیه داروساز: مصرف یک پیمانه پروتئین وی یا گلوتامین ظرف ۳۰ دقیقه پس از تمرین از تحلیل عضلانی جلوگیری می‌کند.',
  },
  {
    id: 'cold',
    label: 'تسکین سرفه و سرماخوردگی',
    categories: ['otc-medicines'],
    keywords: ['سرفه', 'پروسپان', 'ویتامین C'],
    pharmacistTip:
      'توصیه داروساز: شربت‌های گیاهی عصاره برگ پیچک بدون ایجاد خواب‌آلودگی باعث رقیق شدن ترشحات تنفسی می‌شوند.',
  },
  {
    id: 'monitoring',
    label: 'پایش سلامت و تغذیه کودک',
    categories: ['medical-devices', 'baby-mom'],
    keywords: ['فشارسنج', 'شیر خشک', 'کودک'],
    pharmacistTip:
      'توصیه داروساز: سنجش فشار خون را روزانه در ساعت ثابت و پس از ۵ دقیقه استراحت در وضعیت نشسته انجام دهید.',
  },
];

export default function App() {
  const { preference, isDark, setPreference, toggleTheme } = useColorScheme();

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

  // Storefront Filters & Interactive Widgets
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [onlyInStock, setOnlyInStock] = useState(false);
  const [onlySpecialOffers, setOnlySpecialOffers] = useState(false);
  const [onlyWishlist, setOnlyWishlist] = useState(false);
  const [sortBy, setSortBy] = useState<'popular' | 'cheap' | 'expensive' | 'rating'>('popular');
  const [activeHealthGoal, setActiveHealthGoal] = useState<string>('immunity');
  const [spotlightIndex, setSpotlightIndex] = useState(0);
  const [copiedHeroCoupon, setCopiedHeroCoupon] = useState(false);
  const [flashSecondsLeft, setFlashSecondsLeft] = useState(5 * 3600 + 42 * 60 + 18);

  // Toast
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((curr) => (curr === msg ? null : curr));
    }, 3200);
  };

  // Flash sale countdown timer
  useEffect(() => {
    const timer = setInterval(() => {
      setFlashSecondsLeft((s) => (s > 0 ? s - 1 : 6 * 3600));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Persist state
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

  // Synchronize cart items with updated product inventory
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

  // Order creation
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

  // Admin Handlers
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

  const handleApproveReview = (reviewId: string, approved: boolean) => {
    setReviews((prev) =>
      prev.map((r) => (r.id === reviewId ? { ...r, isApproved: approved } : r))
    );
    showToast(approved ? 'دیدگاه تایید و منتشر شد.' : 'نمایش دیدگاه متوقف شد.');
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

  const handleUpdatePrescription = (
    presId: string,
    updates: Partial<Pick<PrescriptionRequest, 'status' | 'pharmacistNotes' | 'estimatedPrice'>>
  ) => {
    setPrescriptions((prev) =>
      prev.map((p) => (p.id === presId ? { ...p, ...updates } : p))
    );
    showToast('نتیجه بررسی نسخه ثبت شد.');
  };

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

  // Storefront Derived Collections
  const visibleProducts = useMemo(
    () => products.filter((p) => p.isActive !== false),
    [products]
  );

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    visibleProducts.forEach((p) => {
      counts[p.category] = (counts[p.category] || 0) + 1;
    });
    return counts;
  }, [visibleProducts]);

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

  const spotlightCandidates = useMemo(
    () => (specialOffers.length > 0 ? specialOffers.slice(0, 4) : visibleProducts.slice(0, 4)),
    [specialOffers, visibleProducts]
  );

  useEffect(() => {
    if (spotlightCandidates.length <= 1) return;
    const interval = setInterval(() => {
      setSpotlightIndex((i) => (i + 1) % spotlightCandidates.length);
    }, 5500);
    return () => clearInterval(interval);
  }, [spotlightCandidates.length]);

  const currentSpotlight =
    spotlightCandidates[spotlightIndex % Math.max(1, spotlightCandidates.length)] || null;

  const currentGoalConfig =
    HEALTH_GOALS.find((g) => g.id === activeHealthGoal) || HEALTH_GOALS[0];

  const goalRecommendedProducts = useMemo(() => {
    return visibleProducts
      .filter(
        (p) =>
          currentGoalConfig.categories.includes(p.category) ||
          currentGoalConfig.keywords.some(
            (kw) => p.name.includes(kw) || p.shortDescription.includes(kw)
          )
      )
      .slice(0, 4);
  }, [visibleProducts, currentGoalConfig]);

  const cartQuantityMap = useMemo(() => {
    const map = new Map<string, number>();
    cart.forEach((item) => map.set(item.product.id, item.quantity));
    return map;
  }, [cart]);

  const cartTotalAmount = useMemo(
    () =>
      cart.reduce(
        (sum, item) => sum + (item.product.discountPrice || item.product.price) * item.quantity,
        0
      ),
    [cart]
  );

  const featuredCoupon = useMemo(
    () => coupons.find((c) => c.isActive) || null,
    [coupons]
  );

  const pendingAdminActions = useMemo(() => {
    const pendingOrd = orders.filter((o) => o.status === 'paid' || o.status === 'preparing').length;
    const pendingRx = prescriptions.filter((p) => p.status === 'pending_review').length;
    const pendingRev = reviews.filter((r) => !r.isApproved).length;
    return pendingOrd + pendingRx + pendingRev;
  }, [orders, prescriptions, reviews]);

  const flashHours = String(Math.floor(flashSecondsLeft / 3600)).padStart(2, '0');
  const flashMins = String(Math.floor((flashSecondsLeft % 3600) / 60)).padStart(2, '0');
  const flashSecs = String(flashSecondsLeft % 60).padStart(2, '0');

  return (
    <div
      className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors duration-200"
      dir="rtl"
    >
      {/* Live Toast */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 left-5 z-50 bg-slate-900 dark:bg-slate-800 text-white px-4 py-3 rounded-2xl shadow-2xl flex items-center gap-2.5 text-xs font-semibold border border-slate-700/80"
        >
          <CheckCircle2 className="w-4 h-4 text-teal-400 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Main Header */}
      <Header
        settings={settings}
        isDark={isDark}
        onToggleTheme={toggleTheme}
        cartCount={cart.reduce((s, i) => s + i.quantity, 0)}
        cartTotal={cartTotalAmount}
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
          <Suspense
            fallback={
              <div className="max-w-7xl mx-auto px-4 py-16 text-center text-xs font-bold text-slate-500 dark:text-slate-400">
                در حال بارگذاری پنل مدیریت داروخانه...
              </div>
            }
          >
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
              themePreference={preference}
              onChangeThemePreference={setPreference}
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
          </Suspense>
        </main>
      ) : (
        <main className="flex-1 pb-20">
          {/* ==================== 1. AMBIENT LAYERED BENTO HERO ==================== */}
          <section className="relative overflow-hidden border-b border-slate-200/80 dark:border-slate-800/80 bg-gradient-to-b from-teal-50/90 via-white to-slate-50 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950 py-8 sm:py-12 px-4">
            {/* Ambient Glow Blobs & Medical Dot Grid */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-24 -right-24 w-96 h-96 rounded-full bg-teal-400/20 dark:bg-teal-500/15 blur-3xl"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-24 -left-24 w-96 h-96 rounded-full bg-emerald-400/20 dark:bg-cyan-500/10 blur-3xl"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 opacity-[0.35] dark:opacity-[0.12] bg-[radial-gradient(#0d9488_1px,transparent_1px)] [background-size:22px_22px]"
            />

            <div className="max-w-7xl mx-auto relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              {/* Right Hero Content (7 cols) */}
              <div className="lg:col-span-7 space-y-5">
                <div className="inline-flex items-center gap-2 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border border-teal-200/80 dark:border-teal-800/70 text-teal-800 dark:text-teal-300 px-3.5 py-1.5 rounded-full text-xs font-bold shadow-sm">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                  <span>داروخانه رسمی با نظارت مستقیم دکتر داروساز و اصالت کد IRC</span>
                </div>

                <h1 className="text-2xl sm:text-4xl lg:text-[2.65rem] font-black leading-[1.3] tracking-tight text-slate-900 dark:text-white">
                  مراقبت تخصصی از سلامتی،{' '}
                  <span className="bg-gradient-to-l from-teal-600 via-emerald-600 to-cyan-600 dark:from-teal-300 dark:via-emerald-300 dark:to-cyan-300 bg-clip-text text-transparent">
                    مستقیم از داروخانه تا درب منزل
                  </span>
                </h1>

                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl">
                  خرید مطمئن مکمل‌های تغذیه‌ای و ورزشی، محصولات تخصصی مراقبت پوست و مو و تجهیزات
                  پزشکی خانگی همراه با استعلام اصالت سامانه تی‌تک، پذیرش نسخه الکترونیک و ارسال
                  فوری ۲ ساعته در تهران.
                </p>

                {/* Quick Trending Search Chips */}
                <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                  <span className="text-slate-400 dark:text-slate-500 font-semibold ml-1">
                    جستجوهای پرتکرار:
                  </span>
                  {['فارماتون', 'پروتئین وی', 'ضدآفتاب', 'ویتامین C', 'فشارسنج', 'پروسپان'].map(
                    (term) => (
                      <button
                        key={term}
                        type="button"
                        onClick={() => {
                          setSearchQuery(term);
                          document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' });
                        }}
                        className="px-2.5 py-1 rounded-lg bg-white/85 dark:bg-slate-800/90 hover:bg-teal-50 dark:hover:bg-teal-950/70 text-slate-600 dark:text-slate-300 hover:text-teal-700 dark:hover:text-teal-300 border border-slate-200/80 dark:border-slate-700/80 transition-colors cursor-pointer font-medium"
                      >
                        {term}
                      </button>
                    )
                  )}
                </div>

                {/* Hero Action Buttons */}
                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() =>
                      document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' })
                    }
                    className="bg-gradient-to-l from-teal-600 to-emerald-600 hover:from-teal-500 hover:to-emerald-500 text-white font-extrabold px-6 py-3.5 rounded-2xl text-xs shadow-lg shadow-teal-600/25 transition-all cursor-pointer inline-flex items-center gap-2"
                  >
                    <ShoppingBag className="w-4 h-4" />
                    <span>مشاهده کاتالوگ داروخانه</span>
                    <ChevronLeft className="w-4 h-4" />
                  </button>

                  <button
                    type="button"
                    onClick={() => setIsPrescriptionOpen(true)}
                    className="bg-white dark:bg-slate-900 hover:bg-amber-50/60 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-100 border border-slate-200/90 dark:border-slate-700 font-bold px-5 py-3.5 rounded-2xl text-xs inline-flex items-center gap-2 transition-all cursor-pointer shadow-sm"
                  >
                    <FileText className="w-4 h-4 text-amber-500" />
                    <span>ثبت نسخه الکترونیک / کاغذی</span>
                  </button>
                </div>

                {/* Live Pharmacy Metrics Bar */}
                <div className="grid grid-cols-3 sm:grid-cols-4 gap-3 pt-3 border-t border-slate-200/70 dark:border-slate-800/80">
                  <div>
                    <div className="text-base sm:text-lg font-black text-slate-900 dark:text-white">
                      +۱۲,۴۰۰
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">
                      سفارش تحویل‌شده
                    </div>
                  </div>
                  <div>
                    <div className="text-base sm:text-lg font-black text-teal-600 dark:text-teal-400">
                      ۱۰۰٪
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">
                      اصالت کد IRC
                    </div>
                  </div>
                  <div>
                    <div className="text-base sm:text-lg font-black text-slate-900 dark:text-white">
                      ۲ ساعت
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">
                      تحویل فوری تهران
                    </div>
                  </div>
                  <div className="hidden sm:block">
                    <div className="text-base sm:text-lg font-black text-amber-500">۴.۹ / ۵</div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">
                      رضایت بیماران
                    </div>
                  </div>
                </div>
              </div>

              {/* Left Bento Showcase (5 cols) */}
              <div className="lg:col-span-5 space-y-3.5">
                {/* Interactive Spotlight Carousel Card */}
                {currentSpotlight && (
                  <div className="bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl rounded-3xl border border-slate-200/90 dark:border-slate-800 p-5 shadow-xl shadow-slate-900/5 dark:shadow-black/30 space-y-4">
                    <div className="flex items-center justify-between text-xs">
                      <span className="inline-flex items-center gap-1.5 font-extrabold text-teal-700 dark:text-teal-300 bg-teal-50 dark:bg-teal-950/60 px-2.5 py-1 rounded-xl border border-teal-200/70 dark:border-teal-800/70">
                        <Zap className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                        <span>پیشنهاد ویژه روز داروخانه</span>
                      </span>

                      {spotlightCandidates.length > 1 && (
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            aria-label="محصول قبلی"
                            onClick={() =>
                              setSpotlightIndex(
                                (i) =>
                                  (i - 1 + spotlightCandidates.length) %
                                  spotlightCandidates.length
                              )
                            }
                            className="p-1 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 cursor-pointer"
                          >
                            <ChevronRight className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            aria-label="محصول بعدی"
                            onClick={() =>
                              setSpotlightIndex((i) => (i + 1) % spotlightCandidates.length)
                            }
                            className="p-1 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 cursor-pointer"
                          >
                            <ChevronLeft className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      )}
                    </div>

                    <div
                      onClick={() => setSelectedProduct(currentSpotlight)}
                      className="flex gap-4 items-center cursor-pointer group"
                    >
                      <div className="relative w-24 h-24 sm:w-28 sm:h-28 rounded-2xl overflow-hidden border border-slate-200/80 dark:border-slate-700 shrink-0 bg-slate-50 dark:bg-slate-800">
                        <img
                          src={currentSpotlight.image}
                          alt={currentSpotlight.name}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                        {calculateDiscountPercent(
                          currentSpotlight.price,
                          currentSpotlight.discountPrice
                        ) > 0 && (
                          <span className="absolute top-1.5 right-1.5 bg-rose-500 text-white text-[10px] font-black px-2 py-0.5 rounded-lg">
                            {toPersianDigits(
                              calculateDiscountPercent(
                                currentSpotlight.price,
                                currentSpotlight.discountPrice
                              )
                            )}
                            ٪
                          </span>
                        )}
                      </div>

                      <div className="space-y-1.5 min-w-0 flex-1">
                        <span className="text-[11px] text-teal-700 dark:text-teal-400 font-bold block">
                          {currentSpotlight.brand}
                        </span>
                        <h2 className="font-extrabold text-sm text-slate-900 dark:text-white line-clamp-2 group-hover:text-teal-600 dark:group-hover:text-teal-400 transition-colors">
                          {currentSpotlight.name}
                        </h2>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-1">
                          {currentSpotlight.shortDescription}
                        </p>
                        <div className="flex items-center gap-2 pt-1">
                          {currentSpotlight.discountPrice && (
                            <span className="text-xs text-slate-400 line-through">
                              {formatPrice(currentSpotlight.price)}
                            </span>
                          )}
                          <span className="text-sm sm:text-base font-black text-teal-700 dark:text-teal-400">
                            {formatPrice(
                              currentSpotlight.discountPrice || currentSpotlight.price
                            )}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-3 pt-2 border-t border-slate-100 dark:border-slate-800">
                      <div className="flex items-center gap-1.5">
                        {spotlightCandidates.map((cand, idx) => (
                          <button
                            key={cand.id}
                            type="button"
                            aria-label={`اسلاید ${idx + 1}`}
                            onClick={() => setSpotlightIndex(idx)}
                            className={`h-1.5 rounded-full transition-all cursor-pointer ${
                              idx === spotlightIndex % spotlightCandidates.length
                                ? 'w-6 bg-teal-600 dark:bg-teal-400'
                                : 'w-1.5 bg-slate-300 dark:bg-slate-700'
                            }`}
                          />
                        ))}
                      </div>

                      <button
                        type="button"
                        onClick={(e) => handleAddToCart(currentSpotlight, 1, e)}
                        className="px-4 py-2 rounded-xl bg-gradient-to-l from-teal-600 to-emerald-600 hover:from-teal-500 hover:to-emerald-500 text-white text-xs font-bold shadow-sm cursor-pointer"
                      >
                        + افزودن سریع به سبد
                      </button>
                    </div>
                  </div>
                )}

                {/* Two Compact Bento Cards Underneath */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {/* Coupon Ticket Bento */}
                  {featuredCoupon && (
                    <div className="p-4 rounded-2xl bg-gradient-to-br from-teal-600 to-emerald-700 text-white shadow-lg shadow-teal-600/20 flex flex-col justify-between gap-2">
                      <div className="flex items-center justify-between text-[11px] text-teal-100">
                        <span className="font-semibold">کد تخفیف فعال امروز</span>
                        <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                      </div>
                      <div className="text-xs font-bold leading-snug line-clamp-2">
                        {featuredCoupon.description}
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          navigator.clipboard.writeText(featuredCoupon.code);
                          setCopiedHeroCoupon(true);
                          showToast(`کد تخفیف ${featuredCoupon.code} کپی شد!`);
                          setTimeout(() => setCopiedHeroCoupon(false), 2000);
                        }}
                        className="mt-1 py-1.5 px-3 rounded-xl bg-white/15 hover:bg-white/25 border border-white/25 flex items-center justify-between text-xs font-mono font-black cursor-pointer transition-colors"
                      >
                        <span>{featuredCoupon.code}</span>
                        <span className="inline-flex items-center gap-1 font-sans text-[10px] font-bold">
                          {copiedHeroCoupon ? (
                            <>
                              <Check className="w-3.5 h-3.5 text-amber-300" />
                              <span>کپی شد</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5" />
                              <span>کپی کد</span>
                            </>
                          )}
                        </span>
                      </button>
                    </div>
                  )}

                  {/* Quick Order & Rx Tracking Bento */}
                  <div
                    onClick={() => setIsTrackingOpen(true)}
                    className="p-4 rounded-2xl bg-white/95 dark:bg-slate-900/95 border border-slate-200/90 dark:border-slate-800 hover:border-teal-400 dark:hover:border-teal-500 transition-all cursor-pointer flex flex-col justify-between gap-2 shadow-sm"
                  >
                    <div className="flex items-center justify-between">
                      <span className="w-9 h-9 rounded-xl bg-amber-50 dark:bg-amber-950/50 text-amber-600 dark:text-amber-400 flex items-center justify-center">
                        <PackageSearch className="w-5 h-5" />
                      </span>
                      <ChevronLeft className="w-4 h-4 text-slate-400" />
                    </div>
                    <div>
                      <h3 className="font-extrabold text-xs text-slate-900 dark:text-white">
                        پیگیری زنده سفارش و نسخه
                      </h3>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                        مشاهده وضعیت بسته‌بندی، کد رهگیری پست و پاسخ داروساز
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* ==================== 2. VISUAL CATEGORY BENTO TILES ==================== */}
          <section className="max-w-7xl mx-auto px-4 mt-8">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-sm sm:text-base font-black text-slate-900 dark:text-white">
                  دسته‌بندی‌های تخصصی داروخانه
                </h2>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  انتخاب سریع بر اساس گروه دارویی، مکمل یا آرایشی بهداشتی
                </p>
              </div>
              {activeCategory !== 'all' && (
                <button
                  type="button"
                  onClick={() => setActiveCategory('all')}
                  className="text-xs font-bold text-teal-600 dark:text-teal-400 hover:underline cursor-pointer"
                >
                  نمایش همه دسته‌ها
                </button>
              )}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
              {VISUAL_CATEGORIES.map((cat) => {
                const selected = activeCategory === cat.id && !onlyWishlist;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => {
                      setActiveCategory(selected ? 'all' : cat.id);
                      setOnlyWishlist(false);
                      document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' });
                    }}
                    className={`group p-3.5 rounded-2xl border text-right transition-all cursor-pointer flex flex-col justify-between gap-2.5 ${
                      selected
                        ? 'bg-teal-50/90 dark:bg-teal-950/50 border-teal-500 ring-2 ring-teal-500/20 shadow-md'
                        : 'bg-white dark:bg-slate-900 border-slate-200/85 dark:border-slate-800 hover:border-teal-300 dark:hover:border-teal-600 hover:-translate-y-0.5 hover:shadow-md'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div
                        className={`w-10 h-10 rounded-2xl bg-gradient-to-br ${cat.gradient} text-white flex items-center justify-center shadow-md group-hover:scale-105 transition-transform`}
                      >
                        {cat.icon}
                      </div>
                      <span className="text-[10px] font-bold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 px-2 py-0.5 rounded-full">
                        {toPersianDigits(categoryCounts[cat.id] || 0)}
                      </span>
                    </div>
                    <div>
                      <div className="font-extrabold text-xs text-slate-900 dark:text-white group-hover:text-teal-700 dark:group-hover:text-teal-300 transition-colors">
                        {cat.title}
                      </div>
                      <div className="text-[10px] text-slate-400 dark:text-slate-500 mt-0.5 truncate">
                        {cat.subtitle}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          {/* ==================== 3. FLASH OFFERS SHOWCASE WITH LIVE COUNTDOWN ==================== */}
          {specialOffers.length > 0 &&
            activeCategory === 'all' &&
            !searchQuery.trim() &&
            !onlyWishlist && (
              <section className="max-w-7xl mx-auto px-4 mt-10">
                <div className="relative rounded-3xl overflow-hidden bg-gradient-to-br from-slate-900 via-teal-950 to-emerald-950 border border-teal-800/50 p-5 sm:p-7 shadow-xl">
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -top-24 left-1/3 w-80 h-80 rounded-full bg-teal-500/15 blur-3xl"
                  />

                  <div className="relative z-10 flex flex-wrap items-center justify-between gap-4 mb-6">
                    <div className="flex items-center gap-3">
                      <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-rose-500 to-orange-500 text-white flex items-center justify-center shadow-lg shadow-rose-500/30">
                        <Flame className="w-6 h-6" />
                      </div>
                      <div>
                        <h2 className="text-base sm:text-lg font-black text-white">
                          پیشنهادات شگفت‌انگیز داروخانه
                        </h2>
                        <p className="text-xs text-teal-200/80">
                          تخفیف‌های ویژه روز روی مکمل‌های اورجینال و اقلام سلامت‌محور
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                      {/* Countdown Clock */}
                      <div className="flex items-center gap-1.5 bg-white/10 backdrop-blur-md border border-white/15 px-3 py-2 rounded-2xl text-white text-xs">
                        <Clock className="w-4 h-4 text-amber-300 ml-1" />
                        <span className="font-black font-mono bg-slate-950/60 px-2 py-0.5 rounded-lg">
                          {toPersianDigits(flashSecs)}
                        </span>
                        <span>:</span>
                        <span className="font-black font-mono bg-slate-950/60 px-2 py-0.5 rounded-lg">
                          {toPersianDigits(flashMins)}
                        </span>
                        <span>:</span>
                        <span className="font-black font-mono bg-slate-950/60 px-2 py-0.5 rounded-lg">
                          {toPersianDigits(flashHours)}
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          setOnlySpecialOffers(true);
                          document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' });
                        }}
                        className="bg-white/15 hover:bg-white/25 text-white border border-white/20 px-4 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer"
                      >
                        همه تخفیف‌ها ←
                      </button>
                    </div>
                  </div>

                  <div className="relative z-10 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3.5 sm:gap-4">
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
                </div>
              </section>
            )}

          {/* ==================== 4. SMART HEALTH-GOAL ADVISOR ==================== */}
          {activeCategory === 'all' && !searchQuery.trim() && !onlyWishlist && (
            <section className="max-w-7xl mx-auto px-4 mt-10">
              <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/85 dark:border-slate-800 p-5 sm:p-6 shadow-sm space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <div className="w-10 h-10 rounded-2xl bg-teal-50 dark:bg-teal-950/60 text-teal-600 dark:text-teal-400 border border-teal-200/70 dark:border-teal-800 flex items-center justify-center">
                      <Activity className="w-5 h-5" />
                    </div>
                    <div>
                      <h2 className="text-sm sm:text-base font-black text-slate-900 dark:text-white">
                        راهنمای هوشمند انتخاب مکمل بر اساس هدف سلامتی
                      </h2>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">
                        نیاز خود را انتخاب کنید تا پیشنهادهای منتخب دکتر داروساز نمایش داده شود
                      </p>
                    </div>
                  </div>
                </div>

                {/* Goal Selector Pills */}
                <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
                  {HEALTH_GOALS.map((goal) => {
                    const active = activeHealthGoal === goal.id;
                    return (
                      <button
                        key={goal.id}
                        type="button"
                        onClick={() => setActiveHealthGoal(goal.id)}
                        className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer border ${
                          active
                            ? 'bg-gradient-to-l from-teal-600 to-emerald-600 text-white border-teal-500 shadow-md shadow-teal-600/20'
                            : 'bg-slate-50 dark:bg-slate-800/70 text-slate-600 dark:text-slate-300 border-slate-200/80 dark:border-slate-700 hover:border-teal-400'
                        }`}
                      >
                        {goal.label}
                      </button>
                    );
                  })}
                </div>

                {/* Pharmacist Clinical Tip Banner */}
                <div className="p-3.5 rounded-2xl bg-teal-50/70 dark:bg-teal-950/40 border border-teal-200/80 dark:border-teal-800/70 flex items-start gap-2.5 text-xs text-teal-950 dark:text-teal-200">
                  <ShieldCheck className="w-4 h-4 text-teal-600 dark:text-teal-400 shrink-0 mt-0.5" />
                  <span className="leading-relaxed font-medium">
                    {currentGoalConfig.pharmacistTip}
                  </span>
                </div>

                {/* Recommended Cards */}
                {goalRecommendedProducts.length > 0 && (
                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3.5 sm:gap-4">
                    {goalRecommendedProducts.map((product) => (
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
              </div>
            </section>
          )}

          {/* ==================== 5. MAIN PRODUCT CATALOG ==================== */}
          <section id="catalog" className="max-w-7xl mx-auto px-4 mt-10 space-y-5">
            <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/85 dark:border-slate-800 p-4 sm:p-5 shadow-sm space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-sm sm:text-lg font-black text-slate-900 dark:text-white">
                    {onlyWishlist
                      ? 'محصولات منتخب من (علاقه‌مندی‌ها)'
                      : activeCategory === 'all'
                      ? 'کاتالوگ جامع محصولات داروخانه'
                      : CATEGORIES_CONFIG.find((c) => c.id === activeCategory)?.name ||
                        'محصولات داروخانه'}
                  </h2>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                    نمایش {toPersianDigits(displayProducts.length)} فرآورده استاندارد دارویی و سلامت
                    {searchQuery.trim() ? ` برای «${searchQuery}»` : ''}
                  </p>
                </div>

                {/* Filter Controls */}
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <label className="inline-flex items-center gap-1.5 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700/80 px-3 py-2 rounded-xl border border-slate-200/80 dark:border-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={onlyInStock}
                      onChange={(e) => setOnlyInStock(e.target.checked)}
                    />
                    <span className="font-semibold text-slate-700 dark:text-slate-200">
                      فقط موجود
                    </span>
                  </label>

                  <label className="inline-flex items-center gap-1.5 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700/80 px-3 py-2 rounded-xl border border-slate-200/80 dark:border-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={onlySpecialOffers}
                      onChange={(e) => setOnlySpecialOffers(e.target.checked)}
                    />
                    <span className="font-semibold text-slate-700 dark:text-slate-200">
                      تخفیف‌دار
                    </span>
                  </label>

                  <div className="inline-flex items-center gap-1.5 bg-slate-50 dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 px-3 py-1.5 rounded-xl">
                    <ArrowUpDown className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400" />
                    <select
                      aria-label="مرتب‌سازی محصولات"
                      value={sortBy}
                      onChange={(e) => setSortBy(e.target.value as any)}
                      className="bg-transparent text-xs font-bold text-slate-700 dark:text-slate-200 focus:outline-none cursor-pointer"
                    >
                      <option value="popular" className="dark:bg-slate-900">
                        پرفروش‌ترین
                      </option>
                      <option value="cheap" className="dark:bg-slate-900">
                        ارزان‌ترین
                      </option>
                      <option value="expensive" className="dark:bg-slate-900">
                        گران‌ترین
                      </option>
                      <option value="rating" className="dark:bg-slate-900">
                        بیشترین امتیاز
                      </option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Category Filter Chips */}
              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pt-3 border-t border-slate-100 dark:border-slate-800">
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
                      className={`px-3.5 py-1.5 rounded-xl text-xs whitespace-nowrap transition-all cursor-pointer ${
                        isSelected
                          ? 'bg-gradient-to-l from-teal-600 to-emerald-600 text-white font-bold shadow-sm shadow-teal-600/20'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 font-medium'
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
              <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/85 dark:border-slate-800 p-12 text-center space-y-3">
                <div className="w-14 h-14 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-400 flex items-center justify-center mx-auto">
                  <Search className="w-7 h-7" />
                </div>
                <h3 className="font-extrabold text-sm text-slate-800 dark:text-white">
                  محصولی با این فیلتر یافت نشد
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm mx-auto">
                  عبارت جستجو یا فیلترهای انتخابی را پاک کنید تا تمامی اقلام موجود در داروخانه نمایش
                  داده شوند.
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
                  className="px-5 py-2.5 bg-gradient-to-l from-teal-600 to-emerald-600 text-white rounded-xl text-xs font-bold cursor-pointer shadow-md shadow-teal-600/20"
                >
                  پاک کردن فیلترها و نمایش همه
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3.5 sm:gap-5">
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

          {/* ==================== 6. PHARMACIST CONSULTATION BENTO & FAQ ==================== */}
          <section className="max-w-7xl mx-auto px-4 mt-14 grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Pharmacist Direct Consultation & Electronic Rx Card (5 cols) */}
            <div className="lg:col-span-5 rounded-3xl bg-gradient-to-br from-teal-800 via-emerald-900 to-slate-900 p-6 sm:p-7 text-white flex flex-col justify-between gap-6 shadow-xl relative overflow-hidden">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-16 -left-16 w-56 h-56 rounded-full bg-emerald-400/15 blur-2xl"
              />

              <div className="space-y-3 relative z-10">
                <span className="inline-flex items-center gap-1.5 bg-white/10 border border-white/15 text-emerald-200 px-3 py-1 rounded-full text-xs font-bold">
                  <Award className="w-3.5 h-3.5 text-amber-300" />
                  <span>مشاوره مستقیم مسئول فنی داروخانه</span>
                </span>

                <h2 className="text-lg sm:text-xl font-black leading-snug">
                  نیاز به مشاوره تداخل دارویی یا استعلام نسخه بیمه دارید؟
                </h2>

                <p className="text-xs text-teal-100/90 leading-relaxed">
                  تیم داروسازان {settings.storeName} زیر نظر {settings.pharmacistName} آماده بررسی
                  نسخه‌های الکترونیک تامین اجتماعی، بیمه سلامت و نیروهای مسلح و ارائه مشاوره رایگان
                  مصرف مکمل‌ها هستند.
                </p>
              </div>

              <div className="space-y-2.5 relative z-10">
                <button
                  type="button"
                  onClick={() => setIsPrescriptionOpen(true)}
                  className="w-full py-3 px-4 rounded-2xl bg-white hover:bg-teal-50 text-teal-950 font-extrabold text-xs flex items-center justify-center gap-2 shadow-md transition-colors cursor-pointer"
                >
                  <FileText className="w-4 h-4 text-teal-700" />
                  <span>ثبت آنلاین نسخه پزشک</span>
                </button>

                <a
                  href={`tel:${settings.phone}`}
                  className="w-full py-3 px-4 rounded-2xl bg-white/10 hover:bg-white/20 border border-white/20 text-white font-bold text-xs flex items-center justify-center gap-2 transition-colors"
                >
                  <PhoneCall className="w-4 h-4 text-emerald-300" />
                  <span>تماس مستقیم با داروساز: {toPersianDigits(settings.phone)}</span>
                </a>
              </div>
            </div>

            {/* Pharmacy Trust & FAQ Accordions (7 cols) */}
            <div className="lg:col-span-7 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/85 dark:border-slate-800 p-6 sm:p-7 shadow-sm space-y-4">
              <div>
                <h2 className="text-base sm:text-lg font-black text-slate-900 dark:text-white">
                  پرسش‌های متداول بیماران و تضمین سلامت دارو
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  شفافیت کامل در زنجیره تامین، شرایط نگهداری استاندارد و ارسال دارویی
                </p>
              </div>

              <div className="space-y-2.5 text-xs">
                {[
                  {
                    q: 'اصالت مکمل‌ها و کد IRC سازمان غذا و دارو چگونه قابل استعلام است؟',
                    a: 'تمامی مکمل‌های غذایی، ورزشی و فرآورده‌های آرایشی بهداشتی عرضه شده در دارومارکت دارای برچسب زردرنگ اصالت و شناسه ۱۶ یا ۱۴ رقمی IRC هستند که مستقیماً در سامانه رسمی TTAC سازمان غذا و دارو قابل رهگیری است.',
                  },
                  {
                    q: 'نحوه ثبت و تحویل نسخه‌های الکترونیک بیمه تامین اجتماعی و سلامت چگونه است؟',
                    a: 'کافی است در بخش «ثبت نسخه پزشک»، کد ملی بیمار و کد رهگیری ۵ رقمی نسخه الکترونیک (یا تصویر نسخه کاغذی) را ارسال کنید. دکتر داروساز پس از ثبت در پرتال بیمه، سهم پرداختی بیمار را در بخش پیگیری اعلام می‌کند.',
                  },
                  {
                    q: 'زمان ارسال سفارش‌ها در تهران و سایر استان‌ها چقدر است؟',
                    a: 'سفارش‌های شهر تهران با پیک فوری داروخانه (الوپیک و اسنپ‌باکس) ظرف ۱ تا ۳ ساعت و سفارش‌های سایر شهرهای کشور از طریق پست پیشتاز و تیپاکس اکسپرس ظرف ۲۴ تا ۷۲ ساعت کاری تحویل می‌شوند.',
                  },
                  {
                    q: 'آیا تاریخ انقضای محصولات قبل از ارسال کنترل می‌شود؟',
                    a: 'بله؛ واحد فنی انبار داروخانه پیش از بسته‌بندی هر فاکتور، تاریخ انقضا و سلامت فیزیکی پلمپ تمامی اقلام را کنترل و ثبت می‌نماید.',
                  },
                ].map((faq, idx) => (
                  <details
                    key={idx}
                    open={idx === 0}
                    className="group rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 overflow-hidden"
                  >
                    <summary className="px-4 py-3.5 font-bold text-slate-800 dark:text-slate-100 flex items-center justify-between gap-3 cursor-pointer select-none hover:text-teal-700 dark:hover:text-teal-400">
                      <span>{faq.q}</span>
                      <ChevronDown className="w-4 h-4 text-slate-400 group-open:rotate-180 transition-transform shrink-0" />
                    </summary>
                    <div className="px-4 pb-3.5 text-slate-600 dark:text-slate-300 leading-relaxed border-t border-slate-200/60 dark:border-slate-800 pt-2.5">
                      {faq.a}
                    </div>
                  </details>
                ))}
              </div>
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
