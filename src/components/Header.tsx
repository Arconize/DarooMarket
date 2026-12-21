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
} from 'lucide-react';
import { Product, StoreSettings, UserSession } from '../types/pharmacy';
import { CATEGORIES_CONFIG } from '../data/mockData';
import { formatPrice, toPersianDigits } from '../utils/formatters';

interface HeaderProps {
  settings: StoreSettings;
  cartCount: number;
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

export const Header: React.FC<HeaderProps> = ({
  settings,
  cartCount,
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
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200/80">
      {/* Slim Clinical Utility Bar */}
      <div className="hidden md:block bg-teal-900 text-teal-50 text-[11px] py-1.5 px-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 truncate">
            <span className="inline-flex items-center gap-1.5 font-medium text-teal-200">
              <ShieldCheck className="w-3.5 h-3.5 text-teal-300 shrink-0" />
              <span>اصالت کالا با استعلام رسمی TTAC</span>
            </span>
            <span className="text-teal-600" aria-hidden="true">
              |
            </span>
            <span className="truncate">{settings.announcementText}</span>
          </div>

          <div className="flex items-center gap-4 shrink-0">
            <button
              type="button"
              onClick={onOpenTracking}
              className="hover:text-white transition-colors font-medium cursor-pointer"
            >
              پیگیری سفارش و نسخه
            </button>
            <span className="text-teal-600" aria-hidden="true">
              |
            </span>
            <a
              href={`tel:${settings.phone}`}
              className="inline-flex items-center gap-1 hover:text-white transition-colors"
            >
              <PhoneCall className="w-3.5 h-3.5 text-teal-300" />
              <span>مشاوره داروساز: {toPersianDigits(settings.phone)}</span>
            </a>
          </div>
        </div>
      </div>

      {/* Main Header Row */}
      <div className="max-w-7xl mx-auto px-3 sm:px-4 py-3">
        <div className="flex items-center justify-between gap-3 sm:gap-5">
          {/* Pharmacy Brand */}
          <button
            type="button"
            onClick={() => {
              if (isAdminView) onToggleAdminView();
              onSelectCategory('all');
            }}
            className="flex items-center gap-2.5 text-right cursor-pointer group shrink-0"
          >
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-teal-600 text-white flex items-center justify-center shadow-xs group-hover:bg-teal-700 transition-colors">
              <PlusSquare className="w-5 h-5" />
            </div>
            <div>
              <span className="block font-black text-sm sm:text-lg tracking-tight text-slate-900">
                {settings.storeName}
              </span>
              <span className="hidden sm:block text-[11px] text-slate-500">
                {settings.tagline}
              </span>
            </div>
          </button>

          {/* Desktop Search Landmark */}
          {!isAdminView && (
            <search className="flex-1 max-w-xl relative hidden md:block">
              <div className="relative">
                <input
                  type="search"
                  aria-label="جستجوی دارو و مکمل"
                  placeholder="جستجوی نام دارو، مکمل، برند یا کد IRC..."
                  value={searchQuery}
                  onChange={(e) => onSearchChange(e.target.value)}
                  onFocus={() => setIsSearchFocused(true)}
                  onBlur={() => setTimeout(() => setIsSearchFocused(false), 180)}
                  className="w-full bg-slate-100/80 hover:bg-slate-100 focus:bg-white border border-slate-200/90 text-slate-800 placeholder:text-slate-400 text-xs sm:text-sm rounded-xl py-2.5 pr-10 pl-8 focus:outline-none focus:ring-2 focus:ring-teal-500/15 focus:border-teal-600 transition-all"
                />
                <Search className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => onSearchChange('')}
                    aria-label="پاک کردن جستجو"
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>

              {/* Live Autocomplete Dropdown */}
              {isSearchFocused && searchQuery.trim() !== '' && (
                <div className="absolute top-full mt-2 w-full bg-white rounded-2xl shadow-xl border border-slate-200/90 py-2 z-50 overflow-hidden">
                  {searchResults.length === 0 ? (
                    <div className="px-4 py-5 text-center text-xs text-slate-500">
                      نتیجه‌ای برای «{searchQuery}» یافت نشد.
                    </div>
                  ) : (
                    <>
                      <div className="px-3.5 py-1.5 text-[11px] font-semibold text-slate-400 border-b border-slate-100">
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
                          className="w-full text-right px-3.5 py-2.5 flex items-center justify-between gap-3 hover:bg-slate-50 transition-colors cursor-pointer"
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <img
                              src={product.image}
                              alt={product.name}
                              className="w-9 h-9 object-cover rounded-lg border border-slate-200 shrink-0"
                            />
                            <div className="min-w-0">
                              <div className="text-xs font-bold text-slate-800 truncate">
                                {product.name}
                              </div>
                              <div className="text-[11px] text-slate-400 truncate">
                                {product.brand} · {product.dosageForm}
                              </div>
                            </div>
                          </div>
                          <div className="text-left shrink-0">
                            <div className="text-xs font-bold text-teal-700">
                              {formatPrice(product.discountPrice || product.price)}
                            </div>
                            <div className="text-[10px] text-slate-400">
                              {product.stock > 0 ? 'موجود' : 'ناموجود'}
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
                className="hidden lg:inline-flex items-center gap-1.5 bg-teal-50 hover:bg-teal-100/80 text-teal-800 border border-teal-200/80 px-3 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer"
              >
                <FileText className="w-4 h-4 text-teal-700" />
                <span>ثبت نسخه پزشک</span>
              </button>
            )}

            {/* Order & Rx Tracking */}
            {!isAdminView && (
              <button
                type="button"
                onClick={onOpenTracking}
                title="پیگیری سفارش و نسخه"
                className="hidden sm:inline-flex items-center gap-1.5 bg-slate-100 hover:bg-slate-200/80 text-slate-700 px-3 py-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer"
              >
                <PackageSearch className="w-4 h-4 text-slate-600" />
                <span className="hidden xl:inline">پیگیری</span>
              </button>
            )}

            {/* Mobile Search Toggle */}
            {!isAdminView && (
              <button
                type="button"
                onClick={() => setMobileSearchOpen(!mobileSearchOpen)}
                aria-label="جستجو"
                className="md:hidden p-2 rounded-xl text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
              >
                <Search className="w-4 h-4" />
              </button>
            )}

            {/* Wishlist Filter Button */}
            {!isAdminView && (
              <button
                type="button"
                onClick={onToggleWishlistFilter}
                title="محصولات منتخب من"
                aria-label="علاقه‌مندی‌ها"
                className={`relative p-2 rounded-xl border transition-colors cursor-pointer ${
                  onlyWishlist
                    ? 'bg-rose-50 text-rose-600 border-rose-200'
                    : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                }`}
              >
                <Heart className={`w-4 h-4 ${onlyWishlist ? 'fill-rose-500 text-rose-500' : ''}`} />
                {wishlistCount > 0 && (
                  <span className="absolute -top-1 -left-1 bg-rose-500 text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                    {toPersianDigits(wishlistCount)}
                  </span>
                )}
              </button>
            )}

            {/* Admin Panel Switch */}
            <button
              type="button"
              onClick={onToggleAdminView}
              className={`relative inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-2 rounded-xl text-xs font-bold transition-colors border cursor-pointer ${
                isAdminView
                  ? 'bg-slate-900 text-white border-slate-900'
                  : 'bg-white text-slate-700 hover:bg-slate-50 border-slate-200'
              }`}
              title={isAdminView ? 'بازگشت به فروشگاه' : 'پنل مدیریت داروخانه'}
            >
              <LayoutDashboard
                className={`w-4 h-4 ${isAdminView ? 'text-teal-400' : 'text-teal-600'}`}
              />
              <span className="hidden sm:inline">{isAdminView ? 'فروشگاه' : 'مدیریت'}</span>
              {!isAdminView && pendingAdminActions > 0 && (
                <span className="w-2 h-2 rounded-full bg-amber-500" title="موارد منتظر بررسی در پنل" />
              )}
            </button>

            {/* User Account */}
            <button
              type="button"
              onClick={onOpenAuth}
              className="hidden sm:inline-flex items-center gap-1.5 bg-white hover:bg-slate-50 border border-slate-200 px-3 py-2 rounded-xl text-xs font-semibold text-slate-700 transition-colors cursor-pointer"
            >
              <User className="w-4 h-4 text-slate-500" />
              <span className="hidden lg:inline">
                {user ? user.name?.split(' ')[0] || toPersianDigits(user.phone) : 'ورود'}
              </span>
            </button>

            {/* Cart Button */}
            {!isAdminView && (
              <button
                type="button"
                onClick={onOpenCart}
                className="relative inline-flex items-center gap-1.5 bg-teal-600 hover:bg-teal-700 text-white px-3 sm:px-3.5 py-2 rounded-xl text-xs font-bold shadow-xs transition-colors cursor-pointer"
              >
                <ShoppingBag className="w-4 h-4" />
                <span className="hidden sm:inline">سبد خرید</span>
                {cartCount > 0 && (
                  <span className="bg-white text-teal-800 text-[10px] font-black px-1.5 py-0.2 rounded-full min-w-4 text-center">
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
              className="md:hidden p-2 text-slate-600 hover:bg-slate-100 rounded-xl transition-colors cursor-pointer"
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
                className="w-full bg-slate-100 border border-slate-200 text-xs rounded-xl py-2 pr-9 pl-8 text-slate-800 focus:bg-white focus:outline-none focus:border-teal-600"
              />
              <Search className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2" />
              <button
                type="button"
                onClick={() => {
                  onSearchChange('');
                  setMobileSearchOpen(false);
                }}
                aria-label="بستن جستجو"
                className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </search>
        )}
      </div>

      {/* Clean Single-Row Category Strip */}
      {!isAdminView && (
        <nav
          aria-label="دسته‌بندی محصولات داروخانه"
          className="border-t border-slate-100 bg-white overflow-x-auto no-scrollbar"
        >
          <div className="max-w-7xl mx-auto px-3 sm:px-4 flex items-center gap-1 py-1.5 whitespace-nowrap">
            {CATEGORIES_CONFIG.map((cat) => {
              const isActive = activeCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => onSelectCategory(cat.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-teal-50 text-teal-800 font-bold'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50 font-medium'
                  }`}
                >
                  {cat.name}
                </button>
              );
            })}
          </div>
        </nav>
      )}

      {/* Mobile Menu Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-slate-200 bg-white p-3.5 space-y-2 shadow-lg">
          <div className="flex items-center justify-between pb-2 border-b border-slate-100 text-xs text-slate-500">
            <span>{settings.tagline}</span>
            <a href={`tel:${settings.phone}`} className="font-mono text-teal-700 font-bold">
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
              className="flex items-center justify-center gap-1.5 bg-teal-50 text-teal-800 border border-teal-200 p-2.5 rounded-xl text-xs font-bold cursor-pointer"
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
              className="flex items-center justify-center gap-1.5 bg-slate-100 text-slate-800 p-2.5 rounded-xl text-xs font-bold cursor-pointer"
            >
              <PackageSearch className="w-4 h-4" />
              <span>پیگیری سفارش</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              onOpenAuth();
              setMobileMenuOpen(false);
            }}
            className="w-full flex items-center justify-center gap-2 bg-slate-100 text-slate-800 p-2.5 rounded-xl text-xs font-semibold cursor-pointer"
          >
            <User className="w-4 h-4" />
            <span>{user ? `حساب کاربری (${user.name})` : 'ورود / ثبت‌نام با شماره همراه'}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              onToggleAdminView();
              setMobileMenuOpen(false);
            }}
            className="w-full flex items-center justify-center gap-2 bg-slate-900 text-white p-2.5 rounded-xl text-xs font-bold cursor-pointer"
          >
            <LayoutDashboard className="w-4 h-4 text-teal-400" />
            <span>{isAdminView ? 'بازگشت به فروشگاه' : 'ورود به پنل مدیریت داروخانه'}</span>
          </button>
        </div>
      )}
    </header>
  );
};
