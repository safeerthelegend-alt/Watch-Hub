import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  deleteImageBlob,
  extractIndexedDbId,
  isIndexedDbRef,
  saveImageBlob,
} from '../storage/indexedDb.ts';
import { chronoStorage, initializeLocalDatabase } from '../storage/localStorage.ts';
import { STORAGE_KEYS, SYNC_EVENT_NAME } from '../storage/storageKeys.ts';
import {
  CURRENCY_SYMBOLS,
  generateId,
  getEffectivePrice,
  slugify,
} from '../utils/format.ts';
import { generateSalt, hashPasswordLocal } from '../utils/validation.ts';
import type {
  AdminProfile,
  AdminSession,
  CartItem,
  Category,
  Coupon,
  Customer,
  HomepageConfig,
  MediaItem,
  Order,
  OrderCustomerSnapshot,
  OrderStatus,
  PaymentStatus,
  Product,
  ToastMessage,
  WebsitePagesConfig,
  WebsiteSettings,
} from '../../types/chrono.ts';

interface ChronoContextValue {
  // Data
  products: Product[];
  categories: Category[];
  orders: Order[];
  customers: Customer[];
  coupons: Coupon[];
  homepage: HomepageConfig;
  pages: WebsitePagesConfig;
  settings: WebsiteSettings;
  media: MediaItem[];
  cart: CartItem[];
  cartCount: number;
  adminSession: AdminSession | null;
  hasAdminAccount: boolean;
  adminProfileMeta: { name: string; email: string; role: string; updatedAt: string } | null;
  toasts: ToastMessage[];
  ready: boolean;

  // Navigation helper (SPA pushState)
  currentPath: string;
  navigate: (path: string) => void;

  // Toasts
  pushToast: (message: string, type?: ToastMessage['type']) => void;
  dismissToast: (id: string) => void;

  // Products CRUD
  createProduct: (input: Omit<Product, 'id' | 'slug' | 'createdAt' | 'updatedAt'>) => Product;
  updateProduct: (id: string, updates: Partial<Omit<Product, 'id' | 'createdAt'>>) => void;
  deleteProduct: (id: string) => void;

  // Categories CRUD
  createCategory: (input: Omit<Category, 'id' | 'slug' | 'createdAt' | 'updatedAt'>) => Category;
  updateCategory: (id: string, updates: Partial<Omit<Category, 'id' | 'createdAt'>>) => void;
  deleteCategory: (id: string) => void;

  // Orders CRUD & WhatsApp Checkout
  placeOrder: (params: {
    customer: OrderCustomerSnapshot;
    couponCode?: string | null;
  }) => { order: Order | null; error?: string };
  updateOrderStatus: (id: string, status: OrderStatus) => void;
  updateOrderPaymentStatus: (id: string, paymentStatus: PaymentStatus) => void;
  deleteOrder: (id: string) => void;

  // Customers CRUD
  createCustomer: (input: Omit<Customer, 'id' | 'createdAt' | 'updatedAt'>) => Customer;
  updateCustomer: (id: string, updates: Partial<Omit<Customer, 'id' | 'createdAt'>>) => void;
  deleteCustomer: (id: string) => void;

  // Coupons CRUD & Validation
  createCoupon: (input: Omit<Coupon, 'id' | 'usageCount' | 'createdAt' | 'updatedAt'>) => Coupon;
  updateCoupon: (id: string, updates: Partial<Omit<Coupon, 'id' | 'createdAt'>>) => void;
  deleteCoupon: (id: string) => void;
  validateCoupon: (code: string, subtotal: number) => {
    valid: boolean;
    coupon?: Coupon;
    discountAmount: number;
    error?: string;
  };

  // Homepage / Pages / Settings
  updateHomepage: (updates: Partial<HomepageConfig>) => void;
  updatePages: (updates: Partial<WebsitePagesConfig>) => void;
  updateSettings: (updates: Partial<WebsiteSettings>) => void;
  resetAllToDefaults: () => void;

