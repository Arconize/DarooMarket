import React, { useState } from 'react';
import {
  ShoppingBag,
  Search,
  User,
  FileText,
  ShieldCheck,
  PhoneCall,
  LayoutDashboard,
  Menu,
  X,
  PlusSquare,
  Heart,
  PackageSearch,
  Sun,
  Moon,
  LayoutGrid,
  Pill,
  HeartPulse,
  Sparkles,
  Dumbbell,
  Stethoscope,
  Baby,
} from 'lucide-react';
import { Product, StoreSettings, UserSession } from '../types/pharmacy';
import { CATEGORIES_CONFIG } from '../data/mockData';
import { formatPrice, toPersianDigits } from '../utils/formatters';

interface HeaderProps {
  settings: StoreSettings;
  isDark: boolean;
  onToggleTheme: () => void;
  cartCount: number;
  cartTotal: number;
  wishlistCount: number;
  onlyWishlist: boolean;
  onToggleWishlistFilter: () => void;
  onOpenCart: () => void;
  onOpenPrescription: () => void;
  onOpenTracking: () => void;
  onOpenAuth: () => void;
  user: UserSession | null;
  activeCategory: string;
  onSelectCategory: (catId: string) => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  products: Product[];
  onSelectProduct: (p: Product) => void;
  isAdminView: boolean;
  onToggleAdminView: () => void;
  pendingAdminActions?: number;
}

const CATEGORY_ICONS: Record<string, React.ReactNode> = {
  all: <LayoutGrid className="w-3.5 h-3.5" />,
  supplements: <Pill className="w-3.5 h-3.5" />,
  'otc-medicines': <HeartPulse className="w-3.5 h-3.5" />,
  'skin-hair': <Sparkles className="w-3.5 h-3.5" />,
  sports: <Dumbbell className="w-3.5 h-3.5" />,
  'medical-devices': <Stethoscope className="w-3.5 h-3.5" />,
  'baby-mom': <Baby className="w-3.5 h-3.5" />,
  'hygiene-intimate': <ShieldCheck className="w-3.5 h-3.5" />,
};

