import { STORAGE_KEYS, SYNC_EVENT_NAME } from './storageKeys.ts';
import { runStorageMigrations } from './storageVersion.ts';
import {
  SEED_CATEGORIES,
  SEED_COUPONS,
  SEED_CUSTOMERS,
  SEED_HOMEPAGE,
  SEED_MEDIA,
  SEED_ORDERS,
  SEED_PAGES,
  SEED_PRODUCTS,
  SEED_SETTINGS,
} from './seedData.ts';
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
  Product,
  WebsitePagesConfig,
  WebsiteSettings,
} from '../../types/chrono.ts';

function notifySync(key: string): void {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent(SYNC_EVENT_NAME, { detail: { key } }));
}

export function readStorage<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch (error) {
    console.warn(`Failed to parse LocalStorage key "${key}":`, error);
    return fallback;
  }
}

export function writeStorage<T>(key: string, value: T): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    notifySync(key);
  } catch (error) {
    console.error(`Failed to persist LocalStorage key "${key}":`, error);
    throw new Error('Browser storage quota reached or unavailable.');
  }
}

export function removeStorage(key: string): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(key);
    notifySync(key);
  } catch (error) {
    console.warn(`Failed to remove LocalStorage key "${key}":`, error);
  }
}

export function initializeLocalDatabase(): void {
  if (typeof window === 'undefined') return;
  runStorageMigrations();

  if (!window.localStorage.getItem(STORAGE_KEYS.CATEGORIES)) {
    writeStorage(STORAGE_KEYS.CATEGORIES, SEED_CATEGORIES);
  }
  if (!window.localStorage.getItem(STORAGE_KEYS.PRODUCTS)) {
    writeStorage(STORAGE_KEYS.PRODUCTS, SEED_PRODUCTS);
  }
  if (!window.localStorage.getItem(STORAGE_KEYS.CUSTOMERS)) {
    writeStorage(STORAGE_KEYS.CUSTOMERS, SEED_CUSTOMERS);
  }
  if (!window.localStorage.getItem(STORAGE_KEYS.ORDERS)) {
    writeStorage(STORAGE_KEYS.ORDERS, SEED_ORDERS);
  }
  if (!window.localStorage.getItem(STORAGE_KEYS.COUPONS)) {
    writeStorage(STORAGE_KEYS.COUPONS, SEED_COUPONS);
  }
  if (!window.localStorage.getItem(STORAGE_KEYS.HOMEPAGE)) {
    writeStorage(STORAGE_KEYS.HOMEPAGE, SEED_HOMEPAGE);
  }
  if (!window.localStorage.getItem(STORAGE_KEYS.WEBSITE_PAGES)) {
    writeStorage(STORAGE_KEYS.WEBSITE_PAGES, SEED_PAGES);
  }
  if (!window.localStorage.getItem(STORAGE_KEYS.SETTINGS)) {
    writeStorage(STORAGE_KEYS.SETTINGS, SEED_SETTINGS);
  }
  if (!window.localStorage.getItem(STORAGE_KEYS.MEDIA_META)) {
    writeStorage(STORAGE_KEYS.MEDIA_META, SEED_MEDIA);
  }
  if (!window.localStorage.getItem(STORAGE_KEYS.CART)) {
    writeStorage<CartItem[]>(STORAGE_KEYS.CART, []);
  }
}

