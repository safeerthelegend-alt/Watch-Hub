export type OrderStatus =
  | 'Pending'
  | 'Confirmed'
  | 'Processing'
  | 'Shipped'
  | 'Delivered'
  | 'Cancelled';

export type PaymentStatus = 'Unpaid' | 'Pending Verification' | 'Paid' | 'Refunded';

export type DiscountType = 'percentage' | 'fixed';

export interface ProductSpec {
  label: string;
  value: string;
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  brand: string;
  categoryId: string;
  price: number;
  discountPrice: number | null;
  description: string;
  images: string[];
  stock: number;
  sku: string;
  specifications: ProductSpec[];
  featured: boolean;
  isNewArrival: boolean;
  isBestSeller: boolean;
  published: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
  image: string;
  visible: boolean;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
}

export interface OrderItem {
  productId: string;
  productName: string;
  sku: string;
  image: string;
  unitPrice: number;
  quantity: number;
  subtotal: number;
}

export interface OrderCustomerSnapshot {
  name: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  postalCode?: string;
  notes?: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  customerId: string;
  customer: OrderCustomerSnapshot;
  items: OrderItem[];
  subtotal: number;
  discountAmount: number;
  couponCode: string | null;
  shippingFee: number;
  totalAmount: number;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  orderChannel: 'WhatsApp' | 'Direct';
  createdAt: string;
  updatedAt: string;
}

export interface Customer {
  id: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  notes: string;
  createdAt: string;
  updatedAt: string;
}

export interface Coupon {
  id: string;
  code: string;
  description: string;
  discountType: DiscountType;
  discountValue: number;
  minOrderAmount: number;
  expiresAt: string;
  enabled: boolean;
  usageCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface PromoBanner {
  id: string;
  title: string;
  subtitle: string;
  ctaLabel: string;
  ctaLink: string;
  image: string;
  active: boolean;
}

export interface HomepageConfig {
  heroKicker: string;
  heroTitle: string;
  heroSubtitle: string;
  heroImage: string;
  heroPrimaryCtaLabel: string;
  heroPrimaryCtaLink: string;
  heroSecondaryCtaLabel: string;
  heroSecondaryCtaLink: string;
  showAnnouncementBar: boolean;
  announcementText: string;
  showFeaturedSection: boolean;
  featuredTitle: string;
  featuredSubtitle: string;
  showNewArrivalsSection: boolean;
  newArrivalsTitle: string;
  newArrivalsSubtitle: string;
  showBestSellersSection: boolean;
  bestSellersTitle: string;
  bestSellersSubtitle: string;
  showPromoBanner: boolean;
  promoBanner: PromoBanner;
  showCraftsmanshipSection: boolean;
  craftsmanshipTitle: string;
  craftsmanshipBody: string;
  craftsmanshipImage: string;
  updatedAt: string;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export interface NavLinkItem {
  id: string;
  label: string;
  path: string;
  visible: boolean;
}

export interface SocialLinks {
  instagram: string;
  facebook: string;
  twitter: string;
  youtube: string;
  whatsapp: string;
}

export interface WebsitePagesConfig {
  aboutTitle: string;
  aboutSubtitle: string;
  aboutBody: string;
  contactTitle: string;
  contactSubtitle: string;
  contactAddress: string;
  contactHours: string;
  contactEmail: string;
  contactPhone: string;
  privacyTitle: string;
  privacyBody: string;
  termsTitle: string;
  termsBody: string;
  faqTitle: string;
  faqItems: FaqItem[];
  footerTagline: string;
  footerCopyright: string;
  navLinks: NavLinkItem[];
  socialLinks: SocialLinks;
  updatedAt: string;
}

export interface WebsiteSettings {
  siteName: string;
  logoImage: string;
  whatsappNumber: string;
  contactPhone: string;
  contactEmail: string;
  currency: 'USD' | 'PKR' | 'EUR' | 'GBP';
  currencySymbol: string;
  shippingFee: number;
  freeShippingThreshold: number;
  shippingInfo: string;
  announcementBarText: string;
  announcementBarEnabled: boolean;
  socialLinks: SocialLinks;
  updatedAt: string;
}

export interface MediaItem {
  id: string;
  name: string;
  mimeType: string;
  size: number;
  source: 'indexeddb' | 'asset';
  url: string; // For assets: "/src/assets/images/..."; for indexeddb: "idb://<id>"
  folder: 'Products' | 'Categories' | 'Homepage' | 'Branding' | 'General';
  createdAt: string;
}

export interface AdminProfile {
  name: string;
  email: string;
  role: string;
  passwordSalt: string;
  passwordHash: string;
  updatedAt: string;
}

export interface AdminSession {
  authenticated: boolean;
  email: string;
  name: string;
  role: string;
  loggedInAt: string;
}

export interface CartItem {
  productId: string;
  quantity: number;
}

export type AdminSection =
  | 'dashboard'
  | 'products'
  | 'categories'
  | 'orders'
  | 'customers'
  | 'homepage'
  | 'pages'
  | 'coupons'
  | 'media'
  | 'settings'
  | 'profile';

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info';
  message: string;
}