  // Media Library (IndexedDB blobs + LocalStorage metadata)
  uploadMediaFile: (file: File, folder?: MediaItem['folder']) => Promise<MediaItem>;
  replaceMediaFile: (id: string, file: File) => Promise<MediaItem>;
  deleteMediaItem: (id: string) => Promise<void>;

  // Cart
  addToCart: (productId: string, quantity?: number) => void;
  updateCartQty: (productId: string, quantity: number) => void;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;

  // Local-only demonstration auth
  setupInitialAdmin: (params: { name: string; email: string; password: string }) => Promise<void>;
  loginAdmin: (email: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  logoutAdmin: () => void;
  updateAdminProfile: (params: {
    name: string;
    email: string;
    currentPassword?: string;
    newPassword?: string;
  }) => Promise<{ ok: boolean; error?: string }>;
}

const ChronoContext = createContext<ChronoContextValue | null>(null);

export const ChronoProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [ready, setReady] = useState(false);
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [homepage, setHomepage] = useState<HomepageConfig>(() => chronoStorage.getHomepage());
  const [pages, setPages] = useState<WebsitePagesConfig>(() => chronoStorage.getPages());
  const [settings, setSettings] = useState<WebsiteSettings>(() => chronoStorage.getSettings());
  const [media, setMedia] = useState<MediaItem[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [adminSession, setAdminSession] = useState<AdminSession | null>(null);
  const [adminProfile, setAdminProfile] = useState<AdminProfile | null>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [currentPath, setCurrentPath] = useState<string>(() =>
    typeof window !== 'undefined' ? window.location.pathname || '/' : '/',
  );

  const hydrateFromStorage = useCallback(() => {
    setProducts(chronoStorage.getProducts());
    setCategories(chronoStorage.getCategories());
    setOrders(chronoStorage.getOrders());
    setCustomers(chronoStorage.getCustomers());
    setCoupons(chronoStorage.getCoupons());
    setHomepage(chronoStorage.getHomepage());
    setPages(chronoStorage.getPages());
    setSettings(chronoStorage.getSettings());
    setMedia(chronoStorage.getMediaMeta());
    setCart(chronoStorage.getCart());
    setAdminProfile(chronoStorage.getAdminProfile());
    setAdminSession(chronoStorage.getAdminSession());
  }, []);

  useEffect(() => {
    initializeLocalDatabase();
    hydrateFromStorage();
    setReady(true);

    const handleStorageEvent = (event: StorageEvent) => {
      if (!event.key || event.key.startsWith('chrono_luxe_')) {
        hydrateFromStorage();
      }
    };

    const handleCustomSync = () => {
      hydrateFromStorage();
    };

    const handlePopState = () => {
      setCurrentPath(window.location.pathname || '/');
    };

    window.addEventListener('storage', handleStorageEvent);
    window.addEventListener(SYNC_EVENT_NAME, handleCustomSync);
    window.addEventListener('popstate', handlePopState);

    return () => {
      window.removeEventListener('storage', handleStorageEvent);
      window.removeEventListener(SYNC_EVENT_NAME, handleCustomSync);
      window.removeEventListener('popstate', handlePopState);
    };
  }, [hydrateFromStorage]);

  const navigate = useCallback((path: string) => {
    if (typeof window !== 'undefined' && window.location.pathname !== path) {
      window.history.pushState({}, '', path);
    }
    setCurrentPath(path);
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  const pushToast = useCallback((message: string, type: ToastMessage['type'] = 'success') => {
    const id = generateId('toast');
    setToasts((prev) => [...prev, { id, type, message }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 3600);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  // Products CRUD
  const createProduct = useCallback(
    (input: Omit<Product, 'id' | 'slug' | 'createdAt' | 'updatedAt'>): Product => {
      const now = new Date().toISOString();
      const baseSlug = slugify(input.name) || generateId('watch');
      const existing = chronoStorage.getProducts();
      const uniqueSlug = existing.some((p) => p.slug === baseSlug)
        ? `${baseSlug}-${Math.random().toString(36).slice(2, 5)}`
        : baseSlug;

      const product: Product = {
        ...input,
        id: generateId('prod'),
        slug: uniqueSlug,
        createdAt: now,
        updatedAt: now,
      };
      const next = [product, ...existing];
      chronoStorage.saveProducts(next);
      pushToast(`Added "${product.name}" to catalog`);
      return product;
    },
    [pushToast],
  );

  const updateProduct = useCallback(
    (id: string, updates: Partial<Omit<Product, 'id' | 'createdAt'>>) => {
      const existing = chronoStorage.getProducts();
      const next = existing.map((item) => {
        if (item.id !== id) return item;
        return {
          ...item,
          ...updates,
          slug: updates.name ? slugify(updates.name) || item.slug : item.slug,
          updatedAt: new Date().toISOString(),
        };
      });
      chronoStorage.saveProducts(next);
      pushToast('Product updated and synced live');
    },
    [pushToast],
  );

  const deleteProduct = useCallback(
    (id: string) => {
      const existing = chronoStorage.getProducts();
      const target = existing.find((p) => p.id === id);
      chronoStorage.saveProducts(existing.filter((p) => p.id !== id));
      const existingCart = chronoStorage.getCart();
      if (existingCart.some((c) => c.productId === id)) {
        chronoStorage.saveCart(existingCart.filter((c) => c.productId !== id));
      }
      pushToast(target ? `Deleted "${target.name}"` : 'Product deleted');
    },
    [pushToast],
  );

  // Categories CRUD
  const createCategory = useCallback(
    (input: Omit<Category, 'id' | 'slug' | 'createdAt' | 'updatedAt'>): Category => {
      const now = new Date().toISOString();
      const existing = chronoStorage.getCategories();
      const category: Category = {
        ...input,
        id: generateId('cat'),
        slug: slugify(input.name) || generateId('category'),
        createdAt: now,
        updatedAt: now,
      };
      chronoStorage.saveCategories([...existing, category]);
      pushToast(`Created category "${category.name}"`);
      return category;
    },
    [pushToast],
  );

  const updateCategory = useCallback(
    (id: string, updates: Partial<Omit<Category, 'id' | 'createdAt'>>) => {
      const existing = chronoStorage.getCategories();
      const next = existing.map((item) => {
        if (item.id !== id) return item;
        return {
          ...item,
          ...updates,
          slug: updates.name ? slugify(updates.name) || item.slug : item.slug,
          updatedAt: new Date().toISOString(),
        };
      });
      chronoStorage.saveCategories(next);
      pushToast('Category updated');
    },
    [pushToast],
  );

  const deleteCategory = useCallback(
    (id: string) => {
      const existing = chronoStorage.getCategories();
      const target = existing.find((c) => c.id === id);
      chronoStorage.saveCategories(existing.filter((c) => c.id !== id));
      pushToast(target ? `Deleted category "${target.name}"` : 'Category deleted');
    },
    [pushToast],
  );

  // Coupons CRUD & Validation
  const createCoupon = useCallback(
    (input: Omit<Coupon, 'id' | 'usageCount' | 'createdAt' | 'updatedAt'>): Coupon => {
      const now = new Date().toISOString();
      const existing = chronoStorage.getCoupons();
      const coupon: Coupon = {
        ...input,
        code: input.code.trim().toUpperCase(),
        id: generateId('coup'),
        usageCount: 0,
        createdAt: now,
        updatedAt: now,
      };
      chronoStorage.saveCoupons([coupon, ...existing]);
      pushToast(`Created coupon ${coupon.code}`);
      return coupon;
    },
    [pushToast],
  );

  const updateCoupon = useCallback(
    (id: string, updates: Partial<Omit<Coupon, 'id' | 'createdAt'>>) => {
      const existing = chronoStorage.getCoupons();
      const next = existing.map((c) => {
        if (c.id !== id) return c;
        return {
          ...c,
          ...updates,
          code: updates.code ? updates.code.trim().toUpperCase() : c.code,
          updatedAt: new Date().toISOString(),
        };
      });
      chronoStorage.saveCoupons(next);
      pushToast('Coupon updated');
    },
    [pushToast],
  );

  const deleteCoupon = useCallback(
    (id: string) => {
      const existing = chronoStorage.getCoupons();
      chronoStorage.saveCoupons(existing.filter((c) => c.id !== id));
      pushToast('Coupon removed');
    },
    [pushToast],
  );

  const validateCoupon = useCallback(
    (code: string, subtotal: number) => {
      const normalized = code.trim().toUpperCase();
      if (!normalized) {
        return { valid: false, discountAmount: 0, error: 'Enter a coupon code.' };
      }
      const currentCoupons = chronoStorage.getCoupons();
      const match = currentCoupons.find((c) => c.code.toUpperCase() === normalized);
      if (!match) {
        return { valid: false, discountAmount: 0, error: 'Coupon code not found.' };
      }
      if (!match.enabled) {
        return { valid: false, discountAmount: 0, error: 'This coupon is currently disabled.' };
      }
      const today = new Date().toISOString().slice(0, 10);
      if (match.expiresAt && match.expiresAt < today) {
        return { valid: false, discountAmount: 0, error: 'This coupon has expired.' };
      }
      if (subtotal < match.minOrderAmount) {
        return {
          valid: false,
          discountAmount: 0,
          error: `Minimum order of ${chronoStorage.getSettings().currencySymbol}${match.minOrderAmount.toLocaleString()} required.`,
        };
      }
      const rawDiscount =
        match.discountType === 'percentage'
          ? Math.round((subtotal * match.discountValue) / 100)
          : match.discountValue;
      const discountAmount = Math.min(rawDiscount, subtotal);
      return { valid: true, coupon: match, discountAmount };
    },
    [],
  );

  // Cart actions
  const addToCart = useCallback(
    (productId: string, quantity = 1) => {
      const existingProducts = chronoStorage.getProducts();
      const prod = existingProducts.find((p) => p.id === productId);
      if (!prod) return;

      const currentCart = chronoStorage.getCart();
      const existingLine = currentCart.find((c) => c.productId === productId);
      const nextQty = (existingLine?.quantity ?? 0) + quantity;
      if (prod.stock > 0 && nextQty > prod.stock) {
        pushToast(`Only ${prod.stock} unit(s) available for ${prod.name}`, 'info');
        return;
      }
      const next = existingLine
        ? currentCart.map((c) => (c.productId === productId ? { ...c, quantity: nextQty } : c))
        : [...currentCart, { productId, quantity }];
      chronoStorage.saveCart(next);
      pushToast(`Added ${prod.name} to bag`);
    },
    [pushToast],
  );

  const updateCartQty = useCallback((productId: string, quantity: number) => {
    const currentCart = chronoStorage.getCart();
    if (quantity <= 0) {
      chronoStorage.saveCart(currentCart.filter((c) => c.productId !== productId));
      return;
    }
    const prod = chronoStorage.getProducts().find((p) => p.id === productId);
    const clamped = prod && prod.stock > 0 ? Math.min(quantity, prod.stock) : quantity;
    chronoStorage.saveCart(
      currentCart.map((c) => (c.productId === productId ? { ...c, quantity: clamped } : c)),
    );
  }, []);

  const removeFromCart = useCallback((productId: string) => {
    const currentCart = chronoStorage.getCart();
    chronoStorage.saveCart(currentCart.filter((c) => c.productId !== productId));
  }, []);

  const clearCart = useCallback(() => {
    chronoStorage.saveCart([]);
  }, []);

  // Place Order -> Save order & customer in LocalStorage before WhatsApp redirect
  const placeOrder = useCallback(
    ({ customer, couponCode }: { customer: OrderCustomerSnapshot; couponCode?: string | null }) => {
      const currentCart = chronoStorage.getCart();
      const currentProducts = chronoStorage.getProducts();
      const currentSettings = chronoStorage.getSettings();

      if (currentCart.length === 0) {
        return { order: null, error: 'Your shopping bag is empty.' };
      }

      const items = currentCart
        .map((line) => {
          const prod = currentProducts.find((p) => p.id === line.productId);
          if (!prod) return null;
          const unitPrice = getEffectivePrice(prod);
          return {
            productId: prod.id,
            productName: prod.name,
            sku: prod.sku,
            image: prod.images[0] ?? '',
            unitPrice,
            quantity: line.quantity,
            subtotal: unitPrice * line.quantity,
          };
        })
        .filter((x): x is NonNullable<typeof x> => x !== null);

      if (items.length === 0) {
        return { order: null, error: 'Selected items are no longer available.' };
      }

      const subtotal = items.reduce((sum, item) => sum + item.subtotal, 0);
      let discountAmount = 0;
      let appliedCouponCode: string | null = null;

      if (couponCode) {
        const check = validateCoupon(couponCode, subtotal);
        if (check.valid && check.coupon) {
          discountAmount = check.discountAmount;
          appliedCouponCode = check.coupon.code;
          const allCoupons = chronoStorage.getCoupons();
          chronoStorage.saveCoupons(
            allCoupons.map((c) =>
              c.id === check.coupon!.id
                ? { ...c, usageCount: c.usageCount + 1, updatedAt: new Date().toISOString() }
                : c,
            ),
          );
        }
      }

      const shippingFee =
        subtotal >= currentSettings.freeShippingThreshold ? 0 : currentSettings.shippingFee;
      const totalAmount = Math.max(0, subtotal - discountAmount + shippingFee);
      const now = new Date().toISOString();

      // Match or create customer record
      const existingCustomers = chronoStorage.getCustomers();
      const existingCust = existingCustomers.find(
        (c) =>
          c.email.toLowerCase() === customer.email.toLowerCase() ||
          c.phone.replace(/\D/g, '') === customer.phone.replace(/\D/g, ''),
      );

      let customerId: string;
      if (existingCust) {
        customerId = existingCust.id;
        chronoStorage.saveCustomers(
          existingCustomers.map((c) =>
            c.id === existingCust.id
              ? {
                  ...c,
                  name: customer.name,
                  phone: customer.phone,
                  address: customer.address,
                  city: customer.city,
                  updatedAt: now,
                }
              : c,
          ),
        );
      } else {
        const newCust: Customer = {
          id: generateId('cust'),
          name: customer.name,
          email: customer.email,
          phone: customer.phone,
          address: customer.address,
          city: customer.city,
          notes: customer.notes ?? '',
          createdAt: now,
          updatedAt: now,
        };
        customerId = newCust.id;
        chronoStorage.saveCustomers([newCust, ...existingCustomers]);
      }

      // Reduce product stock
      const updatedProducts = currentProducts.map((p) => {
        const ordered = items.find((i) => i.productId === p.id);
        if (!ordered) return p;
        return {
          ...p,
          stock: Math.max(0, p.stock - ordered.quantity),
          updatedAt: now,
        };
      });
      chronoStorage.saveProducts(updatedProducts);

      const existingOrders = chronoStorage.getOrders();
      const seq = 1001 + existingOrders.length;
      const order: Order = {
        id: generateId('ord'),
        orderNumber: `CL-${new Date().getFullYear()}-${seq}`,
        customerId,
        customer,
        items,
        subtotal,
        discountAmount,
        couponCode: appliedCouponCode,
        shippingFee,
        totalAmount,
        status: 'Pending',
        paymentStatus: 'Unpaid', // Never falsely mark WhatsApp orders as paid
        orderChannel: 'WhatsApp',
        createdAt: now,
        updatedAt: now,
      };

      chronoStorage.saveOrders([order, ...existingOrders]);
      chronoStorage.saveCart([]);
      pushToast(`Order ${order.orderNumber} saved`);
      return { order };
    },
    [pushToast, validateCoupon],
  );

  const updateOrderStatus = useCallback(
    (id: string, status: OrderStatus) => {
      const existing = chronoStorage.getOrders();
      chronoStorage.saveOrders(
        existing.map((o) =>
          o.id === id ? { ...o, status, updatedAt: new Date().toISOString() } : o,
        ),
      );
      pushToast(`Order status updated to ${status}`);
    },
    [pushToast],
  );

  const updateOrderPaymentStatus = useCallback(
    (id: string, paymentStatus: PaymentStatus) => {
      const existing = chronoStorage.getOrders();
      chronoStorage.saveOrders(
        existing.map((o) =>
          o.id === id ? { ...o, paymentStatus, updatedAt: new Date().toISOString() } : o,
        ),
      );
      pushToast(`Payment marked as ${paymentStatus}`);
    },
    [pushToast],
  );

  const deleteOrder = useCallback(
    (id: string) => {
      const existing = chronoStorage.getOrders();
      chronoStorage.saveOrders(existing.filter((o) => o.id !== id));
      pushToast('Order deleted');
    },
    [pushToast],
  );

  // Customers CRUD
  const createCustomer = useCallback(
    (input: Omit<Customer, 'id' | 'createdAt' | 'updatedAt'>): Customer => {
      const now = new Date().toISOString();
      const existing = chronoStorage.getCustomers();
      const cust: Customer = { ...input, id: generateId('cust'), createdAt: now, updatedAt: now };
      chronoStorage.saveCustomers([cust, ...existing]);
      pushToast(`Added customer ${cust.name}`);
      return cust;
    },
    [pushToast],
  );

  const updateCustomer = useCallback(
    (id: string, updates: Partial<Omit<Customer, 'id' | 'createdAt'>>) => {
      const existing = chronoStorage.getCustomers();
      chronoStorage.saveCustomers(
        existing.map((c) =>
          c.id === id ? { ...c, ...updates, updatedAt: new Date().toISOString() } : c,
        ),
      );
      pushToast('Customer updated');
    },
    [pushToast],
  );

  const deleteCustomer = useCallback(
    (id: string) => {
      const existing = chronoStorage.getCustomers();
      chronoStorage.saveCustomers(existing.filter((c) => c.id !== id));
      pushToast('Customer record deleted');
    },
    [pushToast],
  );

  // Homepage, Pages, Settings
  const updateHomepage = useCallback(
    (updates: Partial<HomepageConfig>) => {
      const current = chronoStorage.getHomepage();
      const next: HomepageConfig = {
        ...current,
        ...updates,
        updatedAt: new Date().toISOString(),
      };
      chronoStorage.saveHomepage(next);
      pushToast('Homepage updated live');
    },
    [pushToast],
  );

  const updatePages = useCallback(
    (updates: Partial<WebsitePagesConfig>) => {
      const current = chronoStorage.getPages();
      const next: WebsitePagesConfig = {
        ...current,
        ...updates,
        updatedAt: new Date().toISOString(),
      };
      chronoStorage.savePages(next);
      pushToast('Website page content saved');
    },
    [pushToast],
  );

  const updateSettings = useCallback(
    (updates: Partial<WebsiteSettings>) => {
      const current = chronoStorage.getSettings();
      const nextCurrency = updates.currency ?? current.currency;
      const next: WebsiteSettings = {
        ...current,
        ...updates,
        currency: nextCurrency,
        currencySymbol: updates.currencySymbol ?? CURRENCY_SYMBOLS[nextCurrency] ?? '$',
        updatedAt: new Date().toISOString(),
      };
      chronoStorage.saveSettings(next);
      pushToast('Website settings updated');
    },
    [pushToast],
  );

  const resetAllToDefaults = useCallback(() => {
    chronoStorage.resetToDefaults();
    pushToast('Catalog & site settings restored to defaults');
  }, [pushToast]);

  // Media Library (IndexedDB)
  const uploadMediaFile = useCallback(
    async (file: File, folder: MediaItem['folder'] = 'Products'): Promise<MediaItem> => {
      if (!file.type.startsWith('image/')) {
        throw new Error('Only image files are supported.');
      }
      if (file.size > 8 * 1024 * 1024) {
        throw new Error('Image must be smaller than 8 MB.');
      }
      const id = generateId('img');
      await saveImageBlob(id, file);
      const item: MediaItem = {
        id,
        name: file.name,
        mimeType: file.type,
        size: file.size,
        source: 'indexeddb',
        url: `idb://${id}`,
        folder,
        createdAt: new Date().toISOString(),
      };
      const existing = chronoStorage.getMediaMeta();
      chronoStorage.saveMediaMeta([item, ...existing]);
      pushToast(`Uploaded "${file.name}" to Media Library`);
      return item;
    },
    [pushToast],
  );

  const replaceMediaFile = useCallback(
    async (id: string, file: File): Promise<MediaItem> => {
      const existing = chronoStorage.getMediaMeta();
      const target = existing.find((m) => m.id === id);
      if (!target) throw new Error('Media item not found.');
      if (!file.type.startsWith('image/')) throw new Error('Only image files are supported.');

      const blobId = isIndexedDbRef(target.url) ? extractIndexedDbId(target.url) : id;
      await saveImageBlob(blobId, file);

      const updated: MediaItem = {
        ...target,
        name: file.name,
        mimeType: file.type,
        size: file.size,
        source: 'indexeddb',
        url: `idb://${blobId}`,
      };
      chronoStorage.saveMediaMeta(existing.map((m) => (m.id === id ? updated : m)));
      pushToast(`Replaced "${target.name}"`);
      return updated;
    },
    [pushToast],
  );

  const deleteMediaItem = useCallback(
    async (id: string) => {
      const existing = chronoStorage.getMediaMeta();
      const target = existing.find((m) => m.id === id);
      if (target && isIndexedDbRef(target.url)) {
        try {
          await deleteImageBlob(extractIndexedDbId(target.url));
        } catch (err) {
          console.warn('Could not delete IndexedDB blob:', err);
        }
      }
      chronoStorage.saveMediaMeta(existing.filter((m) => m.id !== id));
      pushToast('Image deleted from library');
    },
    [pushToast],
  );

  // Local-only demonstration authentication
  const setupInitialAdmin = useCallback(
    async ({ name, email, password }: { name: string; email: string; password: string }) => {
      const salt = generateSalt();
      const passwordHash = await hashPasswordLocal(password, salt);
      const now = new Date().toISOString();
      const profile: AdminProfile = {
        name: name.trim(),
        email: email.trim().toLowerCase(),
        role: 'Store Administrator',
        passwordSalt: salt,
        passwordHash,
        updatedAt: now,
      };
      chronoStorage.saveAdminProfile(profile);
      const session: AdminSession = {
        authenticated: true,
        email: profile.email,
        name: profile.name,
        role: profile.role,
        loggedInAt: now,
      };
      chronoStorage.saveAdminSession(session);
      pushToast('Local admin account configured');
    },
    [pushToast],
  );

  const loginAdmin = useCallback(
    async (email: string, password: string): Promise<{ ok: boolean; error?: string }> => {
      const profile = chronoStorage.getAdminProfile();
      if (!profile) {
        return {
          ok: false,
          error: 'No local admin account exists yet. Complete the initial setup below.',
        };
      }
      const normalizedEmail = email.trim().toLowerCase();
      if (profile.email.toLowerCase() !== normalizedEmail) {
        return { ok: false, error: 'Email or password does not match this browser record.' };
      }
      const candidateHash = await hashPasswordLocal(password, profile.passwordSalt);
      if (candidateHash !== profile.passwordHash) {
        return { ok: false, error: 'Email or password does not match this browser record.' };
      }
      const session: AdminSession = {
        authenticated: true,
        email: profile.email,
        name: profile.name,
        role: profile.role,
        loggedInAt: new Date().toISOString(),
      };
      chronoStorage.saveAdminSession(session);
      pushToast(`Welcome back, ${profile.name}`);
      return { ok: true };
    },
    [pushToast],
  );

  const logoutAdmin = useCallback(() => {
    chronoStorage.saveAdminSession(null);
    navigate('/admin/login');
    pushToast('Signed out of admin console', 'info');
  }, [navigate, pushToast]);

  const updateAdminProfile = useCallback(
    async ({
      name,
      email,
      currentPassword,
      newPassword,
    }: {
      name: string;
      email: string;
      currentPassword?: string;
      newPassword?: string;
    }): Promise<{ ok: boolean; error?: string }> => {
      const profile = chronoStorage.getAdminProfile();
      if (!profile) {
        return { ok: false, error: 'Admin profile not found.' };
      }

      let passwordSalt = profile.passwordSalt;
      let passwordHash = profile.passwordHash;

      if (newPassword && newPassword.length > 0) {
        if (!currentPassword) {
          return { ok: false, error: 'Enter your current password to set a new one.' };
        }
        const checkHash = await hashPasswordLocal(currentPassword, profile.passwordSalt);
        if (checkHash !== profile.passwordHash) {
          return { ok: false, error: 'Current password is incorrect.' };
        }
        passwordSalt = generateSalt();
        passwordHash = await hashPasswordLocal(newPassword, passwordSalt);
      }

      const updatedProfile: AdminProfile = {
        ...profile,
        name: name.trim(),
        email: email.trim().toLowerCase(),
        passwordSalt,
        passwordHash,
        updatedAt: new Date().toISOString(),
      };
      chronoStorage.saveAdminProfile(updatedProfile);
      chronoStorage.saveAdminSession({
        authenticated: true,
        email: updatedProfile.email,
        name: updatedProfile.name,
        role: updatedProfile.role,
        loggedInAt: chronoStorage.getAdminSession()?.loggedInAt ?? new Date().toISOString(),
      });
      pushToast('Admin profile updated');
      return { ok: true };
    },
    [pushToast],
  );

  const cartCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart],
  );

  const value = useMemo<ChronoContextValue>(
    () => ({
      products,
      categories,
      orders,
      customers,
      coupons,
      homepage,
      pages,
      settings,
      media,
      cart,
      cartCount,
      adminSession,
      hasAdminAccount: adminProfile !== null,
      adminProfileMeta: adminProfile
        ? {
            name: adminProfile.name,
            email: adminProfile.email,
            role: adminProfile.role,
            updatedAt: adminProfile.updatedAt,
          }
        : null,
      toasts,
      ready,
      currentPath,
      navigate,
      pushToast,
      dismissToast,
      createProduct,
      updateProduct,
      deleteProduct,
      createCategory,
      updateCategory,
      deleteCategory,
      placeOrder,
      updateOrderStatus,
      updateOrderPaymentStatus,
      deleteOrder,
      createCustomer,
      updateCustomer,
      deleteCustomer,
      createCoupon,
      updateCoupon,
      deleteCoupon,
      validateCoupon,
      updateHomepage,
      updatePages,
      updateSettings,
      resetAllToDefaults,
      uploadMediaFile,
      replaceMediaFile,
      deleteMediaItem,
      addToCart,
      updateCartQty,
      removeFromCart,
      clearCart,
      setupInitialAdmin,
      loginAdmin,
      logoutAdmin,
      updateAdminProfile,
    }),
    [
      products,
      categories,
      orders,
      customers,
      coupons,
      homepage,
      pages,
      settings,
      media,
      cart,
      cartCount,
      adminSession,
      adminProfile,
      toasts,
      ready,
      currentPath,
      navigate,
      pushToast,
      dismissToast,
      createProduct,
      updateProduct,
      deleteProduct,
      createCategory,
      updateCategory,
      deleteCategory,
      placeOrder,
      updateOrderStatus,
      updateOrderPaymentStatus,
      deleteOrder,
      createCustomer,
      updateCustomer,
      deleteCustomer,
      createCoupon,
      updateCoupon,
      deleteCoupon,
      validateCoupon,
      updateHomepage,
      updatePages,
      updateSettings,
      resetAllToDefaults,
      uploadMediaFile,
      replaceMediaFile,
      deleteMediaItem,
      addToCart,
      updateCartQty,
      removeFromCart,
      clearCart,
      setupInitialAdmin,
      loginAdmin,
      logoutAdmin,
      updateAdminProfile,
    ],
  );

  return <ChronoContext.Provider value={value}>{children}</ChronoContext.Provider>;
};

export function useChronoStore(): ChronoContextValue {
  const ctx = useContext(ChronoContext);
  if (!ctx) {
    throw new Error('useChronoStore must be used inside ChronoProvider');
  }
  return ctx;
}