export const chronoStorage = {
  getProducts: () => readStorage<Product[]>(STORAGE_KEYS.PRODUCTS, SEED_PRODUCTS),
  saveProducts: (data: Product[]) => writeStorage(STORAGE_KEYS.PRODUCTS, data),

  getCategories: () => readStorage<Category[]>(STORAGE_KEYS.CATEGORIES, SEED_CATEGORIES),
  saveCategories: (data: Category[]) => writeStorage(STORAGE_KEYS.CATEGORIES, data),

  getOrders: () => readStorage<Order[]>(STORAGE_KEYS.ORDERS, SEED_ORDERS),
  saveOrders: (data: Order[]) => writeStorage(STORAGE_KEYS.ORDERS, data),

  getCustomers: () => readStorage<Customer[]>(STORAGE_KEYS.CUSTOMERS, SEED_CUSTOMERS),
  saveCustomers: (data: Customer[]) => writeStorage(STORAGE_KEYS.CUSTOMERS, data),

  getCoupons: () => readStorage<Coupon[]>(STORAGE_KEYS.COUPONS, SEED_COUPONS),
  saveCoupons: (data: Coupon[]) => writeStorage(STORAGE_KEYS.COUPONS, data),

  getHomepage: () => readStorage<HomepageConfig>(STORAGE_KEYS.HOMEPAGE, SEED_HOMEPAGE),
  saveHomepage: (data: HomepageConfig) => writeStorage(STORAGE_KEYS.HOMEPAGE, data),

  getPages: () => readStorage<WebsitePagesConfig>(STORAGE_KEYS.WEBSITE_PAGES, SEED_PAGES),
  savePages: (data: WebsitePagesConfig) => writeStorage(STORAGE_KEYS.WEBSITE_PAGES, data),

  getSettings: () => readStorage<WebsiteSettings>(STORAGE_KEYS.SETTINGS, SEED_SETTINGS),
  saveSettings: (data: WebsiteSettings) => writeStorage(STORAGE_KEYS.SETTINGS, data),

  getMediaMeta: () => readStorage<MediaItem[]>(STORAGE_KEYS.MEDIA_META, SEED_MEDIA),
  saveMediaMeta: (data: MediaItem[]) => writeStorage(STORAGE_KEYS.MEDIA_META, data),

  getCart: () => readStorage<CartItem[]>(STORAGE_KEYS.CART, []),
  saveCart: (data: CartItem[]) => writeStorage(STORAGE_KEYS.CART, data),

  getAdminProfile: () => readStorage<AdminProfile | null>(STORAGE_KEYS.ADMIN_PROFILE, null),
  saveAdminProfile: (data: AdminProfile) => writeStorage(STORAGE_KEYS.ADMIN_PROFILE, data),

  getAdminSession: () => readStorage<AdminSession | null>(STORAGE_KEYS.ADMIN_SESSION, null),
  saveAdminSession: (data: AdminSession | null) => {
    if (data === null) {
      removeStorage(STORAGE_KEYS.ADMIN_SESSION);
    } else {
      writeStorage(STORAGE_KEYS.ADMIN_SESSION, data);
    }
  },

  resetToDefaults: () => {
    writeStorage(STORAGE_KEYS.CATEGORIES, SEED_CATEGORIES);
    writeStorage(STORAGE_KEYS.PRODUCTS, SEED_PRODUCTS);
    writeStorage(STORAGE_KEYS.CUSTOMERS, SEED_CUSTOMERS);
    writeStorage(STORAGE_KEYS.ORDERS, SEED_ORDERS);
    writeStorage(STORAGE_KEYS.COUPONS, SEED_COUPONS);
    writeStorage(STORAGE_KEYS.HOMEPAGE, SEED_HOMEPAGE);
    writeStorage(STORAGE_KEYS.WEBSITE_PAGES, SEED_PAGES);
    writeStorage(STORAGE_KEYS.SETTINGS, SEED_SETTINGS);
    writeStorage(STORAGE_KEYS.MEDIA_META, SEED_MEDIA);
  },

  exportBackupJson: () => {
    return JSON.stringify(
      {
        exportedAt: new Date().toISOString(),
        version: 1,
        products: chronoStorage.getProducts(),
        categories: chronoStorage.getCategories(),
        orders: chronoStorage.getOrders(),
        customers: chronoStorage.getCustomers(),
        coupons: chronoStorage.getCoupons(),
        homepage: chronoStorage.getHomepage(),
        pages: chronoStorage.getPages(),
        settings: chronoStorage.getSettings(),
        media: chronoStorage.getMediaMeta(),
      },
      null,
      2,
    );
  },

  getStorageUsageBytes: () => {
    if (typeof window === 'undefined') return 0;
    let total = 0;
    for (let i = 0; i < window.localStorage.length; i += 1) {
      const key = window.localStorage.key(i);
      if (key && key.startsWith('chrono_luxe_')) {
        const val = window.localStorage.getItem(key) ?? '';
        total += (key.length + val.length) * 2;
      }
    }
    return total;
  },
};
