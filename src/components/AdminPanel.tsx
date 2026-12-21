import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  LayoutDashboard,
  Package,
  ShoppingBag,
  MessageSquare,
  FileText,
  Plus,
  Search,
  Trash2,
  Edit3,
  Check,
  X,
  Eye,
  EyeOff,
  TrendingUp,
  AlertTriangle,
  Truck,
  Copy,
  Save,
  CheckCircle2,
  Clock,
  Printer,
  Upload,
  ImagePlus,
  Star,
  Tag,
  Users,
  Settings,
  Download,
  RotateCcw,
  ArrowUpRight,
  Link2,
  ChevronLeft,
  MapPin,
  CreditCard,
  ShieldCheck,
  Sun,
  Moon,
  Monitor,
} from 'lucide-react';
import {
  Product,
  ProductCategory,
  Order,
  OrderStatus,
  Review,
  PrescriptionRequest,
  PrescriptionStatus,
  Coupon,
  StoreSettings,
} from '../types/pharmacy';
import {
  formatPrice,
  toPersianDigits,
  toEnglishDigits,
  calculateDiscountPercent,
  CATEGORY_LABELS,
  ORDER_STATUS_META,
  PRESCRIPTION_STATUS_META,
  INSURANCE_LABELS,
} from '../utils/formatters';
import { SHIPPING_METHODS } from '../data/mockData';
import { compressImageFile } from '../utils/imageUpload';
import { ThemePreference } from '../utils/theme';
import { ModalDialog } from './ModalDialog';

interface AdminPanelProps {
  products: Product[];
  onAddProduct: (product: Product) => void;
  onUpdateProduct: (product: Product) => void;
  onDeleteProduct: (productId: string) => void;
  orders: Order[];
  onUpdateOrder: (
    orderId: string,
    updates: Partial<Pick<Order, 'status' | 'shippingTrackingCode' | 'adminNotes'>>
  ) => void;
  reviews: Review[];
  onApproveReview: (reviewId: string, approved: boolean) => void;
  onDeleteReview: (reviewId: string) => void;
  onReplyReview: (reviewId: string, reply: string) => void;
  prescriptions: PrescriptionRequest[];
  onUpdatePrescription: (
    presId: string,
    updates: Partial<Pick<PrescriptionRequest, 'status' | 'pharmacistNotes' | 'estimatedPrice'>>
  ) => void;
  coupons: Coupon[];
  onAddCoupon: (coupon: Coupon) => void;
  onToggleCoupon: (couponId: string) => void;
  onDeleteCoupon: (couponId: string) => void;
  settings: StoreSettings;
  onUpdateSettings: (settings: StoreSettings) => void;
  themePreference: ThemePreference;
  onChangeThemePreference: (pref: ThemePreference) => void;
  onImportBackup: (data: {
    products?: Product[];
    orders?: Order[];
    reviews?: Review[];
    prescriptions?: PrescriptionRequest[];
    coupons?: Coupon[];
    settings?: StoreSettings;
  }) => void;
  onResetDemoData: () => void;
  onSwitchToStore: () => void;
}

type AdminTab =
  | 'dashboard'
  | 'products'
  | 'orders'
  | 'prescriptions'
  | 'reviews'
  | 'coupons'
  | 'customers'
  | 'settings';

const EMPTY_PRODUCT_FORM: Omit<Product, 'id' | 'slug'> = {
  name: '',
  englishName: '',
  category: 'supplements',
  subcategory: 'مولتی‌ویتامین و مکمل',
  brand: '',
  price: 350000,
  discountPrice: undefined,
  stock: 25,
  ircCode: '',
  sku: '',
  description: '',
  shortDescription: '',
  usageInstructions: 'روزانه یک عدد همراه با غذا و یک لیوان آب میل شود.',
  warnings: '',
  expiryDate: '۱۴۰۷/۰۶',
  ingredients: [],
  dosageForm: 'قرص',
  countryOfOrigin: 'ایران',
  image: '',
  images: [],
  rating: 4.9,
  reviewCount: 0,
  isPopular: false,
  isSpecialOffer: false,
  requiresPrescription: false,
  isActive: true,
};

const INPUT_CLASS =
  'w-full bg-slate-50 dark:bg-slate-800/90 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 rounded-xl p-2.5 focus:outline-none focus:border-teal-500 transition-colors';

