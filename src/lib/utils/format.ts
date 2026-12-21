import type { Order, WebsiteSettings } from '../../types/chrono.ts';

export const CURRENCY_SYMBOLS: Record<WebsiteSettings['currency'], string> = {
  USD: '$',
  PKR: 'Rs ',
  EUR: '€',
  GBP: '£',
};

export function formatPrice(amount: number, settings?: Pick<WebsiteSettings, 'currency' | 'currencySymbol'>): string {
  const symbol = settings?.currencySymbol ?? '$';
  const safe = Number.isFinite(amount) ? amount : 0;
  return `${symbol}${safe.toLocaleString('en-US', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  })}`;
}

export function formatDate(iso: string): string {
  try {
    return new Intl.DateTimeFormat('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

export function generateId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 7);
  return `${prefix}-${Date.now().toString(36)}-${rand}`;
}

export function sanitizeExternalUrl(url: string): string {
  const trimmed = url.trim();
  if (!trimmed) return '#';
  if (trimmed.startsWith('/')) return trimmed;
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return '#';
}

export function formatWhatsAppPhone(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  // Convert Pakistani local 03xx format (like 03032218882) to 923xx for wa.me
  if (digits.length === 11 && digits.startsWith('0')) {
    return `92${digits.slice(1)}`;
  }
  return digits;
}

export function buildWhatsAppOrderUrl(
  order: Order,
  settings: Pick<WebsiteSettings, 'siteName' | 'whatsappNumber' | 'currency' | 'currencySymbol'>,
): string {
  const waPhone = formatWhatsAppPhone(settings.whatsappNumber || '03032218882');
  const lines: string[] = [
    `*${settings.siteName} — New Order*`,
    `Order ID: ${order.orderNumber}`,
    `Date: ${formatDate(order.createdAt)}`,
    '',
    '*Items:*',
    ...order.items.map(
      (item, idx) =>
        `${idx + 1}. ${item.productName} (${item.sku}) x${item.quantity} — ${formatPrice(item.subtotal, settings)}`,
    ),
    '',
    `Subtotal: ${formatPrice(order.subtotal, settings)}`,
  ];

  if (order.discountAmount > 0 && order.couponCode) {
    lines.push(`Coupon (${order.couponCode}): -${formatPrice(order.discountAmount, settings)}`);
  }

  lines.push(
    `Shipping: ${order.shippingFee === 0 ? 'Complimentary' : formatPrice(order.shippingFee, settings)}`,
    `*Total: ${formatPrice(order.totalAmount, settings)}*`,
    `Payment Status: ${order.paymentStatus}`,
    '',
    '*Customer Details:*',
    `Name: ${order.customer.name}`,
    `Phone: ${order.customer.phone}`,
    `Email: ${order.customer.email}`,
    `Address: ${order.customer.address}, ${order.customer.city}`,
  );

  if (order.customer.notes) {
    lines.push(`Notes: ${order.customer.notes}`);
  }

  const encoded = encodeURIComponent(lines.join('\n'));
  return `https://wa.me/${waPhone}?text=${encoded}`;
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function getEffectivePrice(product: { price: number; discountPrice: number | null }): number {
  if (product.discountPrice !== null && product.discountPrice > 0 && product.discountPrice < product.price) {
    return product.discountPrice;
  }
  return product.price;
}
