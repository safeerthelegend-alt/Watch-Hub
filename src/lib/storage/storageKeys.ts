export const STORAGE_KEYS = {
  PRODUCTS: 'chrono_luxe_products',
  CATEGORIES: 'chrono_luxe_categories',
  ORDERS: 'chrono_luxe_orders',
  CUSTOMERS: 'chrono_luxe_customers',
  COUPONS: 'chrono_luxe_coupons',
  HOMEPAGE: 'chrono_luxe_homepage',
  WEBSITE_PAGES: 'chrono_luxe_website_pages',
  SETTINGS: 'chrono_luxe_settings',
  ADMIN_SESSION: 'chrono_luxe_admin_session',
  ADMIN_PROFILE: 'chrono_luxe_admin_profile',
  MEDIA_META: 'chrono_luxe_media_meta',
  CART: 'chrono_luxe_cart',
  STORAGE_VERSION: 'chrono_luxe_storage_version',
} as const;

export const INDEXED_DB_CONFIG = {
  DB_NAME: 'chrono_luxe_media_db',
  DB_VERSION: 1,
  STORE_NAME: 'images',
} as const;

export const SYNC_EVENT_NAME = 'chrono-luxe-storage-sync';
