export type ProductCategory =
  | 'supplements'       // مکمل‌های غذایی و ویتامین
  | 'sports'            // مکمل ورزشی و بدنسازی
  | 'skin-hair'         // مراقبت پوست، مو و زیبایی
  | 'baby-mom'          // مادر و کودک
  | 'medical-devices'   // تجهیزات پزشکی و ارتوپدی
  | 'hygiene-intimate'  // بهداشت شخصی و مراقبت
  | 'otc-medicines';    // داروهای بدون نسخه (OTC)

export interface Product {
  id: string;
  name: string;              // نام فارسی کالا
  englishName: string;       // نام انگلیسی
  slug: string;
  category: ProductCategory;
  subcategory: string;
  brand: string;
  price: number;             // قیمت اصلی به تومان
  discountPrice?: number;    // قیمت ویژه / تخفیف‌دار
  stock: number;             // موجودی انبار
  ircCode: string;           // شناسه ۱۶ یا ۱۴ رقمی سازمان غذا و دارو (IRC)
  sku: string;               // کد انبارداری (SKU)
  description: string;       // توضیحات کامل
  shortDescription: string;  // خلاصه ویژگی‌ها
  usageInstructions: string; // دستور و نحوه مصرف
  warnings?: string;         // هشدارها و موارد منع مصرف
  expiryDate?: string;       // تاریخ انقضا (مثلاً ۱۴۰۷/۰۶)
  ingredients: string[];     // ترکیبات شاخص
  dosageForm: string;        // شکل دارویی (قرص، کپسول، شربت، کرم...)
  countryOfOrigin: string;   // کشور سازنده
  image: string;             // تصویر اصلی (URL یا Base64 فشرده‌شده)
  images?: string[];         // گالری تصاویر محصول
  rating: number;
  reviewCount: number;
  isPopular?: boolean;
  isSpecialOffer?: boolean;
  requiresPrescription?: boolean;
  isActive?: boolean;        // فعال / مخفی در فروشگاه
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface Review {
  id: string;
  productId: string;
  userName: string;
  userPhoneMasked: string;
  rating: number;
  comment: string;
  date: string;
  isApproved: boolean;
  adminReply?: string;
  purchaseVerified: boolean;
}

export type ShippingMethodId = 'alopeyk' | 'snappbox' | 'iranpost' | 'tipax';

export interface ShippingMethod {
  id: ShippingMethodId;
  name: string;
  provider: string;
  estimatedTime: string;
  baseCost: number;
  description: string;
  availableCities: string[];
}

export interface Address {
  recipientName: string;
  phone: string;
  province: string;
  city: string;
  postalAddress: string;
  postalCode: string;
}

export type OrderStatus =
  | 'pending_payment'      // در انتظار پرداخت
  | 'paid'                 // ثبت و پرداخت شده
  | 'preparing'            // در حال آماده‌سازی در داروخانه
  | 'shipped'              // تحویل به پیک / پست
  | 'delivered'            // تحویل شده به مشتری
  | 'canceled';            // لغو شده

export interface OrderItem {
  productId: string;
  productName: string;
  priceAtPurchase: number;
  quantity: number;
  image: string;
  ircCode?: string;
  sku?: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  date: string;
  updatedAt?: string;
  status: OrderStatus;
  items: OrderItem[];
  totalProductsPrice: number;
  shippingCost: number;
  discountAmount: number;
  couponCode?: string;
  finalAmount: number;
  shippingMethod: ShippingMethodId;
  shippingTrackingCode?: string;
  paymentGateway: 'zarinpal' | 'saman' | 'mellat';
  bankRefId?: string;
  address: Address;
  customerNotes?: string;
  adminNotes?: string;
}

export type PrescriptionStatus = 'pending_review' | 'pricing' | 'approved' | 'rejected';

export interface PrescriptionRequest {
  id: string;
  trackingCode: string;
  patientName: string;
  patientPhone: string;
  nationalCode: string;
  electronicRxCode?: string;
  insuranceType: 'tamin' | 'salamat' | 'armed_forces' | 'free';
  prescriptionImage: string;
  notes: string;
  status: PrescriptionStatus;
  estimatedPrice?: number;
  pharmacistNotes?: string;
  createdAt: string;
  updatedAt?: string;
}

export interface Coupon {
  id: string;
  code: string;
  type: 'percent' | 'fixed';
  value: number;             // درصد (مثلاً 10) یا مبلغ ثابت به تومان
  minOrderAmount: number;    // حداقل مبلغ سبد خرید
  maxDiscount?: number;      // سقف تخفیف برای درصدی
  usageLimit?: number;
  usedCount: number;
  isActive: boolean;
  description: string;
}

export interface StoreSettings {
  storeName: string;
  tagline: string;
  pharmacistName: string;
  licenseNumber: string;
  phone: string;
  emergencyPhone: string;
  address: string;
  workingHours: string;
  freeShippingThreshold: number;
  announcementText: string;
}

export interface UserSession {
  phone: string;
  name?: string;
  role: 'customer' | 'admin' | 'pharmacist';
  token?: string;
}