export const AdminPanel: React.FC<AdminPanelProps> = ({
  products,
  onAddProduct,
  onUpdateProduct,
  onDeleteProduct,
  orders,
  onUpdateOrder,
  reviews,
  onApproveReview,
  onDeleteReview,
  onReplyReview,
  prescriptions,
  onUpdatePrescription,
  coupons,
  onAddCoupon,
  onToggleCoupon,
  onDeleteCoupon,
  settings,
  onUpdateSettings,
  themePreference,
  onChangeThemePreference,
  onImportBackup,
  onResetDemoData,
  onSwitchToStore,
}) => {
  const [activeTab, setActiveTab] = useState<AdminTab>('dashboard');

  // Products Filter & Sort State
  const [productSearch, setProductSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [stockFilter, setStockFilter] = useState<'all' | 'low' | 'out' | 'discounted' | 'hidden'>(
    'all'
  );

  // Product Add/Edit Modal State
  const [isProductModalOpen, setIsProductModalOpen] = useState(false);
  const [editingProductId, setEditingProductId] = useState<string | null>(null);
  const [productForm, setProductForm] = useState<Omit<Product, 'id' | 'slug'>>(EMPTY_PRODUCT_FORM);
  const [ingredientInput, setIngredientInput] = useState('');
  const [imageUrlInput, setImageUrlInput] = useState('');
  const [isDraggingImage, setIsDraggingImage] = useState(false);
  const [imageUploadError, setImageUploadError] = useState<string | null>(null);
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const [deleteConfirmProduct, setDeleteConfirmProduct] = useState<Product | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Orders Filter & Inspection Modal State
  const [orderSearch, setOrderSearch] = useState('');
  const [orderStatusFilter, setOrderStatusFilter] = useState<'all' | OrderStatus>('all');
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);
  const [orderTrackingDraft, setOrderTrackingDraft] = useState('');
  const [orderNotesDraft, setOrderNotesDraft] = useState('');

  // Prescriptions Filter & Modal State
  const [prescriptionFilter, setPrescriptionFilter] = useState<'all' | PrescriptionStatus>('all');
  const [selectedPrescriptionId, setSelectedPrescriptionId] = useState<string | null>(null);
  const [rxStatusDraft, setRxStatusDraft] = useState<PrescriptionStatus>('pending_review');
  const [rxPriceDraft, setRxPriceDraft] = useState<string>('');
  const [rxNotesDraft, setRxNotesDraft] = useState<string>('');
  const [isRxImageZoomed, setIsRxImageZoomed] = useState(false);

  // Reviews Filter & Reply State
  const [reviewFilter, setReviewFilter] = useState<'all' | 'pending' | 'approved'>('all');
  const [replyingReviewId, setReplyingReviewId] = useState<string | null>(null);
  const [pharmacistReplyText, setPharmacistReplyText] = useState('');

  // Coupons Form State
  const [newCoupon, setNewCoupon] = useState({
    code: '',
    type: 'percent' as 'percent' | 'fixed',
    value: 10,
    minOrderAmount: 300000,
    maxDiscount: 300000,
    usageLimit: 100,
    description: '',
  });

  // Settings Draft
  const [settingsDraft, setSettingsDraft] = useState<StoreSettings>(settings);
  const backupInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setSettingsDraft(settings);
  }, [settings]);

  // Derived KPIs
  const validOrders = useMemo(() => orders.filter((o) => o.status !== 'canceled'), [orders]);
  const totalRevenue = useMemo(
    () => validOrders.reduce((sum, o) => sum + o.finalAmount, 0),
    [validOrders]
  );
  const avgOrderValue = validOrders.length > 0 ? Math.round(totalRevenue / validOrders.length) : 0;
  const actionableOrdersCount = useMemo(
    () => orders.filter((o) => o.status === 'paid' || o.status === 'preparing').length,
    [orders]
  );
  const pendingRxCount = useMemo(
    () =>
      prescriptions.filter((p) => p.status === 'pending_review' || p.status === 'pricing').length,
    [prescriptions]
  );
  const lowStockProducts = useMemo(() => products.filter((p) => p.stock < 10), [products]);
  const pendingReviewsCount = useMemo(
    () => reviews.filter((r) => !r.isApproved).length,
    [reviews]
  );

  // Category breakdown
  const categoryStats = useMemo(() => {
    const map = new Map<ProductCategory, { count: number; stock: number }>();
    (Object.keys(CATEGORY_LABELS) as ProductCategory[]).forEach((cat) => {
      map.set(cat, { count: 0, stock: 0 });
    });
    products.forEach((p) => {
      const prev = map.get(p.category) || { count: 0, stock: 0 };
      map.set(p.category, { count: prev.count + 1, stock: prev.stock + p.stock });
    });
    return Array.from(map.entries()).map(([category, data]) => ({
      category,
      label: CATEGORY_LABELS[category],
      ...data,
    }));
  }, [products]);

  // Filtered Products
  const filteredProducts = useMemo(() => {
    const q = productSearch.trim().toLowerCase();
    return products.filter((p) => {
      const matchesSearch =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.englishName.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q) ||
        p.ircCode.includes(q) ||
        p.sku.toLowerCase().includes(q);
      const matchesCategory = categoryFilter === 'all' || p.category === categoryFilter;
      const matchesStock =
        stockFilter === 'all'
          ? true
          : stockFilter === 'low'
          ? p.stock > 0 && p.stock < 10
          : stockFilter === 'out'
          ? p.stock <= 0
          : stockFilter === 'discounted'
          ? Boolean(p.discountPrice && p.discountPrice < p.price)
          : p.isActive === false;
      return matchesSearch && matchesCategory && matchesStock;
    });
  }, [products, productSearch, categoryFilter, stockFilter]);

  // Filtered Orders
  const filteredOrders = useMemo(() => {
    const q = toEnglishDigits(orderSearch.trim()).toLowerCase();
    return orders.filter((o) => {
      const matchesStatus = orderStatusFilter === 'all' || o.status === orderStatusFilter;
      const matchesQuery =
        !q ||
        o.orderNumber.toLowerCase().includes(q) ||
        o.address.recipientName.toLowerCase().includes(q) ||
        toEnglishDigits(o.address.phone).includes(q) ||
        o.address.city.toLowerCase().includes(q) ||
        (o.shippingTrackingCode && o.shippingTrackingCode.toLowerCase().includes(q));
      return matchesStatus && matchesQuery;
    });
  }, [orders, orderSearch, orderStatusFilter]);

  const selectedOrder = useMemo(
    () => orders.find((o) => o.id === selectedOrderId) || null,
    [orders, selectedOrderId]
  );

  const selectedPrescription = useMemo(
    () => prescriptions.find((p) => p.id === selectedPrescriptionId) || null,
    [prescriptions, selectedPrescriptionId]
  );

  const customers = useMemo(() => {
    const byPhone = new Map<
      string,
      {
        name: string;
        phone: string;
        city: string;
        province: string;
        ordersCount: number;
        totalSpent: number;
        lastOrderDate: string;
      }
    >();

    orders.forEach((ord) => {
      const normalizedPhone = toEnglishDigits(ord.address.phone);
      const existing = byPhone.get(normalizedPhone);
      const spent = ord.status !== 'canceled' ? ord.finalAmount : 0;
      if (existing) {
        existing.ordersCount += 1;
        existing.totalSpent += spent;
      } else {
        byPhone.set(normalizedPhone, {
          name: ord.address.recipientName,
          phone: ord.address.phone,
          city: ord.address.city,
          province: ord.address.province,
          ordersCount: 1,
          totalSpent: spent,
          lastOrderDate: ord.date,
        });
      }
    });

    return Array.from(byPhone.values()).sort((a, b) => b.totalSpent - a.totalSpent);
  }, [orders]);

  const openCreateProductModal = () => {
    setEditingProductId(null);
    setProductForm({
      ...EMPTY_PRODUCT_FORM,
      ircCode: String(Math.floor(10000000000000 + Math.random() * 89999999999999)),
      sku: `DKH-${Math.floor(1000 + Math.random() * 9000)}`,
    });
    setIngredientInput('');
    setImageUrlInput('');
    setImageUploadError(null);
    setIsProductModalOpen(true);
  };

  const openEditProductModal = (prod: Product) => {
    setEditingProductId(prod.id);
    const gallery =
      prod.images && prod.images.length > 0 ? prod.images : prod.image ? [prod.image] : [];
    setProductForm({
      name: prod.name,
      englishName: prod.englishName,
      category: prod.category,
      subcategory: prod.subcategory,
      brand: prod.brand,
      price: prod.price,
      discountPrice: prod.discountPrice,
      stock: prod.stock,
      ircCode: prod.ircCode,
      sku: prod.sku,
      description: prod.description,
      shortDescription: prod.shortDescription,
      usageInstructions: prod.usageInstructions,
      warnings: prod.warnings || '',
      expiryDate: prod.expiryDate || '',
      ingredients: [...prod.ingredients],
      dosageForm: prod.dosageForm,
      countryOfOrigin: prod.countryOfOrigin,
      image: prod.image,
      images: gallery,
      rating: prod.rating,
      reviewCount: prod.reviewCount,
      isPopular: Boolean(prod.isPopular),
      isSpecialOffer: Boolean(prod.isSpecialOffer),
      requiresPrescription: Boolean(prod.requiresPrescription),
      isActive: prod.isActive !== false,
    });
    setIngredientInput('');
    setImageUrlInput('');
    setImageUploadError(null);
    setIsProductModalOpen(true);
  };

  const handleDuplicateProduct = (prod: Product) => {
    const copy: Product = {
      ...prod,
      id: `prod-${Date.now()}`,
      name: `${prod.name} (کپی)`,
      sku: `${prod.sku}-COPY`,
      slug: `${prod.slug}-${Date.now()}`,
    };
    onAddProduct(copy);
  };

  const handleFilesSelected = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setImageUploadError(null);
    setIsUploadingImage(true);
    try {
      const uploadedUrls: string[] = [];
      for (const file of Array.from(files)) {
        const dataUrl = await compressImageFile(file, 760, 0.82);
        uploadedUrls.push(dataUrl);
      }
      setProductForm((prev) => {
        const currentGallery =
          prev.images && prev.images.length > 0
            ? [...prev.images]
            : prev.image
            ? [prev.image]
            : [];
        const merged = [...currentGallery, ...uploadedUrls];
        return {
          ...prev,
          image: prev.image || merged[0] || '',
          images: merged,
        };
      });
    } catch (err: any) {
      setImageUploadError(err?.message || 'خطا در پردازش تصویر انتخاب‌شده.');
    } finally {
      setIsUploadingImage(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleAddImageByUrl = () => {
    const trimmed = imageUrlInput.trim();
    if (!trimmed) return;
    setProductForm((prev) => {
      const currentGallery =
        prev.images && prev.images.length > 0
          ? [...prev.images]
          : prev.image
          ? [prev.image]
          : [];
      const merged = currentGallery.includes(trimmed)
        ? currentGallery
        : [...currentGallery, trimmed];
      return {
        ...prev,
        image: prev.image || trimmed,
        images: merged,
      };
    });
    setImageUrlInput('');
    setImageUploadError(null);
  };

  const handleRemoveGalleryImage = (imgToRemove: string) => {
    setProductForm((prev) => {
      const remaining = (prev.images || []).filter((img) => img !== imgToRemove);
      const nextPrimary = prev.image === imgToRemove ? remaining[0] || '' : prev.image;
      return {
        ...prev,
        image: nextPrimary,
        images: remaining,
      };
    });
  };

  const handleSetPrimaryImage = (img: string) => {
    setProductForm((prev) => ({
      ...prev,
      image: img,
    }));
  };

  const handleAddIngredient = () => {
    const parts = ingredientInput
      .split(/[،,]/)
      .map((s) => s.trim())
      .filter(Boolean);
    if (parts.length === 0) return;
    setProductForm((prev) => ({
      ...prev,
      ingredients: Array.from(new Set([...prev.ingredients, ...parts])),
    }));
    setIngredientInput('');
  };

  const handleSaveProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!productForm.name.trim() || !productForm.brand.trim() || productForm.price <= 0) {
      setImageUploadError('لطفاً نام محصول، برند و قیمت معتبر را وارد کنید.');
      return;
    }

    const fallbackImage =
      'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=600&auto=format&fit=crop&q=80';
    const primaryImage = productForm.image || productForm.images?.[0] || fallbackImage;
    const gallery =
      productForm.images && productForm.images.length > 0
        ? Array.from(new Set([primaryImage, ...productForm.images]))
        : [primaryImage];

    const pendingIng = ingredientInput
      .split(/[،,]/)
      .map((s) => s.trim())
      .filter(Boolean);
    const finalIngredients =
      productForm.ingredients.length > 0 || pendingIng.length > 0
        ? Array.from(new Set([...productForm.ingredients, ...pendingIng]))
        : ['ترکیبات استاندارد دارویی'];

    const normalizedDiscount =
      productForm.discountPrice &&
      productForm.discountPrice > 0 &&
      productForm.discountPrice < productForm.price
        ? Number(productForm.discountPrice)
        : undefined;

    if (editingProductId) {
      const existing = products.find((p) => p.id === editingProductId);
      const updated: Product = {
        id: editingProductId,
        slug:
          existing?.slug ||
          productForm.englishName.toLowerCase().replace(/\s+/g, '-') ||
          `prod-${editingProductId}`,
        ...productForm,
        price: Number(productForm.price),
        discountPrice: normalizedDiscount,
        stock: Math.max(0, Number(productForm.stock)),
        image: primaryImage,
        images: gallery,
        ingredients: finalIngredients,
      };
      onUpdateProduct(updated);
    } else {
      const created: Product = {
        id: `prod-${Date.now()}`,
        slug: (productForm.englishName || productForm.name)
          .toLowerCase()
          .replace(/[^a-z0-9\u0600-\u06FF]+/g, '-'),
        ...productForm,
        englishName: productForm.englishName.trim() || productForm.name.trim(),
        price: Number(productForm.price),
        discountPrice: normalizedDiscount,
        stock: Math.max(0, Number(productForm.stock)),
        ircCode:
          productForm.ircCode.trim() ||
          String(Math.floor(10000000000000 + Math.random() * 89999999999999)),
        sku: productForm.sku.trim() || `DKH-${Math.floor(1000 + Math.random() * 9000)}`,
        shortDescription:
          productForm.shortDescription.trim() ||
          productForm.description.trim().slice(0, 110) ||
          'فرآورده سلامت‌محور دارای کد اصالت سازمان غذا و دارو',
        description:
          productForm.description.trim() ||
          productForm.shortDescription.trim() ||
          'فرآورده استاندارد عرضه شده در داروخانه آنلاین.',
        image: primaryImage,
        images: gallery,
        ingredients: finalIngredients,
      };
      onAddProduct(created);
    }

    setIsProductModalOpen(false);
  };

  const openOrderModal = (order: Order) => {
    setSelectedOrderId(order.id);
    setOrderTrackingDraft(order.shippingTrackingCode || '');
    setOrderNotesDraft(order.adminNotes || '');
  };

  const getNextOrderStatus = (status: OrderStatus): OrderStatus | null => {
    if (status === 'pending_payment') return 'paid';
    if (status === 'paid') return 'preparing';
    if (status === 'preparing') return 'shipped';
    if (status === 'shipped') return 'delivered';
    return null;
  };

  const handleExportOrdersCsv = () => {
    const headers = [
      'OrderNumber',
      'Date',
      'Recipient',
      'Phone',
      'City',
      'Status',
      'TotalAmount',
      'TrackingCode',
    ];
    const rows = filteredOrders.map((o) => [
      o.orderNumber,
      o.date,
      `"${o.address.recipientName}"`,
      o.address.phone,
      `"${o.address.city}"`,
      o.status,
      o.finalAmount,
      o.shippingTrackingCode || '',
    ]);
    const csv = '\uFEFF' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `daroomarket-orders-${Date.now()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const openPrescriptionModal = (rx: PrescriptionRequest) => {
    setSelectedPrescriptionId(rx.id);
    setRxStatusDraft(rx.status);
    setRxPriceDraft(rx.estimatedPrice ? String(rx.estimatedPrice) : '');
    setRxNotesDraft(rx.pharmacistNotes || '');
    setIsRxImageZoomed(false);
  };

  const handleDownloadBackup = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      products,
      orders,
      reviews,
      prescriptions,
      coupons,
      settings,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `daroomarket-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportBackupFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        onImportBackup(parsed);
        if (parsed.settings) {
          setSettingsDraft(parsed.settings);
        }
      } catch {
        alert('فایل پشتیبان انتخاب‌شده معتبر نیست.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const navItems: {
    id: AdminTab;
    label: string;
    icon: React.ReactNode;
    badge?: number;
    badgeColor?: string;
  }[] = [
    { id: 'dashboard', label: 'پیشخوان مدیریتی', icon: <LayoutDashboard className="w-4 h-4" /> },
    {
      id: 'products',
      label: 'داروها و انبار',
      icon: <Package className="w-4 h-4" />,
      badge: lowStockProducts.length > 0 ? lowStockProducts.length : undefined,
      badgeColor: 'bg-rose-100 dark:bg-rose-950/70 text-rose-700 dark:text-rose-300',
    },
    {
      id: 'orders',
      label: 'سفارش‌ها و ارسال',
      icon: <ShoppingBag className="w-4 h-4" />,
      badge: actionableOrdersCount > 0 ? actionableOrdersCount : undefined,
      badgeColor: 'bg-amber-100 dark:bg-amber-950/70 text-amber-800 dark:text-amber-300',
    },
    {
      id: 'prescriptions',
      label: 'نسخه‌های پزشکی',
      icon: <FileText className="w-4 h-4" />,
      badge: pendingRxCount > 0 ? pendingRxCount : undefined,
      badgeColor: 'bg-sky-100 dark:bg-sky-950/70 text-sky-800 dark:text-sky-300',
    },
    {
      id: 'reviews',
      label: 'نظرات و پرسش‌ها',
      icon: <MessageSquare className="w-4 h-4" />,
      badge: pendingReviewsCount > 0 ? pendingReviewsCount : undefined,
      badgeColor: 'bg-purple-100 dark:bg-purple-950/70 text-purple-800 dark:text-purple-300',
    },
    { id: 'coupons', label: 'کدهای تخفیف', icon: <Tag className="w-4 h-4" /> },
    { id: 'customers', label: 'مشتریان داروخانه', icon: <Users className="w-4 h-4" /> },
    { id: 'settings', label: 'تنظیمات و ظاهر', icon: <Settings className="w-4 h-4" /> },
  ];

  const liveDiscountPercent = calculateDiscountPercent(productForm.price, productForm.discountPrice);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 transition-colors" dir="rtl">
      <div className="max-w-7xl mx-auto px-4 py-6 space-y-6">
        {/* Executive Gradient Admin Header */}
        <div className="bg-gradient-to-l from-slate-900 via-teal-950 to-slate-900 rounded-3xl border border-teal-800/50 p-5 sm:p-6 flex flex-wrap items-center justify-between gap-4 shadow-xl text-white">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-teal-500 to-emerald-600 text-white flex items-center justify-center shadow-lg shadow-teal-500/25">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-base sm:text-xl font-black text-white">
                  پنل جامع مدیریت {settings.storeName}
                </h1>
                <span className="text-[11px] bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 px-2.5 py-0.5 rounded-full font-bold">
                  مسئول فنی فعال
                </span>
              </div>
              <p className="text-xs text-teal-200/80 mt-0.5">
                {settings.pharmacistName} · {settings.licenseNumber}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={openCreateProductModal}
              className="bg-gradient-to-l from-teal-500 to-emerald-500 hover:from-teal-400 hover:to-emerald-400 text-slate-950 px-4 py-2.5 rounded-xl text-xs font-black flex items-center gap-1.5 shadow-md shadow-teal-500/25 transition-all cursor-pointer"
            >
              <Plus className="w-4 h-4 stroke-[2.5]" />
              <span>افزودن محصول و عکس جدید</span>
            </button>

            <button
              type="button"
              onClick={onSwitchToStore}
              className="bg-white/10 hover:bg-white/20 border border-white/15 text-white px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <span>مشاهده فروشگاه</span>
              <ArrowUpRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Main Layout: Sidebar + Content */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Navigation Sidebar */}
          <aside className="lg:col-span-3 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/90 dark:border-slate-800 p-2.5 sm:p-3 shadow-sm lg:sticky lg:top-24">
            <nav
              aria-label="بخش‌های پنل مدیریت"
              className="flex lg:flex-col gap-1 overflow-x-auto no-scrollbar"
            >
              {navItems.map((item) => {
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveTab(item.id)}
                    className={`flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-2xl text-xs font-semibold transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                      isActive
                        ? 'bg-gradient-to-l from-teal-600 to-emerald-600 text-white font-bold shadow-md shadow-teal-600/20'
                        : 'text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <span className={isActive ? 'text-white' : 'text-teal-600 dark:text-teal-400'}>
                        {item.icon}
                      </span>
                      <span>{item.label}</span>
                    </span>
                    {item.badge !== undefined && (
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          isActive
                            ? 'bg-white/20 text-white'
                            : item.badgeColor || 'bg-slate-100 dark:bg-slate-800 text-slate-700'
                        }`}
                      >
                        {toPersianDigits(item.badge)}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>
          </aside>

          {/* Active Section Content */}
          <div className="lg:col-span-9 space-y-6">
            {/* ==================== 1. DASHBOARD ==================== */}
            {activeTab === 'dashboard' && (
              <div className="space-y-6">
                {/* KPI Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                  <div className="bg-white dark:bg-slate-900 p-4 rounded-3xl border border-slate-200/90 dark:border-slate-800 shadow-sm">
                    <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 mb-2.5">
                      <span>فروش خالص داروخانه</span>
                      <span className="w-9 h-9 rounded-2xl bg-gradient-to-br from-teal-500 to-emerald-600 text-white flex items-center justify-center shadow-sm shadow-teal-500/25">
                        <TrendingUp className="w-4 h-4" />
                      </span>
                    </div>
                    <div className="text-base sm:text-lg font-black text-slate-900 dark:text-white">
                      {formatPrice(totalRevenue)}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                      میانگین هر سفارش: {formatPrice(avgOrderValue)}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setOrderStatusFilter('all');
                      setActiveTab('orders');
                    }}
                    className="bg-white dark:bg-slate-900 p-4 rounded-3xl border border-slate-200/90 dark:border-slate-800 shadow-sm text-right hover:border-amber-400 dark:hover:border-amber-500 transition-colors cursor-pointer"
                  >
                    <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 mb-2.5">
                      <span>سفارش‌های منتظر اقدام</span>
                      <span className="w-9 h-9 rounded-2xl bg-gradient-to-br from-amber-500 to-orange-600 text-white flex items-center justify-center shadow-sm shadow-amber-500/25">
                        <Clock className="w-4 h-4" />
                      </span>
                    </div>
                    <div className="text-base sm:text-lg font-black text-slate-900 dark:text-white">
                      {toPersianDigits(actionableOrdersCount)} سفارش فعال
                    </div>
                    <div className="text-[11px] text-amber-600 dark:text-amber-400 mt-1 font-semibold">
                      کل سفارش‌ها: {toPersianDigits(orders.length)} فاکتور ←
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveTab('prescriptions')}
                    className="bg-white dark:bg-slate-900 p-4 rounded-3xl border border-slate-200/90 dark:border-slate-800 shadow-sm text-right hover:border-sky-400 dark:hover:border-sky-500 transition-colors cursor-pointer"
                  >
                    <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 mb-2.5">
                      <span>نسخه‌های منتظر بررسی</span>
                      <span className="w-9 h-9 rounded-2xl bg-gradient-to-br from-sky-500 to-cyan-600 text-white flex items-center justify-center shadow-sm shadow-sky-500/25">
                        <FileText className="w-4 h-4" />
                      </span>
                    </div>
                    <div className="text-base sm:text-lg font-black text-slate-900 dark:text-white">
                      {toPersianDigits(pendingRxCount)} نسخه جدید
                    </div>
                    <div className="text-[11px] text-sky-600 dark:text-sky-400 mt-1 font-semibold">
                      بررسی و ثبت سهم بیمه ←
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setStockFilter('low');
                      setActiveTab('products');
                    }}
                    className="bg-white dark:bg-slate-900 p-4 rounded-3xl border border-slate-200/90 dark:border-slate-800 shadow-sm text-right hover:border-rose-400 dark:hover:border-rose-500 transition-colors cursor-pointer"
                  >
                    <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 mb-2.5">
                      <span>کسری موجودی انبار</span>
                      <span className="w-9 h-9 rounded-2xl bg-gradient-to-br from-rose-500 to-pink-600 text-white flex items-center justify-center shadow-sm shadow-rose-500/25">
                        <AlertTriangle className="w-4 h-4" />
                      </span>
                    </div>
                    <div className="text-base sm:text-lg font-black text-rose-600 dark:text-rose-400">
                      {toPersianDigits(lowStockProducts.length)} قلم کالا
                    </div>
                    <div className="text-[11px] text-rose-600 dark:text-rose-400 mt-1 font-semibold">
                      موجودی زیر ۱۰ عدد در انبار ←
                    </div>
                  </button>
                </div>

                {/* Actionable Orders + Low Stock Quick Restock */}
                <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
                  {/* Latest Orders Table */}
                  <div className="xl:col-span-7 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/90 dark:border-slate-800 p-5 shadow-sm">
                    <div className="flex items-center justify-between mb-4">
                      <div>
                        <h2 className="font-extrabold text-sm text-slate-900 dark:text-white">
                          آخرین سفارش‌های مشتریان
                        </h2>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                          برای مشاهده جزئیات کامل و ثبت بارکد ارسال روی سفارش کلیک کنید
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setActiveTab('orders')}
                        className="text-xs font-bold text-teal-600 dark:text-teal-400 hover:underline cursor-pointer"
                      >
                        همه سفارش‌ها
                      </button>
                    </div>

                    <div
                      tabIndex={0}
                      role="region"
                      aria-label="جدول آخرین سفارش‌ها"
                      className="overflow-x-auto"
                    >
                      <table className="w-full text-right text-xs">
                        <thead className="bg-slate-50 dark:bg-slate-800/80 text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-700">
                          <tr>
                            <th className="py-2.5 px-3 font-semibold">کد سفارش</th>
                            <th className="py-2.5 px-3 font-semibold">مشتری</th>
                            <th className="py-2.5 px-3 font-semibold">مبلغ</th>
                            <th className="py-2.5 px-3 font-semibold">وضعیت</th>
                            <th className="py-2.5 px-3 font-semibold text-left">جزئیات</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                          {orders.slice(0, 5).map((ord) => {
                            const meta = ORDER_STATUS_META[ord.status];
                            return (
                              <tr
                                key={ord.id}
                                className="hover:bg-slate-50/80 dark:hover:bg-slate-800/50 transition-colors"
                              >
                                <td className="py-3 px-3 font-mono font-bold text-slate-800 dark:text-slate-100">
                                  {ord.orderNumber}
                                </td>
                                <td className="py-3 px-3 text-slate-700 dark:text-slate-300">
                                  <div className="font-semibold">{ord.address.recipientName}</div>
                                  <div className="text-[10px] text-slate-400">
                                    {ord.address.city}
                                  </div>
                                </td>
                                <td className="py-3 px-3 font-bold text-slate-900 dark:text-white">
                                  {formatPrice(ord.finalAmount)}
                                </td>
                                <td className="py-3 px-3">
                                  <span
                                    className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[11px] font-semibold border ${meta.badgeClass}`}
                                  >
                                    <span className={`w-1.5 h-1.5 rounded-full ${meta.dotClass}`} />
                                    {meta.label}
                                  </span>
                                </td>
                                <td className="py-3 px-3 text-left">
                                  <button
                                    type="button"
                                    onClick={() => openOrderModal(ord)}
                                    className="text-teal-600 dark:text-teal-400 hover:bg-teal-50 dark:hover:bg-teal-950/60 px-2.5 py-1 rounded-lg font-bold transition-colors cursor-pointer"
                                  >
                                    بررسی
                                  </button>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  {/* Low Stock Quick Restock & Inventory Breakdown */}
                  <div className="xl:col-span-5 space-y-6">
                    <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/90 dark:border-slate-800 p-5 shadow-sm space-y-3">
                      <div className="flex items-center justify-between">
                        <h2 className="font-extrabold text-sm text-slate-900 dark:text-white">
                          شارژ سریع اقلام کم‌موجود
                        </h2>
                        <span className="text-[11px] text-slate-400">زیر ۱۰ عدد</span>
                      </div>

                      {lowStockProducts.length === 0 ? (
                        <div className="p-4 bg-emerald-50/60 dark:bg-emerald-950/40 border border-emerald-100 dark:border-emerald-800/60 rounded-xl text-xs text-emerald-800 dark:text-emerald-300 flex items-center gap-2">
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                          <span>موجودی تمامی اقلام انبار کافی است.</span>
                        </div>
                      ) : (
                        <div className="space-y-2.5">
                          {lowStockProducts.slice(0, 4).map((p) => (
                            <div
                              key={p.id}
                              className="flex items-center justify-between gap-2 p-2.5 rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200/70 dark:border-slate-700/70 text-xs"
                            >
                              <div className="flex items-center gap-2.5 min-w-0">
                                <img
                                  src={p.image}
                                  alt={p.name}
                                  className="w-9 h-9 rounded-lg object-cover border border-slate-200 dark:border-slate-700 shrink-0 bg-white"
                                />
                                <div className="min-w-0">
                                  <div className="font-bold text-slate-800 dark:text-slate-100 truncate">
                                    {p.name}
                                  </div>
                                  <div className="text-[11px] text-rose-600 dark:text-rose-400 font-semibold">
                                    موجودی فعلی: {toPersianDigits(p.stock)} عدد
                                  </div>
                                </div>
                              </div>
                              <button
                                type="button"
                                onClick={() => onUpdateProduct({ ...p, stock: p.stock + 15 })}
                                className="px-2.5 py-1.5 bg-teal-600 hover:bg-teal-500 text-white rounded-lg text-[11px] font-bold shrink-0 cursor-pointer"
                              >
                                +۱۵ شارژ
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Inventory distribution */}
                    <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/90 dark:border-slate-800 p-5 shadow-sm space-y-3">
                      <h2 className="font-extrabold text-sm text-slate-900 dark:text-white">
                        توزیع دسته‌بندی کالاهای داروخانه
                      </h2>
                      <div className="space-y-2.5">
                        {categoryStats.map((item) => {
                          const maxCount = Math.max(1, ...categoryStats.map((c) => c.count));
                          const widthPct = Math.round((item.count / maxCount) * 100);
                          return (
                            <div key={item.category} className="space-y-1 text-xs">
                              <div className="flex justify-between text-slate-600 dark:text-slate-300">
                                <span className="font-medium">{item.label}</span>
                                <span className="text-[11px] text-slate-500 dark:text-slate-400">
                                  {toPersianDigits(item.count)} قلم ({toPersianDigits(item.stock)}{' '}
                                  عدد)
                                </span>
                              </div>
                              <div className="h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                                <div
                                  className="h-full bg-gradient-to-l from-teal-500 to-emerald-500 rounded-full"
                                  style={{ width: `${widthPct}%` }}
                                />
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* ==================== 2. PRODUCTS & INVENTORY ==================== */}
            {activeTab === 'products' && (
              <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/90 dark:border-slate-800 p-5 shadow-sm space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="font-extrabold text-base text-slate-900 dark:text-white">
                      مدیریت داروها، مکمل‌ها و تصاویر محصولات ({toPersianDigits(filteredProducts.length)})
                    </h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      افزودن کالای جدید با آپلود مستقیم تصویر، ویرایش کامل مشخصات، قیمت، تخفیف و موجودی انبار
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={openCreateProductModal}
                    className="bg-gradient-to-l from-teal-600 to-emerald-600 hover:from-teal-500 hover:to-emerald-500 text-white px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-md shadow-teal-600/20 transition-all cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    <span>افزودن محصول و تصویر جدید</span>
                  </button>
                </div>

                {/* Search & Filters */}
                <search className="grid grid-cols-1 md:grid-cols-12 gap-3">
                  <div className="md:col-span-5 relative">
                    <input
                      type="search"
                      aria-label="جستجو در انبار داروخانه"
                      placeholder="جستجوی نام کالا، برند، کد IRC یا کد انبار..."
                      value={productSearch}
                      onChange={(e) => setProductSearch(e.target.value)}
                      className={`${INPUT_CLASS} pr-9 pl-3 text-xs`}
                    />
                    <Search className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2" />
                  </div>

                  <div className="md:col-span-4">
                    <select
                      aria-label="فیلتر دسته‌بندی"
                      value={categoryFilter}
                      onChange={(e) => setCategoryFilter(e.target.value)}
                      className={`${INPUT_CLASS} text-xs`}
                    >
                      <option value="all">همه دسته‌بندی‌ها</option>
                      {(Object.entries(CATEGORY_LABELS) as [ProductCategory, string][]).map(
                        ([id, label]) => (
                          <option key={id} value={id}>
                            {label}
                          </option>
                        )
                      )}
                    </select>
                  </div>

                  <div className="md:col-span-3">
                    <select
                      aria-label="فیلتر وضعیت موجودی"
                      value={stockFilter}
                      onChange={(e) => setStockFilter(e.target.value as any)}
                      className={`${INPUT_CLASS} text-xs`}
                    >
                      <option value="all">همه وضعیت‌ها</option>
                      <option value="low">کسری موجودی (زیر ۱۰)</option>
                      <option value="out">ناموجود (۰)</option>
                      <option value="discounted">دارای تخفیف</option>
                      <option value="hidden">مخفی‌شده از فروشگاه</option>
                    </select>
                  </div>
                </search>

                {/* Products Table */}
                <div
                  tabIndex={0}
                  role="region"
                  aria-label="لیست محصولات انبار داروخانه"
                  className="overflow-x-auto border border-slate-200/80 dark:border-slate-800 rounded-2xl"
                >
                  <table className="w-full text-right text-xs">
                    <thead className="bg-slate-50 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 border-b border-slate-200 dark:border-slate-700 sticky top-0">
                      <tr>
                        <th className="py-3 px-3 font-semibold">تصویر</th>
                        <th className="py-3 px-3 font-semibold">محصول و کد IRC</th>
                        <th className="py-3 px-3 font-semibold">دسته‌بندی / برند</th>
                        <th className="py-3 px-3 font-semibold">قیمت فروش</th>
                        <th className="py-3 px-3 font-semibold">موجودی انبار</th>
                        <th className="py-3 px-3 font-semibold text-center">نمایش</th>
                        <th className="py-3 px-3 font-semibold text-left">عملیات</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                      {filteredProducts.length === 0 ? (
                        <tr>
                          <td colSpan={7} className="py-10 text-center text-slate-400">
                            محصولی با این فیلتر در انبار یافت نشد.
                          </td>
                        </tr>
                      ) : (
                        filteredProducts.map((prod) => {
                          const disc = calculateDiscountPercent(prod.price, prod.discountPrice);
                          const isVisible = prod.isActive !== false;
                          return (
                            <tr
                              key={prod.id}
                              className={`hover:bg-slate-50/70 dark:hover:bg-slate-800/50 transition-colors ${
                                !isVisible ? 'opacity-60 bg-slate-50/40 dark:bg-slate-900/40' : ''
                              }`}
                            >
                              <td className="py-3 px-3">
                                <button
                                  type="button"
                                  onClick={() => openEditProductModal(prod)}
                                  title="ویرایش محصول و تصاویر"
                                  className="relative group block w-12 h-12 rounded-xl overflow-hidden border border-slate-200 dark:border-slate-700 bg-white cursor-pointer"
                                >
                                  <img
                                    src={prod.image}
                                    alt={prod.name}
                                    className="w-full h-full object-cover"
                                  />
                                  <span className="absolute inset-0 bg-slate-900/50 text-white opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                                    <Edit3 className="w-3.5 h-3.5" />
                                  </span>
                                </button>
                              </td>

                              <td className="py-3 px-3 max-w-xs">
                                <div className="font-bold text-slate-900 dark:text-white line-clamp-1">
                                  {prod.name}
                                </div>
                                <div className="text-[11px] text-slate-400 font-mono mt-0.5">
                                  IRC: {prod.ircCode} · SKU: {prod.sku}
                                </div>
                                <div className="flex flex-wrap gap-1 mt-1">
                                  {prod.requiresPrescription && (
                                    <span className="text-[10px] bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800 px-1.5 py-0.2 rounded">
                                      نیازمند نسخه
                                    </span>
                                  )}
                                  {prod.expiryDate && (
                                    <span className="text-[10px] bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 px-1.5 py-0.2 rounded">
                                      انقضا: {prod.expiryDate}
                                    </span>
                                  )}
                                </div>
                              </td>

                              <td className="py-3 px-3">
                                <div className="font-semibold text-slate-800 dark:text-slate-200">
                                  {prod.brand}
                                </div>
                                <div className="text-[11px] text-slate-500 dark:text-slate-400">
                                  {CATEGORY_LABELS[prod.category]}
                                </div>
                              </td>

                              <td className="py-3 px-3 whitespace-nowrap">
                                <div className="font-bold text-slate-900 dark:text-white">
                                  {formatPrice(prod.discountPrice || prod.price)}
                                </div>
                                {prod.discountPrice && disc > 0 && (
                                  <div className="flex items-center gap-1.5 mt-0.5">
                                    <span className="text-[10px] text-slate-400 line-through">
                                      {formatPrice(prod.price)}
                                    </span>
                                    <span className="text-[10px] bg-rose-50 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 font-bold px-1.5 rounded">
                                      {toPersianDigits(disc)}٪
                                    </span>
                                  </div>
                                )}
                              </td>

                              <td className="py-3 px-3">
                                <div className="inline-flex items-center border border-slate-200 dark:border-slate-700 rounded-xl bg-slate-50 dark:bg-slate-800 p-0.5">
                                  <button
                                    type="button"
                                    onClick={() =>
                                      onUpdateProduct({
                                        ...prod,
                                        stock: Math.max(0, prod.stock - 1),
                                      })
                                    }
                                    aria-label="کاهش موجودی"
                                    className="px-2 py-1 text-slate-600 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-700 rounded-lg font-bold cursor-pointer"
                                  >
                                    -
                                  </button>
                                  <input
                                    type="number"
                                    min={0}
                                    aria-label={`موجودی ${prod.name}`}
                                    value={prod.stock}
                                    onChange={(e) =>
                                      onUpdateProduct({
                                        ...prod,
                                        stock: Math.max(0, Number(e.target.value) || 0),
                                      })
                                    }
                                    className={`w-12 text-center font-bold text-xs bg-transparent focus:outline-none ${
                                      prod.stock === 0
                                        ? 'text-rose-600 dark:text-rose-400'
                                        : prod.stock < 10
                                        ? 'text-amber-600 dark:text-amber-400'
                                        : 'text-slate-800 dark:text-slate-100'
                                    }`}
                                  />
                                  <button
                                    type="button"
                                    onClick={() =>
                                      onUpdateProduct({ ...prod, stock: prod.stock + 1 })
                                    }
                                    aria-label="افزایش موجودی"
                                    className="px-2 py-1 text-slate-600 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-700 rounded-lg font-bold cursor-pointer"
                                  >
                                    +
                                  </button>
                                </div>
                              </td>

                              <td className="py-3 px-3 text-center">
                                <button
                                  type="button"
                                  onClick={() => onUpdateProduct({ ...prod, isActive: !isVisible })}
                                  title={isVisible ? 'مخفی کردن موقت از فروشگاه' : 'نمایش در فروشگاه'}
                                  className={`p-1.5 rounded-lg border transition-colors cursor-pointer ${
                                    isVisible
                                      ? 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800'
                                      : 'bg-slate-100 dark:bg-slate-800 text-slate-400 border-slate-200 dark:border-slate-700'
                                  }`}
                                >
                                  {isVisible ? (
                                    <Eye className="w-4 h-4" />
                                  ) : (
                                    <EyeOff className="w-4 h-4" />
                                  )}
                                </button>
                              </td>

                              <td className="py-3 px-3">
                                <div className="flex items-center justify-end gap-1">
                                  <button
                                    type="button"
                                    onClick={() => openEditProductModal(prod)}
                                    className="px-2.5 py-1.5 bg-teal-50 dark:bg-teal-950/60 hover:bg-teal-100 dark:hover:bg-teal-900/60 text-teal-800 dark:text-teal-300 rounded-lg font-bold flex items-center gap-1 transition-colors cursor-pointer"
                                    title="ویرایش کامل محصول و عکس"
                                  >
                                    <Edit3 className="w-3.5 h-3.5" />
                                    <span>ویرایش</span>
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleDuplicateProduct(prod)}
                                    className="p-1.5 text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
                                    title="کپی محصول"
                                  >
                                    <Copy className="w-4 h-4" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setDeleteConfirmProduct(prod)}
                                    className="p-1.5 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/50 rounded-lg transition-colors cursor-pointer"
                                    title="حذف محصول"
                                  >
                                    <Trash2 className="w-4 h-4" />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* ==================== 3. ORDERS & FULFILLMENT ==================== */}
            {activeTab === 'orders' && (
              <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/90 dark:border-slate-800 p-5 shadow-sm space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="font-extrabold text-base text-slate-900 dark:text-white">
                      مدیریت سفارش‌ها، وضعیت ارسال و صدور فاکتور
                    </h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      بررسی اقلام هر سفارش، ثبت بارکد پستی / کد پیک، یادداشت داروخانه و چاپ برچسب ارسال
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={handleExportOrdersCsv}
                    className="bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <Download className="w-4 h-4" />
                    <span>خروجی اکسل (CSV)</span>
                  </button>
                </div>

                {/* Status Filter Pills */}
                <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
                  {(
                    [
                      { id: 'all', label: 'همه سفارش‌ها', count: orders.length },
                      {
                        id: 'paid',
                        label: 'جدید (پرداخت شده)',
                        count: orders.filter((o) => o.status === 'paid').length,
                      },
                      {
                        id: 'preparing',
                        label: 'در حال بسته‌بندی',
                        count: orders.filter((o) => o.status === 'preparing').length,
                      },
                      {
                        id: 'shipped',
                        label: 'ارسال شده',
                        count: orders.filter((o) => o.status === 'shipped').length,
                      },
                      {
                        id: 'delivered',
                        label: 'تحویل شده',
                        count: orders.filter((o) => o.status === 'delivered').length,
                      },
                      {
                        id: 'canceled',
                        label: 'لغو شده',
                        count: orders.filter((o) => o.status === 'canceled').length,
                      },
                    ] as const
                  ).map((pill) => {
                    const active = orderStatusFilter === pill.id;
                    return (
                      <button
                        key={pill.id}
                        type="button"
                        onClick={() => setOrderStatusFilter(pill.id)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap flex items-center gap-1.5 transition-colors cursor-pointer ${
                          active
                            ? 'bg-gradient-to-l from-teal-600 to-emerald-600 text-white'
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                        }`}
                      >
                        <span>{pill.label}</span>
                        <span
                          className={`text-[10px] px-1.5 py-0.2 rounded-full ${
                            active
                              ? 'bg-white/20 text-white'
                              : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300'
                          }`}
                        >
                          {toPersianDigits(pill.count)}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Search Input */}
                <search className="relative">
                  <input
                    type="search"
                    aria-label="جستجوی سفارش"
                    placeholder="جستجو با شماره سفارش (DKH-...)، نام مشتری، موبایل، شهر یا کد رهگیری..."
                    value={orderSearch}
                    onChange={(e) => setOrderSearch(e.target.value)}
                    className={`${INPUT_CLASS} pr-9 pl-3 text-xs`}
                  />
                  <Search className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2" />
                </search>

                {/* Orders Table */}
                <div
                  tabIndex={0}
                  role="region"
                  aria-label="لیست سفارش‌ها"
                  className="overflow-x-auto border border-slate-200/80 dark:border-slate-800 rounded-2xl"
                >
                  <table className="w-full text-right text-xs">
                    <thead className="bg-slate-50 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 border-b border-slate-200 dark:border-slate-700">
                      <tr>
                        <th className="py-3 px-3 font-semibold">شماره و تاریخ</th>
                        <th className="py-3 px-3 font-semibold">خریدار و مقصد</th>
                        <th className="py-3 px-3 font-semibold">اقلام</th>
                        <th className="py-3 px-3 font-semibold">مبلغ کل</th>
                        <th className="py-3 px-3 font-semibold">روش ارسال / رهگیری</th>
                        <th className="py-3 px-3 font-semibold">وضعیت سفارش</th>
                        <th className="py-3 px-3 font-semibold text-left">بررسی کامل</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                      {filteredOrders.length === 0 ? (
                        <tr>
                          <td colSpan={7} className="py-10 text-center text-slate-400">
                            سفارشی با این مشخصات یافت نشد.
                          </td>
                        </tr>
                      ) : (
                        filteredOrders.map((ord) => {
                          const meta = ORDER_STATUS_META[ord.status];
                          const carrier =
                            SHIPPING_METHODS.find((m) => m.id === ord.shippingMethod)?.name ||
                            ord.shippingMethod;
                          return (
                            <tr
                              key={ord.id}
                              className="hover:bg-slate-50/70 dark:hover:bg-slate-800/50 transition-colors"
                            >
                              <td className="py-3 px-3 whitespace-nowrap">
                                <div className="font-mono font-bold text-slate-900 dark:text-white">
                                  {ord.orderNumber}
                                </div>
                                <div className="text-[11px] text-slate-400 mt-0.5">{ord.date}</div>
                              </td>

                              <td className="py-3 px-3">
                                <div className="font-bold text-slate-800 dark:text-slate-100">
                                  {ord.address.recipientName}
                                </div>
                                <div className="text-[11px] text-slate-500 dark:text-slate-400">
                                  {ord.address.city} ·{' '}
                                  <span className="font-mono">{ord.address.phone}</span>
                                </div>
                              </td>

                              <td className="py-3 px-3">
                                <div className="flex items-center -space-x-2 space-x-reverse">
                                  {ord.items.slice(0, 3).map((it, idx) => (
                                    <img
                                      key={idx}
                                      src={it.image}
                                      alt={it.productName}
                                      title={`${it.productName} (${toPersianDigits(it.quantity)} عدد)`}
                                      className="w-8 h-8 rounded-lg object-cover border-2 border-white dark:border-slate-900 shadow-2xs bg-white"
                                    />
                                  ))}
                                  {ord.items.length > 3 && (
                                    <span className="w-8 h-8 rounded-lg bg-slate-100 dark:bg-slate-800 border-2 border-white dark:border-slate-900 flex items-center justify-center text-[10px] font-bold text-slate-600 dark:text-slate-300">
                                      +{toPersianDigits(ord.items.length - 3)}
                                    </span>
                                  )}
                                </div>
                              </td>

                              <td className="py-3 px-3 whitespace-nowrap">
                                <div className="font-bold text-slate-900 dark:text-white">
                                  {formatPrice(ord.finalAmount)}
                                </div>
                                {ord.couponCode && (
                                  <span className="text-[10px] text-teal-700 dark:text-teal-300 bg-teal-50 dark:bg-teal-950/60 px-1.5 rounded font-mono">
                                    {ord.couponCode}
                                  </span>
                                )}
                              </td>

                              <td className="py-3 px-3">
                                <div className="text-slate-700 dark:text-slate-200 font-medium">
                                  {carrier}
                                </div>
                                <div className="text-[11px] font-mono text-slate-400">
                                  {ord.shippingTrackingCode || 'بدون کد رهگیری'}
                                </div>
                              </td>

                              <td className="py-3 px-3">
                                <select
                                  aria-label={`وضعیت سفارش ${ord.orderNumber}`}
                                  value={ord.status}
                                  onChange={(e) =>
                                    onUpdateOrder(ord.id, { status: e.target.value as OrderStatus })
                                  }
                                  className={`px-2.5 py-1 rounded-xl text-[11px] font-bold border focus:outline-none cursor-pointer ${meta.badgeClass}`}
                                >
                                  <option value="pending_payment">در انتظار پرداخت</option>
                                  <option value="paid">ثبت و پرداخت شده</option>
                                  <option value="preparing">در حال آماده‌سازی</option>
                                  <option value="shipped">تحویل به پیک / پست</option>
                                  <option value="delivered">تحویل شده</option>
                                  <option value="canceled">لغو شده</option>
                                </select>
                              </td>

                              <td className="py-3 px-3 text-left whitespace-nowrap">
                                <button
                                  type="button"
                                  onClick={() => openOrderModal(ord)}
                                  className="px-3 py-1.5 bg-teal-600 hover:bg-teal-500 text-white rounded-xl font-bold text-xs transition-colors cursor-pointer"
                                >
                                  بررسی و فاکتور
                                </button>
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* ==================== 4. PRESCRIPTIONS ==================== */}
            {activeTab === 'prescriptions' && (
              <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/90 dark:border-slate-800 p-5 shadow-sm space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="font-extrabold text-base text-slate-900 dark:text-white">
                      بررسی نسخه‌های ارسالی بیماران ({toPersianDigits(prescriptions.length)})
                    </h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      مشاهده تصویر بزرگ نسخه، استعلام کد ملی / کد رهگیری بیمه، اعلام سهم بیمار و ثبت پاسخ داروساز
                    </p>
                  </div>

                  <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
                    {(
                      [
                        { id: 'all', label: 'همه' },
                        { id: 'pending_review', label: 'در انتظار بررسی' },
                        { id: 'pricing', label: 'در حال قیمت‌گذاری' },
                        { id: 'approved', label: 'تایید شده' },
                        { id: 'rejected', label: 'رد شده' },
                      ] as const
                    ).map((f) => (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => setPrescriptionFilter(f.id)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer ${
                          prescriptionFilter === f.id
                            ? 'bg-gradient-to-l from-teal-600 to-emerald-600 text-white'
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                        }`}
                      >
                        {f.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {prescriptions
                    .filter((p) => prescriptionFilter === 'all' || p.status === prescriptionFilter)
                    .map((pres) => {
                      const meta = PRESCRIPTION_STATUS_META[pres.status];
                      return (
                        <div
                          key={pres.id}
                          className="p-4 bg-slate-50/70 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700/80 rounded-2xl flex flex-col justify-between gap-3 text-xs"
                        >
                          <div className="space-y-3">
                            <div className="flex items-start justify-between gap-2">
                              <div>
                                <div className="font-bold text-sm text-slate-900 dark:text-white">
                                  {pres.patientName}
                                </div>
                                <div className="text-[11px] text-slate-500 dark:text-slate-400 font-mono mt-0.5">
                                  کد پیگیری: {pres.trackingCode} · موبایل: {pres.patientPhone}
                                </div>
                              </div>
                              <span
                                className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${meta.badgeClass}`}
                              >
                                {meta.label}
                              </span>
                            </div>

                            <button
                              type="button"
                              onClick={() => openPrescriptionModal(pres)}
                              className="relative aspect-video w-full rounded-xl overflow-hidden bg-slate-200 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 group cursor-pointer block"
                            >
                              <img
                                src={pres.prescriptionImage}
                                alt={`نسخه ${pres.patientName}`}
                                className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                              />
                              <span className="absolute inset-0 bg-slate-900/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white font-bold text-xs">
                                بزرگ‌نمایی و ثبت نظر داروساز
                              </span>
                            </button>

                            <div className="space-y-1 text-slate-600 dark:text-slate-300">
                              <div className="flex justify-between">
                                <span>سازمان بیمه‌گر:</span>
                                <strong className="text-slate-800 dark:text-white">
                                  {INSURANCE_LABELS[pres.insuranceType]}
                                </strong>
                              </div>
                              {pres.nationalCode && (
                                <div className="flex justify-between">
                                  <span>کد ملی بیمار:</span>
                                  <strong className="font-mono text-slate-800 dark:text-white">
                                    {pres.nationalCode}
                                  </strong>
                                </div>
                              )}
                              {pres.estimatedPrice !== undefined && pres.estimatedPrice > 0 && (
                                <div className="flex justify-between text-teal-700 dark:text-teal-400 font-bold">
                                  <span>سهم قابل پرداخت بیمار:</span>
                                  <span>{formatPrice(pres.estimatedPrice)}</span>
                                </div>
                              )}
                              {pres.notes && (
                                <p className="text-slate-600 dark:text-slate-300 bg-white dark:bg-slate-900/80 p-2.5 rounded-xl border border-slate-200/80 dark:border-slate-700 mt-1">
                                  توضیح بیمار: {pres.notes}
                                </p>
                              )}
                              {pres.pharmacistNotes && (
                                <p className="text-teal-900 dark:text-teal-200 bg-teal-50 dark:bg-teal-950/50 p-2.5 rounded-xl border border-teal-200 dark:border-teal-800 mt-1">
                                  پاسخ داروساز: {pres.pharmacistNotes}
                                </p>
                              )}
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={() => openPrescriptionModal(pres)}
                            className="w-full py-2.5 bg-teal-600 hover:bg-teal-500 text-white rounded-xl font-bold transition-colors cursor-pointer"
                          >
                            بررسی تخصصی و اعلام قیمت نسخه
                          </button>
                        </div>
                      );
                    })}
                </div>
              </div>
            )}

            {/* ==================== 5. REVIEWS & Q&A ==================== */}
            {activeTab === 'reviews' && (
              <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/90 dark:border-slate-800 p-5 shadow-sm space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="font-extrabold text-base text-slate-900 dark:text-white">
                      مدیریت دیدگاه‌ها و پرسش‌های دارویی کاربران
                    </h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      تایید انتشار نظرات و ثبت پاسخ رسمی دکتر داروساز زیر هر محصول
                    </p>
                  </div>

                  <div className="flex gap-1.5">
                    {(
                      [
                        { id: 'all', label: `همه (${toPersianDigits(reviews.length)})` },
                        {
                          id: 'pending',
                          label: `منتظر تایید (${toPersianDigits(pendingReviewsCount)})`,
                        },
                        {
                          id: 'approved',
                          label: `منتشر شده (${toPersianDigits(
                            reviews.length - pendingReviewsCount
                          )})`,
                        },
                      ] as const
                    ).map((f) => (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => setReviewFilter(f.id)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer ${
                          reviewFilter === f.id
                            ? 'bg-gradient-to-l from-teal-600 to-emerald-600 text-white'
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                        }`}
                      >
                        {f.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-3">
                  {reviews
                    .filter((r) =>
                      reviewFilter === 'all'
                        ? true
                        : reviewFilter === 'pending'
                        ? !r.isApproved
                        : r.isApproved
                    )
                    .map((rev) => {
                      const prod = products.find((p) => p.id === rev.productId);
                      return (
                        <div
                          key={rev.id}
                          className="p-4 bg-slate-50/70 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700/80 rounded-2xl space-y-3 text-xs"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex items-center gap-2">
                              <span className="font-bold text-slate-900 dark:text-white">
                                {rev.userName}
                              </span>
                              <span className="text-slate-400">·</span>
                              <span className="text-teal-700 dark:text-teal-400 font-semibold">
                                {prod ? prod.name : rev.productId}
                              </span>
                              <span className="inline-flex items-center gap-0.5 text-amber-500 font-bold">
                                <Star className="w-3.5 h-3.5 fill-amber-400" />
                                {toPersianDigits(rev.rating)}
                              </span>
                            </div>

                            <span
                              className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${
                                rev.isApproved
                                  ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800'
                                  : 'bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800'
                              }`}
                            >
                              {rev.isApproved ? 'منتشر شده' : 'در انتظار تایید'}
                            </span>
                          </div>

                          <p className="text-slate-700 dark:text-slate-200 leading-relaxed bg-white dark:bg-slate-900 p-3 rounded-xl border border-slate-200/80 dark:border-slate-800">
                            {rev.comment}
                          </p>

                          {rev.adminReply && (
                            <div className="bg-teal-50/80 dark:bg-teal-950/40 p-3 rounded-xl border border-teal-200 dark:border-teal-800 text-teal-950 dark:text-teal-200">
                              <strong>پاسخ داروساز:</strong> {rev.adminReply}
                            </div>
                          )}

                          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                            <div className="flex flex-wrap items-center gap-2">
                              {!rev.isApproved ? (
                                <button
                                  type="button"
                                  onClick={() => onApproveReview(rev.id, true)}
                                  className="bg-teal-600 hover:bg-teal-500 text-white px-3 py-1.5 rounded-xl font-bold flex items-center gap-1 cursor-pointer"
                                >
                                  <Check className="w-3.5 h-3.5" />
                                  <span>تایید و انتشار</span>
                                </button>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => onApproveReview(rev.id, false)}
                                  className="bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-200 px-3 py-1.5 rounded-xl font-semibold cursor-pointer"
                                >
                                  لغو انتشار
                                </button>
                              )}

                              <button
                                type="button"
                                onClick={() => {
                                  setReplyingReviewId(rev.id);
                                  setPharmacistReplyText(rev.adminReply || '');
                                }}
                                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:border-teal-500 text-slate-700 dark:text-slate-200 px-3 py-1.5 rounded-xl font-semibold cursor-pointer"
                              >
                                {rev.adminReply ? 'ویرایش پاسخ داروساز' : 'ثبت پاسخ داروساز'}
                              </button>
                            </div>

                            <button
                              type="button"
                              onClick={() => onDeleteReview(rev.id)}
                              className="text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/50 p-1.5 rounded-lg cursor-pointer"
                              title="حذف دیدگاه"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>

                          {replyingReviewId === rev.id && (
                            <div className="p-3 bg-white dark:bg-slate-900 rounded-xl border border-teal-200 dark:border-teal-800 space-y-2">
                              <label
                                htmlFor={`reply-${rev.id}`}
                                className="block text-[11px] font-bold text-slate-700 dark:text-slate-300"
                              >
                                متن پاسخ دکتر داروساز:
                              </label>
                              <textarea
                                id={`reply-${rev.id}`}
                                rows={2}
                                value={pharmacistReplyText}
                                onChange={(e) => setPharmacistReplyText(e.target.value)}
                                className={INPUT_CLASS}
                              />
                              <div className="flex gap-2">
                                <button
                                  type="button"
                                  onClick={() => {
                                    onReplyReview(rev.id, pharmacistReplyText.trim());
                                    onApproveReview(rev.id, true);
                                    setReplyingReviewId(null);
                                  }}
                                  className="bg-teal-600 text-white px-3.5 py-1.5 rounded-lg font-bold cursor-pointer"
                                >
                                  ذخیره پاسخ و انتشار
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setReplyingReviewId(null)}
                                  className="bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 px-3 py-1.5 rounded-lg cursor-pointer"
                                >
                                  انصراف
                                </button>
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })}
                </div>
              </div>
            )}

            {/* ==================== 6. COUPONS / DISCOUNTS ==================== */}
            {activeTab === 'coupons' && (
              <div className="space-y-6">
                <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/90 dark:border-slate-800 p-5 shadow-sm space-y-4">
                  <div>
                    <h2 className="font-extrabold text-base text-slate-900 dark:text-white">
                      تعریف کد تخفیف جدید
                    </h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      کدهای تخفیف ایجادشده بلافاصله در صفحه اصلی و تسویه‌حساب مشتریان فعال می‌شوند
                    </p>
                  </div>

                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      const cleanCode = toEnglishDigits(newCoupon.code).trim().toUpperCase();
                      if (!cleanCode || newCoupon.value <= 0) return;
                      onAddCoupon({
                        id: `cpn-${Date.now()}`,
                        code: cleanCode,
                        type: newCoupon.type,
                        value: Number(newCoupon.value),
                        minOrderAmount: Number(newCoupon.minOrderAmount) || 0,
                        maxDiscount:
                          newCoupon.type === 'percent' && newCoupon.maxDiscount
                            ? Number(newCoupon.maxDiscount)
                            : undefined,
                        usageLimit: Number(newCoupon.usageLimit) || 100,
                        usedCount: 0,
                        isActive: true,
                        description:
                          newCoupon.description.trim() ||
                          (newCoupon.type === 'percent'
                            ? `${toPersianDigits(newCoupon.value)}٪ تخفیف خرید از داروخانه`
                            : `${formatPrice(newCoupon.value)} تخفیف خرید`),
                      });
                      setNewCoupon({
                        code: '',
                        type: 'percent',
                        value: 10,
                        minOrderAmount: 300000,
                        maxDiscount: 300000,
                        usageLimit: 100,
                        description: '',
                      });
                    }}
                    className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs"
                  >
                    <div>
                      <label
                        htmlFor="cpn-code"
                        className="block font-semibold text-slate-700 dark:text-slate-300 mb-1"
                      >
                        کد تخفیف (لاتین) *
                      </label>
                      <input
                        id="cpn-code"
                        type="text"
                        required
                        placeholder="مثلاً SPRING20"
                        value={newCoupon.code}
                        onChange={(e) =>
                          setNewCoupon({ ...newCoupon, code: e.target.value.toUpperCase() })
                        }
                        className={`${INPUT_CLASS} font-mono uppercase`}
                        dir="ltr"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="cpn-type"
                        className="block font-semibold text-slate-700 dark:text-slate-300 mb-1"
                      >
                        نوع تخفیف
                      </label>
                      <select
                        id="cpn-type"
                        value={newCoupon.type}
                        onChange={(e) =>
                          setNewCoupon({
                            ...newCoupon,
                            type: e.target.value as 'percent' | 'fixed',
                          })
                        }
                        className={INPUT_CLASS}
                      >
                        <option value="percent">درصدی (٪)</option>
                        <option value="fixed">مبلغ ثابت (تومان)</option>
                      </select>
                    </div>

                    <div>
                      <label
                        htmlFor="cpn-val"
                        className="block font-semibold text-slate-700 dark:text-slate-300 mb-1"
                      >
                        {newCoupon.type === 'percent' ? 'درصد تخفیف *' : 'مبلغ تخفیف (تومان) *'}
                      </label>
                      <input
                        id="cpn-val"
                        type="number"
                        required
                        min={1}
                        max={newCoupon.type === 'percent' ? 90 : 10000000}
                        value={newCoupon.value}
                        onChange={(e) =>
                          setNewCoupon({ ...newCoupon, value: Number(e.target.value) })
                        }
                        className={INPUT_CLASS}
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="cpn-min"
                        className="block font-semibold text-slate-700 dark:text-slate-300 mb-1"
                      >
                        حداقل خرید (تومان)
                      </label>
                      <input
                        id="cpn-min"
                        type="number"
                        min={0}
                        value={newCoupon.minOrderAmount}
                        onChange={(e) =>
                          setNewCoupon({
                            ...newCoupon,
                            minOrderAmount: Number(e.target.value),
                          })
                        }
                        className={INPUT_CLASS}
                      />
                    </div>

                    <div className="sm:col-span-2 lg:col-span-3">
                      <label
                        htmlFor="cpn-desc"
                        className="block font-semibold text-slate-700 dark:text-slate-300 mb-1"
                      >
                        توضیح کد تخفیف
                      </label>
                      <input
                        id="cpn-desc"
                        type="text"
                        placeholder="مثلاً: تخفیف ویژه مکمل‌های تقویتی"
                        value={newCoupon.description}
                        onChange={(e) =>
                          setNewCoupon({ ...newCoupon, description: e.target.value })
                        }
                        className={INPUT_CLASS}
                      />
                    </div>

                    <div className="flex items-end">
                      <button
                        type="submit"
                        className="w-full bg-gradient-to-l from-teal-600 to-emerald-600 hover:from-teal-500 hover:to-emerald-500 text-white py-2.5 px-4 rounded-xl font-bold flex items-center justify-center gap-1.5 cursor-pointer shadow-sm"
                      >
                        <Plus className="w-4 h-4" />
                        <span>ایجاد کد تخفیف</span>
                      </button>
                    </div>
                  </form>
                </div>

                {/* Coupons List */}
                <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/90 dark:border-slate-800 p-5 shadow-sm space-y-4">
                  <h3 className="font-extrabold text-sm text-slate-900 dark:text-white">
                    لیست کدهای تخفیف ({toPersianDigits(coupons.length)})
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {coupons.map((cpn) => (
                      <div
                        key={cpn.id}
                        className={`p-4 rounded-2xl border flex flex-col justify-between gap-3 text-xs ${
                          cpn.isActive
                            ? 'bg-slate-50/50 dark:bg-slate-800/50 border-slate-200 dark:border-slate-700'
                            : 'bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-800 opacity-60'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <span className="font-mono font-black text-sm text-teal-800 dark:text-teal-300 bg-teal-50 dark:bg-teal-950/60 border border-teal-200 dark:border-teal-800 px-2.5 py-0.5 rounded-lg">
                              {cpn.code}
                            </span>
                            <p className="text-slate-600 dark:text-slate-300 mt-2">
                              {cpn.description}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => onDeleteCoupon(cpn.id)}
                            className="text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/50 p-1.5 rounded-lg cursor-pointer"
                            title="حذف کوپن"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>

                        <div className="flex items-center justify-between pt-2 border-t border-slate-200/70 dark:border-slate-700/70 text-[11px] text-slate-500 dark:text-slate-400">
                          <span>
                            حداقل سبد: {formatPrice(cpn.minOrderAmount)} · استفاده:{' '}
                            {toPersianDigits(cpn.usedCount)} بار
                          </span>
                          <button
                            type="button"
                            onClick={() => onToggleCoupon(cpn.id)}
                            className={`px-2.5 py-1 rounded-lg font-bold cursor-pointer ${
                              cpn.isActive
                                ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300'
                                : 'bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300'
                            }`}
                          >
                            {cpn.isActive ? 'فعال' : 'غیرفعال'}
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* ==================== 7. CUSTOMERS ==================== */}
            {activeTab === 'customers' && (
              <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/90 dark:border-slate-800 p-5 shadow-sm space-y-4">
                <div>
                  <h2 className="font-extrabold text-base text-slate-900 dark:text-white">
                    باشگاه مشتریان داروخانه ({toPersianDigits(customers.length)} نفر)
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    فهرست مشتریان به تفکیک تعداد خرید و مجموع تراکنش‌ها
                  </p>
                </div>

                <div
                  tabIndex={0}
                  role="region"
                  aria-label="جدول مشتریان داروخانه"
                  className="overflow-x-auto border border-slate-200/80 dark:border-slate-800 rounded-2xl"
                >
                  <table className="w-full text-right text-xs">
                    <thead className="bg-slate-50 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 border-b border-slate-200 dark:border-slate-700">
                      <tr>
                        <th className="py-3 px-4 font-semibold">نام مشتری</th>
                        <th className="py-3 px-4 font-semibold">شماره همراه</th>
                        <th className="py-3 px-4 font-semibold">استان / شهر</th>
                        <th className="py-3 px-4 font-semibold">تعداد سفارش</th>
                        <th className="py-3 px-4 font-semibold">مجموع خرید</th>
                        <th className="py-3 px-4 font-semibold text-left">سفارش‌ها</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                      {customers.map((c) => (
                        <tr
                          key={c.phone}
                          className="hover:bg-slate-50/70 dark:hover:bg-slate-800/50"
                        >
                          <td className="py-3 px-4 font-bold text-slate-900 dark:text-white">
                            {c.name}
                          </td>
                          <td className="py-3 px-4 font-mono text-slate-600 dark:text-slate-300">
                            {c.phone}
                          </td>
                          <td className="py-3 px-4 text-slate-600 dark:text-slate-300">
                            {c.province} - {c.city}
                          </td>
                          <td className="py-3 px-4 font-bold text-slate-800 dark:text-slate-200">
                            {toPersianDigits(c.ordersCount)} سفارش
                          </td>
                          <td className="py-3 px-4 font-bold text-teal-700 dark:text-teal-400">
                            {formatPrice(c.totalSpent)}
                          </td>
                          <td className="py-3 px-4 text-left">
                            <button
                              type="button"
                              onClick={() => {
                                setOrderStatusFilter('all');
                                setOrderSearch(c.phone);
                                setActiveTab('orders');
                              }}
                              className="text-teal-600 dark:text-teal-400 hover:bg-teal-50 dark:hover:bg-teal-950/50 px-2.5 py-1 rounded-lg font-bold cursor-pointer"
                            >
                              مشاهده سوابق
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* ==================== 8. SETTINGS, THEME & BACKUP ==================== */}
            {activeTab === 'settings' && (
              <div className="space-y-6">
                {/* 3-State Theme Selector Card */}
                <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/90 dark:border-slate-800 p-5 shadow-sm space-y-4 text-xs">
                  <div>
                    <h2 className="font-extrabold text-base text-slate-900 dark:text-white">
                      حالت نمایش و پوسته رابط کاربری (Dark Mode)
                    </h2>
                    <p className="text-slate-500 dark:text-slate-400 mt-0.5">
                      انتخاب حالت روشن، حالت تیره یا هماهنگی خودکار با تنظیمات سیستم‌عامل کاربر
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {(
                      [
                        {
                          id: 'light',
                          label: 'حالت روشن (Light)',
                          desc: 'پوسته کلینیکال روشن',
                          icon: <Sun className="w-4 h-4 text-amber-500" />,
                        },
                        {
                          id: 'dark',
                          label: 'حالت تیره (Dark)',
                          desc: 'مناسب مطالعه در محیط کم‌نور',
                          icon: <Moon className="w-4 h-4 text-teal-400" />,
                        },
                        {
                          id: 'system',
                          label: 'خودکار سیستم (System)',
                          desc: 'هماهنگ با تنظیمات دستگاه',
                          icon: <Monitor className="w-4 h-4 text-sky-500" />,
                        },
                      ] as const
                    ).map((opt) => {
                      const active = themePreference === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => onChangeThemePreference(opt.id)}
                          className={`p-3.5 rounded-2xl border text-right transition-all cursor-pointer flex items-center gap-3 ${
                            active
                              ? 'border-teal-500 bg-teal-50/70 dark:bg-teal-950/50 ring-2 ring-teal-500/20'
                              : 'border-slate-200 dark:border-slate-700 bg-slate-50/60 dark:bg-slate-800/50 hover:border-teal-400'
                          }`}
                        >
                          <span className="w-9 h-9 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-700 flex items-center justify-center shrink-0">
                            {opt.icon}
                          </span>
                          <div>
                            <div className="font-bold text-slate-900 dark:text-white">
                              {opt.label}
                            </div>
                            <div className="text-[11px] text-slate-500 dark:text-slate-400">
                              {opt.desc}
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* General Pharmacy Info Form */}
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    onUpdateSettings(settingsDraft);
                  }}
                  className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/90 dark:border-slate-800 p-5 shadow-sm space-y-4 text-xs"
                >
                  <div>
                    <h2 className="font-extrabold text-base text-slate-900 dark:text-white">
                      تنظیمات عمومی داروخانه و ارسال
                    </h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      اطلاعات هدر، فوتر، سقف ارسال رایگان و پیام اطلاع‌رسانی بالای سایت
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="st-name"
                        className="block font-semibold text-slate-700 dark:text-slate-300 mb-1"
                      >
                        نام برند داروخانه
                      </label>
                      <input
                        id="st-name"
                        type="text"
                        required
                        value={settingsDraft.storeName}
                        onChange={(e) =>
                          setSettingsDraft({ ...settingsDraft, storeName: e.target.value })
                        }
                        className={INPUT_CLASS}
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="st-tag"
                        className="block font-semibold text-slate-700 dark:text-slate-300 mb-1"
                      >
                        عنوان فرعی
                      </label>
                      <input
                        id="st-tag"
                        type="text"
                        value={settingsDraft.tagline}
                        onChange={(e) =>
                          setSettingsDraft({ ...settingsDraft, tagline: e.target.value })
                        }
                        className={INPUT_CLASS}
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="st-pharm"
                        className="block font-semibold text-slate-700 dark:text-slate-300 mb-1"
                      >
                        نام دکتر داروساز (مسئول فنی)
                      </label>
                      <input
                        id="st-pharm"
                        type="text"
                        value={settingsDraft.pharmacistName}
                        onChange={(e) =>
                          setSettingsDraft({ ...settingsDraft, pharmacistName: e.target.value })
                        }
                        className={INPUT_CLASS}
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="st-lic"
                        className="block font-semibold text-slate-700 dark:text-slate-300 mb-1"
                      >
                        شماره پروانه و نظام پزشکی
                      </label>
                      <input
                        id="st-lic"
                        type="text"
                        value={settingsDraft.licenseNumber}
                        onChange={(e) =>
                          setSettingsDraft({ ...settingsDraft, licenseNumber: e.target.value })
                        }
                        className={INPUT_CLASS}
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="st-phone"
                        className="block font-semibold text-slate-700 dark:text-slate-300 mb-1"
                      >
                        تلفن مشاوره و پشتیبانی
                      </label>
                      <input
                        id="st-phone"
                        type="text"
                        value={settingsDraft.phone}
                        onChange={(e) =>
                          setSettingsDraft({ ...settingsDraft, phone: e.target.value })
                        }
                        className={`${INPUT_CLASS} font-mono`}
                        dir="ltr"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="st-free"
                        className="block font-semibold text-slate-700 dark:text-slate-300 mb-1"
                      >
                        سقف ارسال رایگان (تومان)
                      </label>
                      <input
                        id="st-free"
                        type="number"
                        min={0}
                        value={settingsDraft.freeShippingThreshold}
                        onChange={(e) =>
                          setSettingsDraft({
                            ...settingsDraft,
                            freeShippingThreshold: Number(e.target.value) || 0,
                          })
                        }
                        className={INPUT_CLASS}
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label
                        htmlFor="st-ann"
                        className="block font-semibold text-slate-700 dark:text-slate-300 mb-1"
                      >
                        متن نوار اطلاع‌رسانی بالای سایت
                      </label>
                      <input
                        id="st-ann"
                        type="text"
                        value={settingsDraft.announcementText}
                        onChange={(e) =>
                          setSettingsDraft({ ...settingsDraft, announcementText: e.target.value })
                        }
                        className={INPUT_CLASS}
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label
                        htmlFor="st-addr"
                        className="block font-semibold text-slate-700 dark:text-slate-300 mb-1"
                      >
                        نشانی داروخانه
                      </label>
                      <input
                        id="st-addr"
                        type="text"
                        value={settingsDraft.address}
                        onChange={(e) =>
                          setSettingsDraft({ ...settingsDraft, address: e.target.value })
                        }
                        className={INPUT_CLASS}
                      />
                    </div>
                  </div>

                  <div className="pt-2 flex justify-end">
                    <button
                      type="submit"
                      className="bg-gradient-to-l from-teal-600 to-emerald-600 hover:from-teal-500 hover:to-emerald-500 text-white px-5 py-2.5 rounded-xl font-bold flex items-center gap-1.5 cursor-pointer shadow-md shadow-teal-600/20"
                    >
                      <Save className="w-4 h-4" />
                      <span>ذخیره تنظیمات فروشگاه</span>
                    </button>
                  </div>
                </form>

                {/* Backup & Restore Card */}
                <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/90 dark:border-slate-800 p-5 shadow-sm space-y-4 text-xs">
                  <div>
                    <h3 className="font-extrabold text-sm text-slate-900 dark:text-white">
                      پشتیبان‌گیری و مدیریت داده‌ها
                    </h3>
                    <p className="text-slate-500 dark:text-slate-400 mt-0.5">
                      دانلود کامل اطلاعات محصولات، تصاویر، سفارش‌ها و تنظیمات در قالب فایل JSON یا بازیابی اطلاعات
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={handleDownloadBackup}
                      className="bg-slate-900 dark:bg-teal-600 hover:bg-slate-800 dark:hover:bg-teal-500 text-white px-4 py-2.5 rounded-xl font-bold flex items-center gap-1.5 cursor-pointer"
                    >
                      <Download className="w-4 h-4" />
                      <span>دانلود فایل پشتیبان (JSON)</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => backupInputRef.current?.click()}
                      className="bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 px-4 py-2.5 rounded-xl font-bold flex items-center gap-1.5 cursor-pointer"
                    >
                      <Upload className="w-4 h-4" />
                      <span>بازیابی از فایل پشتیبان</span>
                    </button>
                    <input
                      ref={backupInputRef}
                      type="file"
                      accept="application/json"
                      onChange={handleImportBackupFile}
                      className="hidden"
                    />

                    <button
                      type="button"
                      onClick={() => {
                        if (
                          confirm(
                            'آیا مطمئن هستید که تمامی تغییرات به اطلاعات پیش‌فرض داروخانه بازنشانی شود؟'
                          )
                        ) {
                          onResetDemoData();
                        }
                      }}
                      className="bg-rose-50 dark:bg-rose-950/50 hover:bg-rose-100 dark:hover:bg-rose-950/80 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800 px-4 py-2.5 rounded-xl font-bold flex items-center gap-1.5 cursor-pointer"
                    >
                      <RotateCcw className="w-4 h-4" />
                      <span>بازنشانی به داده‌های پیش‌فرض</span>
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ==================== MODAL 1: ADD / EDIT PRODUCT (WITH IMAGE UPLOAD) ==================== */}
      <ModalDialog
        isOpen={isProductModalOpen}
        onClose={() => setIsProductModalOpen(false)}
        title={editingProductId ? 'ویرایش مشخصات و تصاویر محصول' : 'افزودن محصول جدید به داروخانه'}
        subtitle="آپلود مستقیم تصویر از دستگاه یا لینک، قیمت‌گذاری، موجودی و اطلاعات دارویی"
        icon={<Package className="w-5 h-5" />}
        maxWidthClass="max-w-3xl"
        closedBy="closerequest"
      >
        <form onSubmit={handleSaveProduct} className="space-y-5 text-xs">
          {/* IMAGE UPLOAD & GALLERY MANAGER */}
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/90 dark:border-slate-700 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <span className="font-bold text-slate-900 dark:text-white block">
                  تصاویر محصول (اصلی و گالری)
                </span>
                <span className="text-[11px] text-slate-500 dark:text-slate-400">
                  تصویر را از کامپیوتر/گوشی بکشید و رها کنید یا دکمه آپلود را بزنید (فشرده‌سازی خودکار)
                </span>
              </div>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="bg-teal-600 hover:bg-teal-500 text-white px-3.5 py-2 rounded-xl font-bold flex items-center gap-1.5 cursor-pointer shadow-xs"
              >
                <ImagePlus className="w-4 h-4" />
                <span>{isUploadingImage ? 'در حال پردازش...' : 'آپلود تصویر از دستگاه'}</span>
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                multiple
                onChange={(e) => handleFilesSelected(e.target.files)}
                className="hidden"
              />
            </div>

            {/* Drag & Drop Area */}
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsDraggingImage(true);
              }}
              onDragLeave={() => setIsDraggingImage(false)}
              onDrop={(e) => {
                e.preventDefault();
                setIsDraggingImage(false);
                handleFilesSelected(e.dataTransfer.files);
              }}
              onClick={() => fileInputRef.current?.click()}
              className={`border-2 border-dashed rounded-2xl p-4 text-center transition-colors cursor-pointer ${
                isDraggingImage
                  ? 'border-teal-500 bg-teal-50/70 dark:bg-teal-950/50'
                  : 'border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 hover:border-teal-500'
              }`}
            >
              <Upload className="w-6 h-6 text-teal-600 dark:text-teal-400 mx-auto mb-1.5" />
              <p className="font-semibold text-slate-700 dark:text-slate-200">
                برای انتخاب عکس کلیک کنید یا فایل‌های تصویر (JPG, PNG, WebP) را اینجا رها کنید
              </p>
              <p className="text-[11px] text-slate-400 mt-0.5">
                امکان انتخاب چند تصویر هم‌زمان برای گالری محصول وجود دارد
              </p>
            </div>

            {/* Optional Add Image via URL */}
            <div className="flex gap-2">
              <div className="relative flex-1">
                <input
                  type="url"
                  aria-label="افزودن تصویر با لینک مستقیم"
                  placeholder="یا آدرس اینترنتی تصویر (https://...) را وارد کنید"
                  value={imageUrlInput}
                  onChange={(e) => setImageUrlInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleAddImageByUrl();
                    }
                  }}
                  className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl py-2 pl-3 pr-8 text-xs font-mono focus:outline-none focus:border-teal-500"
                  dir="ltr"
                />
                <Link2 className="w-3.5 h-3.5 text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2" />
              </div>
              <button
                type="button"
                onClick={handleAddImageByUrl}
                className="bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600 text-slate-800 dark:text-slate-100 px-3.5 py-2 rounded-xl font-semibold shrink-0 cursor-pointer"
              >
                افزودن لینک
              </button>
            </div>

            {imageUploadError && (
              <div
                role="alert"
                className="text-rose-600 dark:text-rose-400 font-semibold text-[11px]"
              >
                {imageUploadError}
              </div>
            )}

            {/* Gallery Thumbnails Preview */}
            {((productForm.images && productForm.images.length > 0) || productForm.image) && (
              <div className="pt-2">
                <div className="text-[11px] text-slate-500 dark:text-slate-400 mb-2">
                  روی هر تصویر کلیک کنید تا به عنوان <strong>تصویر اصلی</strong> انتخاب شود:
                </div>
                <div className="flex flex-wrap gap-3">
                  {(productForm.images && productForm.images.length > 0
                    ? productForm.images
                    : [productForm.image]
                  )
                    .filter(Boolean)
                    .map((img, idx) => {
                      const isPrimary = (productForm.image || productForm.images?.[0]) === img;
                      return (
                        <div
                          key={idx}
                          className={`relative w-20 h-20 rounded-xl overflow-hidden border-2 bg-white group ${
                            isPrimary
                              ? 'border-teal-500 ring-2 ring-teal-500/20'
                              : 'border-slate-200 dark:border-slate-700'
                          }`}
                        >
                          <img
                            src={img}
                            alt={`تصویر ${idx + 1}`}
                            onClick={() => handleSetPrimaryImage(img)}
                            className="w-full h-full object-cover cursor-pointer"
                          />
                          {isPrimary && (
                            <span className="absolute bottom-0 inset-x-0 bg-teal-600 text-white text-[9px] font-bold text-center py-0.5">
                              تصویر اصلی
                            </span>
                          )}
                          <button
                            type="button"
                            onClick={() => handleRemoveGalleryImage(img)}
                            aria-label="حذف تصویر"
                            className="absolute top-1 left-1 w-5 h-5 rounded-full bg-slate-900/75 text-white flex items-center justify-center hover:bg-rose-600 cursor-pointer"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </div>
                      );
                    })}
                </div>
              </div>
            )}
          </div>

          {/* Names */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="prd-name"
                className="block font-semibold text-slate-700 dark:text-slate-300 mb-1"
              >
                نام فارسی محصول *
              </label>
              <input
                id="prd-name"
                type="text"
                required
                value={productForm.name}
                onChange={(e) => setProductForm({ ...productForm, name: e.target.value })}
                placeholder="مثلاً: کپسول امگا ۳ بدون جیوه یوروویتال"
                className={INPUT_CLASS}
              />
            </div>
            <div>
              <label
                htmlFor="prd-en"
                className="block font-semibold text-slate-700 dark:text-slate-300 mb-1"
              >
                نام انگلیسی محصول
              </label>
              <input
                id="prd-en"
                type="text"
                value={productForm.englishName}
                onChange={(e) => setProductForm({ ...productForm, englishName: e.target.value })}
                placeholder="Eurho Vital Omega-3 1000mg"
                className={`${INPUT_CLASS} font-sans`}
                dir="ltr"
              />
            </div>
          </div>

          {/* Category, Subcategory, Brand */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label
                htmlFor="prd-cat"
                className="block font-semibold text-slate-700 dark:text-slate-300 mb-1"
              >
                دسته‌بندی اصلی *
              </label>
              <select
                id="prd-cat"
                value={productForm.category}
                onChange={(e) =>
                  setProductForm({ ...productForm, category: e.target.value as ProductCategory })
                }
                className={INPUT_CLASS}
              >
                {(Object.entries(CATEGORY_LABELS) as [ProductCategory, string][]).map(
                  ([id, label]) => (
                    <option key={id} value={id}>
                      {label}
                    </option>
                  )
                )}
              </select>
            </div>

            <div>
              <label
                htmlFor="prd-subcat"
                className="block font-semibold text-slate-700 dark:text-slate-300 mb-1"
              >
                زیردسته تخصصی
              </label>
              <input
                id="prd-subcat"
                type="text"
                value={productForm.subcategory}
                onChange={(e) => setProductForm({ ...productForm, subcategory: e.target.value })}
                placeholder="مثلاً: تقویت سیستم ایمنی"
                className={INPUT_CLASS}
              />
            </div>

            <div>
              <label
                htmlFor="prd-brand"
                className="block font-semibold text-slate-700 dark:text-slate-300 mb-1"
              >
                برند سازنده *
              </label>
              <input
                id="prd-brand"
                type="text"
                required
                value={productForm.brand}
                onChange={(e) => setProductForm({ ...productForm, brand: e.target.value })}
                placeholder="مثلاً: یوروویتال (Eurho Vital)"
                className={INPUT_CLASS}
              />
            </div>
          </div>

          {/* Pricing & Stock */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label
                htmlFor="prd-price"
                className="block font-semibold text-slate-700 dark:text-slate-300 mb-1"
              >
                قیمت اصلی (تومان) *
              </label>
              <input
                id="prd-price"
                type="number"
                required
                min={1000}
                value={productForm.price}
                onChange={(e) => setProductForm({ ...productForm, price: Number(e.target.value) })}
                className={INPUT_CLASS}
              />
            </div>

            <div>
              <label
                htmlFor="prd-disc"
                className="block font-semibold text-slate-700 dark:text-slate-300 mb-1"
              >
                قیمت با تخفیف (اختیاری)
                {liveDiscountPercent > 0 && (
                  <span className="mr-1.5 text-[10px] bg-rose-50 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 px-1.5 py-0.5 rounded font-bold">
                    {toPersianDigits(liveDiscountPercent)}٪ تخفیف
                  </span>
                )}
              </label>
              <input
                id="prd-disc"
                type="number"
                min={0}
                value={productForm.discountPrice || ''}
                onChange={(e) =>
                  setProductForm({
                    ...productForm,
                    discountPrice: e.target.value ? Number(e.target.value) : undefined,
                  })
                }
                placeholder="خالی = بدون تخفیف"
                className={INPUT_CLASS}
              />
            </div>

            <div>
              <label
                htmlFor="prd-stock"
                className="block font-semibold text-slate-700 dark:text-slate-300 mb-1"
              >
                موجودی انبار (عدد) *
              </label>
              <input
                id="prd-stock"
                type="number"
                required
                min={0}
                value={productForm.stock}
                onChange={(e) => setProductForm({ ...productForm, stock: Number(e.target.value) })}
                className={INPUT_CLASS}
              />
            </div>
          </div>

          {/* Pharmaceutical Specs */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label
                htmlFor="prd-form"
                className="block font-semibold text-slate-700 dark:text-slate-300 mb-1"
              >
                شکل و بسته‌بندی دارویی
              </label>
              <input
                id="prd-form"
                type="text"
                value={productForm.dosageForm}
                onChange={(e) => setProductForm({ ...productForm, dosageForm: e.target.value })}
                placeholder="قرص، کپسول ۶۰ عددی، شربت..."
                className={INPUT_CLASS}
              />
            </div>

            <div>
              <label
                htmlFor="prd-country"
                className="block font-semibold text-slate-700 dark:text-slate-300 mb-1"
              >
                کشور سازنده / تحت لیسانس
              </label>
              <input
                id="prd-country"
                type="text"
                value={productForm.countryOfOrigin}
                onChange={(e) =>
                  setProductForm({ ...productForm, countryOfOrigin: e.target.value })
                }
                placeholder="ایران، آلمان، سوئیس..."
                className={INPUT_CLASS}
              />
            </div>

            <div>
              <label
                htmlFor="prd-exp"
                className="block font-semibold text-slate-700 dark:text-slate-300 mb-1"
              >
                تاریخ انقضا / گارانتی
              </label>
              <input
                id="prd-exp"
                type="text"
                value={productForm.expiryDate || ''}
                onChange={(e) => setProductForm({ ...productForm, expiryDate: e.target.value })}
                placeholder="مثلاً ۱۴۰۷/۰۹"
                className={INPUT_CLASS}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="prd-irc"
                className="block font-semibold text-slate-700 dark:text-slate-300 mb-1"
              >
                کد اصالت سازمان غذا و دارو (IRC)
              </label>
              <input
                id="prd-irc"
                type="text"
                value={productForm.ircCode}
                onChange={(e) => setProductForm({ ...productForm, ircCode: e.target.value })}
                className={`${INPUT_CLASS} font-mono`}
                dir="ltr"
              />
            </div>

            <div>
              <label
                htmlFor="prd-sku"
                className="block font-semibold text-slate-700 dark:text-slate-300 mb-1"
              >
                شناسه قفسه انبار (SKU)
              </label>
              <input
                id="prd-sku"
                type="text"
                value={productForm.sku}
                onChange={(e) => setProductForm({ ...productForm, sku: e.target.value })}
                className={`${INPUT_CLASS} font-mono`}
                dir="ltr"
              />
            </div>
          </div>

          {/* Toggles */}
          <fieldset className="p-3.5 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-200/80 dark:border-slate-700">
            <legend className="text-[11px] font-bold text-slate-700 dark:text-slate-300 px-1">
              وضعیت نمایش و برچسب‌های داروخانه
            </legend>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={productForm.isActive !== false}
                  onChange={(e) => setProductForm({ ...productForm, isActive: e.target.checked })}
                />
                <span className="font-medium text-slate-700 dark:text-slate-200">
                  فعال در فروشگاه
                </span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(productForm.isSpecialOffer)}
                  onChange={(e) =>
                    setProductForm({ ...productForm, isSpecialOffer: e.target.checked })
                  }
                />
                <span className="font-medium text-slate-700 dark:text-slate-200">
                  پیشنهاد شگفت‌انگیز
                </span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(productForm.isPopular)}
                  onChange={(e) => setProductForm({ ...productForm, isPopular: e.target.checked })}
                />
                <span className="font-medium text-slate-700 dark:text-slate-200">کالای پرفروش</span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(productForm.requiresPrescription)}
                  onChange={(e) =>
                    setProductForm({ ...productForm, requiresPrescription: e.target.checked })
                  }
                />
                <span className="font-medium text-amber-800 dark:text-amber-300">
                  نیازمند نسخه پزشک
                </span>
              </label>
            </div>
          </fieldset>

          {/* Descriptions */}
          <div>
            <label
              htmlFor="prd-short"
              className="block font-semibold text-slate-700 dark:text-slate-300 mb-1"
            >
              خلاصه ویژگی‌ها (نمایش بالای صفحه محصول)
            </label>
            <input
              id="prd-short"
              type="text"
              value={productForm.shortDescription}
              onChange={(e) =>
                setProductForm({ ...productForm, shortDescription: e.target.value })
              }
              placeholder="توضیح کوتاه یک‌خطی درباره کاربرد اصلی فرآورده..."
              className={INPUT_CLASS}
            />
          </div>

          <div>
            <label
              htmlFor="prd-desc"
              className="block font-semibold text-slate-700 dark:text-slate-300 mb-1"
            >
              توضیحات علمی و تخصصی کامل
            </label>
            <textarea
              id="prd-desc"
              rows={3}
              value={productForm.description}
              onChange={(e) => setProductForm({ ...productForm, description: e.target.value })}
              placeholder="شرح کامل مکانیسم اثر، مزایا و موارد مصرف..."
              className={INPUT_CLASS}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="prd-usage"
                className="block font-semibold text-slate-700 dark:text-slate-300 mb-1"
              >
                نحوه و مقدار مصرف
              </label>
              <textarea
                id="prd-usage"
                rows={2}
                value={productForm.usageInstructions}
                onChange={(e) =>
                  setProductForm({ ...productForm, usageInstructions: e.target.value })
                }
                className={INPUT_CLASS}
              />
            </div>

            <div>
              <label
                htmlFor="prd-warn"
                className="block font-semibold text-slate-700 dark:text-slate-300 mb-1"
              >
                هشدارها و موارد احتیاط (اختیاری)
              </label>
              <textarea
                id="prd-warn"
                rows={2}
                value={productForm.warnings || ''}
                onChange={(e) => setProductForm({ ...productForm, warnings: e.target.value })}
                placeholder="موارد منع مصرف یا تداخل دارویی..."
                className={INPUT_CLASS}
              />
            </div>
          </div>

          {/* Ingredients Tag Builder */}
          <div>
            <label
              htmlFor="prd-ing"
              className="block font-semibold text-slate-700 dark:text-slate-300 mb-1"
            >
              ترکیبات و مواد موثره
            </label>
            <div className="flex gap-2">
              <input
                id="prd-ing"
                type="text"
                value={ingredientInput}
                onChange={(e) => setIngredientInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddIngredient();
                  }
                }}
                placeholder="نام ماده موثره را بنویسید و افزودن را بزنید (با ویرگول هم جدا می‌شود)"
                className={INPUT_CLASS}
              />
              <button
                type="button"
                onClick={handleAddIngredient}
                className="bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600 text-slate-800 dark:text-slate-100 px-3.5 rounded-xl font-semibold shrink-0 cursor-pointer"
              >
                افزودن ترکیب
              </button>
            </div>
            {productForm.ingredients.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mt-2">
                {productForm.ingredients.map((ing, i) => (
                  <span
                    key={i}
                    className="inline-flex items-center gap-1 bg-teal-50 dark:bg-teal-950/60 text-teal-800 dark:text-teal-300 border border-teal-200 dark:border-teal-800 px-2.5 py-1 rounded-lg text-[11px] font-medium"
                  >
                    {ing}
                    <button
                      type="button"
                      onClick={() =>
                        setProductForm((prev) => ({
                          ...prev,
                          ingredients: prev.ingredients.filter((_, idx) => idx !== i),
                        }))
                      }
                      className="text-teal-600 dark:text-teal-400 hover:text-rose-600 cursor-pointer"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>

          <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={() => setIsProductModalOpen(false)}
              className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 font-semibold cursor-pointer"
            >
              انصراف
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-gradient-to-l from-teal-600 to-emerald-600 hover:from-teal-500 hover:to-emerald-500 text-white font-bold flex items-center gap-1.5 shadow-md shadow-teal-600/20 cursor-pointer"
            >
              <Save className="w-4 h-4" />
              <span>{editingProductId ? 'ذخیره تغییرات محصول' : 'ثبت محصول در داروخانه'}</span>
            </button>
          </div>
        </form>
      </ModalDialog>

      {/* ==================== MODAL 2: DELETE PRODUCT CONFIRMATION ==================== */}
      <ModalDialog
        isOpen={Boolean(deleteConfirmProduct)}
        onClose={() => setDeleteConfirmProduct(null)}
        title="حذف کالا از انبار داروخانه"
        icon={<AlertTriangle className="w-5 h-5 text-rose-600" />}
        maxWidthClass="max-w-md"
      >
        {deleteConfirmProduct && (
          <div className="space-y-4 text-xs">
            <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
              آیا از حذف کامل محصول{' '}
              <strong className="text-slate-900 dark:text-white">
                «{deleteConfirmProduct.name}»
              </strong>{' '}
              از انبار اطمینان دارید؟ (در صورت نیاز به عدم نمایش موقت، می‌توانید وضعیت نمایش را مخفی
              کنید.)
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                autoFocus
                onClick={() => setDeleteConfirmProduct(null)}
                className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-semibold cursor-pointer"
              >
                انصراف
              </button>
              <button
                type="button"
                onClick={() => {
                  onDeleteProduct(deleteConfirmProduct.id);
                  setDeleteConfirmProduct(null);
                }}
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold cursor-pointer"
              >
                بله، حذف شود
              </button>
            </div>
          </div>
        )}
      </ModalDialog>

      {/* ==================== MODAL 3: ORDER DETAIL & PRINTABLE INVOICE ==================== */}
      <ModalDialog
        isOpen={Boolean(selectedOrder)}
        onClose={() => setSelectedOrderId(null)}
        title={selectedOrder ? `پرونده سفارش ${selectedOrder.orderNumber}` : 'جزئیات سفارش'}
        subtitle={selectedOrder ? `ثبت‌شده در تاریخ ${selectedOrder.date}` : undefined}
        icon={<ShoppingBag className="w-5 h-5" />}
        maxWidthClass="max-w-3xl"
      >
        {selectedOrder && (
          <div className="printable-invoice space-y-5 text-xs">
            {/* Header */}
            <div className="border-b border-slate-200 dark:border-slate-800 pb-3 flex items-center justify-between">
              <div>
                <div className="font-black text-sm text-slate-900 dark:text-white">
                  فاکتور رسمی {settings.storeName} ({settings.tagline})
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                  {settings.address}
                </div>
              </div>
              <div className="text-left font-mono">
                <div className="font-bold text-slate-900 dark:text-white">
                  {selectedOrder.orderNumber}
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400">
                  {selectedOrder.date}
                </div>
              </div>
            </div>

            {/* Workflow Status Bar */}
            <div className="p-4 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-200/80 dark:border-slate-700 space-y-3 no-print">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="text-slate-500 dark:text-slate-400">وضعیت فعلی:</span>
                  <span
                    className={`px-2.5 py-1 rounded-full font-bold border ${
                      ORDER_STATUS_META[selectedOrder.status].badgeClass
                    }`}
                  >
                    {ORDER_STATUS_META[selectedOrder.status].label}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {getNextOrderStatus(selectedOrder.status) && (
                    <button
                      type="button"
                      onClick={() => {
                        const next = getNextOrderStatus(selectedOrder.status);
                        if (next) onUpdateOrder(selectedOrder.id, { status: next });
                      }}
                      className="bg-teal-600 hover:bg-teal-500 text-white px-3.5 py-1.5 rounded-xl font-bold flex items-center gap-1 cursor-pointer"
                    >
                      <span>
                        انتقال به مرحله «
                        {ORDER_STATUS_META[getNextOrderStatus(selectedOrder.status)!].label}»
                      </span>
                      <ChevronLeft className="w-3.5 h-3.5" />
                    </button>
                  )}

                  {selectedOrder.status !== 'canceled' && selectedOrder.status !== 'delivered' && (
                    <button
                      type="button"
                      onClick={() => {
                        if (
                          confirm(
                            'آیا از لغو این سفارش اطمینان دارید؟ موجودی کالاهای فاکتور به انبار بازگردانده می‌شود.'
                          )
                        ) {
                          onUpdateOrder(selectedOrder.id, { status: 'canceled' });
                        }
                      }}
                      className="bg-rose-50 dark:bg-rose-950/50 hover:bg-rose-100 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800 px-3 py-1.5 rounded-xl font-semibold cursor-pointer"
                    >
                      لغو سفارش و برگشت به انبار
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Customer & Payment Details */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-2">
                <div className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                  <MapPin className="w-4 h-4 text-teal-600 dark:text-teal-400" />
                  <span>مشخصات گیرنده و نشانی ارسال</span>
                </div>
                <div className="text-slate-700 dark:text-slate-300 space-y-1 leading-relaxed">
                  <div>
                    نام گیرنده: <strong>{selectedOrder.address.recipientName}</strong>
                  </div>
                  <div className="flex items-center gap-2">
                    <span>تلفن تماس:</span>
                    <a
                      href={`tel:${selectedOrder.address.phone}`}
                      className="font-mono font-bold text-teal-700 dark:text-teal-400 hover:underline"
                    >
                      {selectedOrder.address.phone}
                    </a>
                  </div>
                  <div>
                    نشانی: {selectedOrder.address.province}، {selectedOrder.address.city}،{' '}
                    {selectedOrder.address.postalAddress}
                  </div>
                  <div>
                    کد پستی:{' '}
                    <span className="font-mono font-semibold">
                      {selectedOrder.address.postalCode}
                    </span>
                  </div>
                </div>
              </div>

              <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-2">
                <div className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                  <CreditCard className="w-4 h-4 text-teal-600 dark:text-teal-400" />
                  <span>اطلاعات پرداخت و ارسال</span>
                </div>
                <div className="text-slate-700 dark:text-slate-300 space-y-1 leading-relaxed">
                  <div>
                    درگاه پرداخت:{' '}
                    <strong>
                      {selectedOrder.paymentGateway === 'zarinpal'
                        ? 'زرین‌پال'
                        : selectedOrder.paymentGateway === 'mellat'
                        ? 'به‌پرداخت ملت'
                        : 'بانک سامان'}
                    </strong>
                  </div>
                  <div>
                    شماره مرجع بانکی:{' '}
                    <span className="font-mono font-semibold">
                      {selectedOrder.bankRefId || '—'}
                    </span>
                  </div>
                  <div>
                    روش حمل:{' '}
                    <strong>
                      {SHIPPING_METHODS.find((m) => m.id === selectedOrder.shippingMethod)?.name ||
                        selectedOrder.shippingMethod}
                    </strong>
                  </div>
                  <div>
                    کد رهگیری مرسوله:{' '}
                    <span className="font-mono font-bold text-slate-900 dark:text-white">
                      {selectedOrder.shippingTrackingCode || 'ثبت نشده'}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Order Items Table */}
            <div className="border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden">
              <table className="w-full text-right text-xs">
                <thead className="bg-slate-50 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 border-b border-slate-200 dark:border-slate-700">
                  <tr>
                    <th className="py-2.5 px-3 font-semibold">شرح کالا</th>
                    <th className="py-2.5 px-3 font-semibold">تعداد</th>
                    <th className="py-2.5 px-3 font-semibold">فی واحد</th>
                    <th className="py-2.5 px-3 font-semibold text-left">جمع ردیف</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {selectedOrder.items.map((item, idx) => (
                    <tr key={idx}>
                      <td className="py-2.5 px-3">
                        <div className="flex items-center gap-2.5">
                          <img
                            src={item.image}
                            alt={item.productName}
                            className="w-9 h-9 rounded-lg object-cover border border-slate-200 dark:border-slate-700 bg-white no-print"
                          />
                          <div>
                            <div className="font-bold text-slate-900 dark:text-white">
                              {item.productName}
                            </div>
                            {(item.ircCode || item.sku) && (
                              <div className="text-[10px] text-slate-400 font-mono">
                                {item.ircCode ? `IRC: ${item.ircCode}` : ''}{' '}
                                {item.sku ? `· SKU: ${item.sku}` : ''}
                              </div>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="py-2.5 px-3 font-bold">
                        {toPersianDigits(item.quantity)} عدد
                      </td>
                      <td className="py-2.5 px-3">{formatPrice(item.priceAtPurchase)}</td>
                      <td className="py-2.5 px-3 text-left font-bold text-slate-900 dark:text-white">
                        {formatPrice(item.priceAtPurchase * item.quantity)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              <div className="bg-slate-50 dark:bg-slate-800/60 p-3.5 border-t border-slate-200 dark:border-slate-700 space-y-1.5">
                <div className="flex justify-between text-slate-600 dark:text-slate-300">
                  <span>جمع کل اقلام:</span>
                  <span>{formatPrice(selectedOrder.totalProductsPrice)}</span>
                </div>
                <div className="flex justify-between text-slate-600 dark:text-slate-300">
                  <span>هزینه ارسال:</span>
                  <span>
                    {selectedOrder.shippingCost === 0
                      ? 'رایگان'
                      : formatPrice(selectedOrder.shippingCost)}
                  </span>
                </div>
                {selectedOrder.discountAmount > 0 && (
                  <div className="flex justify-between text-teal-700 dark:text-teal-400 font-semibold">
                    <span>
                      تخفیف {selectedOrder.couponCode ? `(${selectedOrder.couponCode})` : ''}:
                    </span>
                    <span>- {formatPrice(selectedOrder.discountAmount)}</span>
                  </div>
                )}
                <div className="flex justify-between text-sm font-black text-slate-900 dark:text-white pt-1.5 border-t border-slate-200 dark:border-slate-700">
                  <span>مبلغ نهایی پرداخت‌شده:</span>
                  <span className="text-teal-700 dark:text-teal-400">
                    {formatPrice(selectedOrder.finalAmount)}
                  </span>
                </div>
              </div>
            </div>

            {/* Admin Tracking Code & Notes Form */}
            <div className="p-4 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-200 dark:border-slate-700 space-y-3 no-print">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="ord-track"
                    className="block font-semibold text-slate-700 dark:text-slate-300 mb-1"
                  >
                    کد رهگیری مرسوله / بارکد پستی
                  </label>
                  <input
                    id="ord-track"
                    type="text"
                    value={orderTrackingDraft}
                    onChange={(e) => setOrderTrackingDraft(e.target.value)}
                    placeholder="مثلاً POST-IR-2938471..."
                    className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl p-2.5 font-mono focus:outline-none focus:border-teal-500"
                    dir="ltr"
                  />
                </div>

                <div>
                  <label
                    htmlFor="ord-note"
                    className="block font-semibold text-slate-700 dark:text-slate-300 mb-1"
                  >
                    یادداشت داخلی داروخانه
                  </label>
                  <input
                    id="ord-note"
                    type="text"
                    value={orderNotesDraft}
                    onChange={(e) => setOrderNotesDraft(e.target.value)}
                    placeholder="یادداشت کنترل اصالت یا هماهنگی ارسال..."
                    className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl p-2.5 focus:outline-none focus:border-teal-500"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 px-4 py-2 rounded-xl font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  <Printer className="w-4 h-4" />
                  <span>چاپ فاکتور و برچسب پستی</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    onUpdateOrder(selectedOrder.id, {
                      shippingTrackingCode: orderTrackingDraft.trim(),
                      adminNotes: orderNotesDraft.trim(),
                    });
                    setSelectedOrderId(null);
                  }}
                  className="bg-gradient-to-l from-teal-600 to-emerald-600 hover:from-teal-500 hover:to-emerald-500 text-white px-5 py-2 rounded-xl font-bold flex items-center gap-1.5 cursor-pointer shadow-sm"
                >
                  <Save className="w-4 h-4" />
                  <span>ذخیره اطلاعات سفارش</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </ModalDialog>

      {/* ==================== MODAL 4: PRESCRIPTION REVIEW ==================== */}
      <ModalDialog
        isOpen={Boolean(selectedPrescription)}
        onClose={() => setSelectedPrescriptionId(null)}
        title={
          selectedPrescription
            ? `بررسی نسخه ${selectedPrescription.patientName} (${selectedPrescription.trackingCode})`
            : 'بررسی نسخه'
        }
        icon={<FileText className="w-5 h-5" />}
        maxWidthClass="max-w-2xl"
      >
        {selectedPrescription && (
          <div className="space-y-4 text-xs">
            <div className="rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-700 bg-slate-900/5 dark:bg-slate-950">
              <img
                src={selectedPrescription.prescriptionImage}
                alt={`نسخه ${selectedPrescription.patientName}`}
                onClick={() => setIsRxImageZoomed(!isRxImageZoomed)}
                className={`w-full transition-all cursor-zoom-in ${
                  isRxImageZoomed ? 'max-h-none object-contain' : 'max-h-72 object-contain'
                }`}
              />
              <div className="px-3 py-1.5 bg-slate-100 dark:bg-slate-800 text-[11px] text-slate-500 dark:text-slate-400 text-center">
                برای بزرگ‌نمایی یا کوچک‌نمایی تصویر نسخه روی آن کلیک کنید
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 p-3.5 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-200 dark:border-slate-700">
              <div>
                <span className="text-slate-400 block text-[11px]">نام بیمار</span>
                <strong className="text-slate-900 dark:text-white">
                  {selectedPrescription.patientName}
                </strong>
              </div>
              <div>
                <span className="text-slate-400 block text-[11px]">شماره تماس</span>
                <a
                  href={`tel:${selectedPrescription.patientPhone}`}
                  className="font-mono font-bold text-teal-700 dark:text-teal-400"
                >
                  {selectedPrescription.patientPhone}
                </a>
              </div>
              <div>
                <span className="text-slate-400 block text-[11px]">کد ملی</span>
                <strong className="font-mono text-slate-900 dark:text-white">
                  {selectedPrescription.nationalCode || 'ثبت نشده'}
                </strong>
              </div>
              <div>
                <span className="text-slate-400 block text-[11px]">نوع بیمه</span>
                <strong className="text-slate-900 dark:text-white">
                  {INSURANCE_LABELS[selectedPrescription.insuranceType]}
                </strong>
              </div>
            </div>

            {selectedPrescription.notes && (
              <div className="p-3 bg-amber-50/70 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 rounded-xl text-amber-950 dark:text-amber-200">
                <strong>توضیحات بیمار:</strong> {selectedPrescription.notes}
              </div>
            )}

            <form
              onSubmit={(e) => {
                e.preventDefault();
                onUpdatePrescription(selectedPrescription.id, {
                  status: rxStatusDraft,
                  estimatedPrice: rxPriceDraft ? Number(rxPriceDraft) : undefined,
                  pharmacistNotes: rxNotesDraft.trim(),
                });
                setSelectedPrescriptionId(null);
              }}
              className="space-y-3 pt-2 border-t border-slate-200 dark:border-slate-800"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="rx-status"
                    className="block font-semibold text-slate-700 dark:text-slate-300 mb-1"
                  >
                    وضعیت نسخه
                  </label>
                  <select
                    id="rx-status"
                    value={rxStatusDraft}
                    onChange={(e) => setRxStatusDraft(e.target.value as PrescriptionStatus)}
                    className={INPUT_CLASS}
                  >
                    <option value="pending_review">در انتظار بررسی</option>
                    <option value="pricing">در حال استعلام بیمه و قیمت‌گذاری</option>
                    <option value="approved">تایید شده و آماده ارسال</option>
                    <option value="rejected">نیاز به اصلاح / رد شده</option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="rx-price"
                    className="block font-semibold text-slate-700 dark:text-slate-300 mb-1"
                  >
                    سهم قابل پرداخت بیمار (تومان - اختیاری)
                  </label>
                  <input
                    id="rx-price"
                    type="number"
                    min={0}
                    value={rxPriceDraft}
                    onChange={(e) => setRxPriceDraft(e.target.value)}
                    placeholder="مثلاً 380000"
                    className={INPUT_CLASS}
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="rx-notes"
                  className="block font-semibold text-slate-700 dark:text-slate-300 mb-1"
                >
                  پاسخ و راهنمایی دکتر داروساز (نمایش به بیمار در بخش پیگیری)
                </label>
                <textarea
                  id="rx-notes"
                  rows={3}
                  value={rxNotesDraft}
                  onChange={(e) => setRxNotesDraft(e.target.value)}
                  placeholder="مثلاً: نسخه در سامانه بیمه تایید شد و تمامی اقلام موجود است..."
                  className={INPUT_CLASS}
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setSelectedPrescriptionId(null)}
                  className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 font-semibold cursor-pointer"
                >
                  بستن
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-gradient-to-l from-teal-600 to-emerald-600 hover:from-teal-500 hover:to-emerald-500 text-white font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  <Save className="w-4 h-4" />
                  <span>ثبت نتیجه بررسی نسخه</span>
                </button>
              </div>
            </form>
          </div>
        )}
      </ModalDialog>
    </div>
  );
};