export const Header: React.FC<HeaderProps> = ({
  settings,
  isDark,
  onToggleTheme,
  cartCount,
  cartTotal,
  wishlistCount,
  onlyWishlist,
  onToggleWishlistFilter,
  onOpenCart,
  onOpenPrescription,
  onOpenTracking,
  onOpenAuth,
  user,
  activeCategory,
  onSelectCategory,
  searchQuery,
  onSearchChange,
  products,
  onSelectProduct,
  isAdminView,
  onToggleAdminView,
  pendingAdminActions = 0,
}) => {
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);

  const activeProducts = products.filter((p) => p.isActive !== false);

  const searchResults = searchQuery.trim()
    ? activeProducts
        .filter(
          (p) =>
            p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            p.englishName.toLowerCase().includes(searchQuery.toLowerCase()) ||
            p.brand.toLowerCase().includes(searchQuery.toLowerCase()) ||
            p.ircCode.includes(searchQuery)
        )
        .slice(0, 6)
    : [];

  return (
    <header className="sticky top-0 z-40 bg-white/85 dark:bg-slate-950/85 backdrop-blur-xl border-b border-slate-200/80 dark:border-slate-800/80 shadow-xs transition-colors">
      {/* Rich Top Utility Strip */}
      <div className="hidden md:block bg-gradient-to-l from-teal-900 via-emerald-900 to-slate-900 dark:from-slate-950 dark:via-teal-950/90 dark:to-slate-950 text-teal-50 text-[11px] py-1.5 px-4 border-b border-white/10">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 truncate">
            <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-200">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-400" />
              </span>
              <span>داروخانه شبانه‌روزی فعال · اصالت کالا با استعلام TTAC</span>
            </span>
            <span className="text-teal-600" aria-hidden="true">
              |
            </span>
            <span className="truncate text-teal-100/90">{settings.announcementText}</span>
          </div>

          <div className="flex items-center gap-4 shrink-0">
            <button
              type="button"
              onClick={onOpenTracking}
              className="hover:text-emerald-300 transition-colors font-semibold cursor-pointer inline-flex items-center gap-1"
            >
              <PackageSearch className="w-3.5 h-3.5 text-emerald-300" />
              <span>پیگیری سفارش و نسخه</span>
            </button>
            <span className="text-teal-600" aria-hidden="true">
              |
            </span>
            <a
              href={`tel:${settings.phone}`}
              className="inline-flex items-center gap-1 hover:text-emerald-300 transition-colors font-medium"
            >
              <PhoneCall className="w-3.5 h-3.5 text-emerald-300" />
              <span>مشاوره داروساز: {toPersianDigits(settings.phone)}</span>
            </a>
          </div>
        </div>
      </div>

      {/* Main Bar */}
      <div className="max-w-7xl mx-auto px-3 sm:px-4 py-3">
        <div className="flex items-center justify-between gap-3 sm:gap-5">
          {/* Pharmacy Brand Emblem */}
          <button
            type="button"
            onClick={() => {
              if (isAdminView) onToggleAdminView();
              onSelectCategory('all');
            }}
            className="flex items-center gap-2.5 text-right cursor-pointer group shrink-0"
          >
            <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-2xl bg-gradient-to-br from-teal-500 via-emerald-600 to-teal-700 text-white flex items-center justify-center shadow-lg shadow-teal-600/25 group-hover:scale-105 transition-transform">
              <PlusSquare className="w-5 h-5 sm:w-6 sm:h-6" />
            </div>
            <div>
              <span className="block font-black text-base sm:text-lg tracking-tight text-slate-900 dark:text-white group-hover:text-teal-600 dark:group-hover:text-teal-400 transition-colors">
                {settings.storeName}
              </span>
              <span className="hidden sm:block text-[11px] text-slate-500 dark:text-slate-400 font-medium">
                {settings.tagline}
              </span>
            </div>
          </button>

          {/* Desktop Search Landmark */}
          {!isAdminView && (
            <search className="flex-1 max-w-xl relative hidden md:block">
              <div className="relative group">
                <input
                  type="search"
                  aria-label="جستجوی دارو و مکمل"
                  placeholder="جستجوی نام دارو، مکمل، برند یا کد IRC..."
                  value={searchQuery}
                  onChange={(e) => onSearchChange(e.target.value)}
                  onFocus={() => setIsSearchFocused(true)}
                  onBlur={() => setTimeout(() => setIsSearchFocused(false), 180)}
                  className="w-full bg-slate-100/90 dark:bg-slate-900/90 hover:bg-slate-100 dark:hover:bg-slate-900 focus:bg-white dark:focus:bg-slate-900 border border-slate-200/90 dark:border-slate-800 text-slate-800 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 text-xs sm:text-sm rounded-2xl py-2.5 pr-10 pl-9 focus:outline-none focus:ring-4 focus:ring-teal-500/15 focus:border-teal-500 transition-all"
                />
                <Search className="w-4 h-4 text-slate-400 group-focus-within:text-teal-500 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none transition-colors" />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => onSearchChange('')}
                    aria-label="پاک کردن جستجو"
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>

              {/* Live Autocomplete Dropdown */}
              {isSearchFocused && searchQuery.trim() !== '' && (
                <div className="absolute top-full mt-2 w-full bg-white dark:bg-slate-900 rounded-2xl shadow-2xl shadow-slate-950/20 border border-slate-200/90 dark:border-slate-800 py-2 z-50 overflow-hidden">
                  {searchResults.length === 0 ? (
                    <div className="px-4 py-6 text-center text-xs text-slate-500 dark:text-slate-400">
                      نتیجه‌ای برای «{searchQuery}» در داروخانه یافت نشد.
                    </div>
                  ) : (
                    <>
                      <div className="px-3.5 py-1.5 text-[11px] font-semibold text-slate-400 dark:text-slate-500 border-b border-slate-100 dark:border-slate-800">
                        نتایج پیشنهادی داروخانه ({toPersianDigits(searchResults.length)})
                      </div>
                      {searchResults.map((product) => (
                        <button
                          key={product.id}
                          type="button"
                          onMouseDown={() => {
                            onSelectProduct(product);
                            setIsSearchFocused(false);
                          }}
                          className="w-full text-right px-3.5 py-2.5 flex items-center justify-between gap-3 hover:bg-teal-50/60 dark:hover:bg-slate-800/80 transition-colors cursor-pointer"
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <img
                              src={product.image}
                              alt={product.name}
                              className="w-10 h-10 object-cover rounded-xl border border-slate-200 dark:border-slate-700 shrink-0 bg-white"
                            />
                            <div className="min-w-0">
                              <div className="text-xs font-bold text-slate-800 dark:text-slate-100 truncate">
                                {product.name}
                              </div>
                              <div className="text-[11px] text-slate-400 dark:text-slate-500 truncate">
                                {product.brand} · {product.dosageForm}
                              </div>
                            </div>
                          </div>
                          <div className="text-left shrink-0">
                            <div className="text-xs font-bold text-teal-700 dark:text-teal-400">
                              {formatPrice(product.discountPrice || product.price)}
                            </div>
                            <div className="text-[10px] text-slate-400">
                              {product.stock > 0 ? 'موجود در انبار' : 'ناموجود'}
                            </div>
                          </div>
                        </button>
                      ))}
                    </>
                  )}
                </div>
              )}
            </search>
          )}

          {/* Action Controls */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            {/* Prescription Upload */}
            {!isAdminView && (
              <button
                type="button"
                onClick={onOpenPrescription}
                className="hidden lg:inline-flex items-center gap-1.5 bg-gradient-to-l from-amber-500/15 to-orange-500/10 hover:from-amber-500/25 hover:to-orange-500/20 text-amber-900 dark:text-amber-300 border border-amber-300/70 dark:border-amber-500/30 px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer"
              >
                <FileText className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                <span>ثبت نسخه پزشک</span>
              </button>
            )}

            {/* Mobile Search Toggle */}
            {!isAdminView && (
              <button
                type="button"
                onClick={() => setMobileSearchOpen(!mobileSearchOpen)}
                aria-label="جستجو"
                className="md:hidden p-2 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              >
                <Search className="w-4 h-4" />
              </button>
            )}

            {/* Dark Mode Toggle Button */}
            <button
              type="button"
              onClick={onToggleTheme}
              title={isDark ? 'تغییر به حالت روشن' : 'تغییر به حالت تیره'}
              aria-label={isDark ? 'تغییر به حالت روشن' : 'تغییر به حالت تیره'}
              className="p-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-600 dark:text-amber-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-all cursor-pointer shadow-2xs"
            >
              {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            {/* Wishlist Filter Button */}
            {!isAdminView && (
              <button
                type="button"
                onClick={onToggleWishlistFilter}
                title="محصولات منتخب من"
                aria-label="علاقه‌مندی‌ها"
                className={`relative p-2 rounded-xl border transition-all cursor-pointer shadow-2xs ${
                  onlyWishlist
                    ? 'bg-rose-50 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 border-rose-200 dark:border-rose-800'
                    : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800'
                }`}
              >
                <Heart className={`w-4 h-4 ${onlyWishlist ? 'fill-rose-500 text-rose-500' : ''}`} />
                {wishlistCount > 0 && (
                  <span className="absolute -top-1.5 -left-1.5 bg-rose-500 text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center shadow-xs">
                    {toPersianDigits(wishlistCount)}
                  </span>
                )}
              </button>
            )}

            {/* Admin Panel Switch */}
            <button
              type="button"
              onClick={onToggleAdminView}
              className={`relative inline-flex items-center gap-1.5 px-2.5 sm:px-3.5 py-2 rounded-xl text-xs font-bold transition-all border cursor-pointer shadow-2xs ${
                isAdminView
                  ? 'bg-gradient-to-l from-teal-600 to-emerald-600 text-white border-teal-500 shadow-md shadow-teal-600/20'
                  : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 border-slate-200 dark:border-slate-800'
              }`}
              title={isAdminView ? 'بازگشت به فروشگاه' : 'پنل مدیریت داروخانه'}
            >
              <LayoutDashboard
                className={`w-4 h-4 ${isAdminView ? 'text-white' : 'text-teal-600 dark:text-teal-400'}`}
              />
              <span className="hidden sm:inline">{isAdminView ? 'فروشگاه' : 'پنل ادمین'}</span>
              {!isAdminView && pendingAdminActions > 0 && (
                <span
                  className="w-2 h-2 rounded-full bg-amber-500 ring-2 ring-white dark:ring-slate-900"
                  title="موارد منتظر بررسی در پنل"
                />
              )}
            </button>

            {/* User Account */}
            <button
              type="button"
              onClick={onOpenAuth}
              className="hidden sm:inline-flex items-center gap-1.5 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800 px-3 py-2 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-200 transition-colors cursor-pointer shadow-2xs"
            >
              <User className="w-4 h-4 text-teal-600 dark:text-teal-400" />
              <span className="hidden lg:inline">
                {user ? user.name?.split(' ')[0] || toPersianDigits(user.phone) : 'ورود'}
              </span>
            </button>

            {/* Cart Button */}
            {!isAdminView && (
              <button
                type="button"
                onClick={onOpenCart}
                className="relative inline-flex items-center gap-2 bg-gradient-to-l from-teal-600 to-emerald-600 hover:from-teal-500 hover:to-emerald-500 text-white px-3 sm:px-4 py-2 rounded-xl text-xs font-bold shadow-md shadow-teal-600/25 transition-all cursor-pointer"
              >
                <ShoppingBag className="w-4 h-4" />
                <span className="hidden xl:inline">
                  {cartCount > 0 ? formatPrice(cartTotal) : 'سبد خرید'}
                </span>
                <span className="hidden sm:inline xl:hidden">سبد</span>
                {cartCount > 0 && (
                  <span className="bg-white text-teal-800 text-[10px] font-black px-1.5 py-0.2 rounded-full min-w-4 text-center shadow-2xs">
                    {toPersianDigits(cartCount)}
                  </span>
                )}
              </button>
            )}

            {/* Mobile Menu Button */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label="منوی موبایل"
              className="md:hidden p-2 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Collapsible Search */}
        {!isAdminView && (mobileSearchOpen || searchQuery) && (
          <search className="mt-2.5 md:hidden">
            <div className="relative">
              <input
                type="search"
                autoFocus={mobileSearchOpen}
                aria-label="جستجوی دارو"
                placeholder="جستجوی دارو، مکمل، برند یا کد IRC..."
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                className="w-full bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs rounded-xl py-2.5 pr-9 pl-8 text-slate-800 dark:text-slate-100 focus:bg-white dark:focus:bg-slate-900 focus:outline-none focus:border-teal-500"
              />
              <Search className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2" />
              <button
                type="button"
                onClick={() => {
                  onSearchChange('');
                  setMobileSearchOpen(false);
                }}
                aria-label="بستن جستجو"
                className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </search>
        )}
      </div>

      {/* Rich Category Strip with Icons */}
      {!isAdminView && (
        <nav
          aria-label="دسته‌بندی محصولات داروخانه"
          className="border-t border-slate-100 dark:border-slate-800/80 bg-slate-50/70 dark:bg-slate-950/60 overflow-x-auto no-scrollbar"
        >
          <div className="max-w-7xl mx-auto px-3 sm:px-4 flex items-center gap-1.5 py-1.5 whitespace-nowrap">
            {CATEGORIES_CONFIG.map((cat) => {
              const isActive = activeCategory === cat.id && !onlyWishlist;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => onSelectCategory(cat.id)}
                  className={`px-3 py-1.5 rounded-xl text-xs inline-flex items-center gap-1.5 transition-all cursor-pointer ${
                    isActive
                      ? 'bg-gradient-to-l from-teal-600 to-emerald-600 text-white font-bold shadow-sm shadow-teal-600/20'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-white dark:hover:bg-slate-900 font-medium'
                  }`}
                >
                  <span className={isActive ? 'text-white' : 'text-teal-600 dark:text-teal-400'}>
                    {CATEGORY_ICONS[cat.id]}
                  </span>
                  <span>{cat.name}</span>
                </button>
              );
            })}
          </div>
        </nav>
      )}

      {/* Mobile Menu Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 p-3.5 space-y-2.5 shadow-xl">
          <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
            <span>{settings.tagline}</span>
            <a href={`tel:${settings.phone}`} className="font-mono text-teal-600 dark:text-teal-400 font-bold">
              {toPersianDigits(settings.phone)}
            </a>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => {
                onOpenPrescription();
                setMobileMenuOpen(false);
              }}
              className="flex items-center justify-center gap-1.5 bg-amber-50 dark:bg-amber-950/50 text-amber-900 dark:text-amber-300 border border-amber-200 dark:border-amber-800/60 p-2.5 rounded-xl text-xs font-bold cursor-pointer"
            >
              <FileText className="w-4 h-4" />
              <span>ثبت نسخه پزشک</span>
            </button>

            <button
              type="button"
              onClick={() => {
                onOpenTracking();
                setMobileMenuOpen(false);
              }}
              className="flex items-center justify-center gap-1.5 bg-slate-100 dark:bg-slate-900 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-800 p-2.5 rounded-xl text-xs font-bold cursor-pointer"
            >
              <PackageSearch className="w-4 h-4 text-teal-600 dark:text-teal-400" />
              <span>پیگیری سفارش</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              onOpenAuth();
              setMobileMenuOpen(false);
            }}
            className="w-full flex items-center justify-center gap-2 bg-slate-100 dark:bg-slate-900 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-800 p-2.5 rounded-xl text-xs font-semibold cursor-pointer"
          >
            <User className="w-4 h-4 text-teal-600 dark:text-teal-400" />
            <span>{user ? `حساب کاربری (${user.name})` : 'ورود / ثبت‌نام با شماره همراه'}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              onToggleAdminView();
              setMobileMenuOpen(false);
            }}
            className="w-full flex items-center justify-center gap-2 bg-gradient-to-l from-teal-600 to-emerald-600 text-white p-2.5 rounded-xl text-xs font-bold cursor-pointer shadow-sm"
          >
            <LayoutDashboard className="w-4 h-4" />
            <span>{isAdminView ? 'بازگشت به فروشگاه' : 'ورود به پنل مدیریت داروخانه'}</span>
          </button>
        </div>
      )}
    </header>
  );
};
