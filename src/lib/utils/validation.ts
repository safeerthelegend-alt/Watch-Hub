import { z } from 'zod';

export const productSchema = z.object({
  name: z.string().trim().min(2, 'Product name is required').max(120),
  brand: z.string().trim().min(1, 'Brand is required').max(80),
  categoryId: z.string().min(1, 'Category is required'),
  price: z.number().positive('Price must be greater than 0'),
  discountPrice: z.number().positive().nullable(),
  description: z.string().trim().min(10, 'Please enter a short description').max(2000),
  stock: z.number().int().min(0, 'Stock cannot be negative'),
  sku: z.string().trim().min(2, 'SKU is required').max(40),
});

export const categorySchema = z.object({
  name: z.string().trim().min(2, 'Category name is required').max(80),
  description: z.string().trim().min(4, 'Description is required').max(500),
});

export const checkoutCustomerSchema = z.object({
  name: z.string().trim().min(2, 'Full name is required').max(100),
  email: z.string().trim().email('Valid email is required'),
  phone: z.string().trim().min(7, 'Phone / WhatsApp number is required').max(24),
  address: z.string().trim().min(5, 'Delivery address is required').max(250),
  city: z.string().trim().min(2, 'City is required').max(80),
  notes: z.string().trim().max(400).optional(),
});

export const couponSchema = z.object({
  code: z
    .string()
    .trim()
    .min(3, 'Code must be at least 3 characters')
    .max(24)
    .regex(/^[A-Za-z0-9_-]+$/, 'Only letters, numbers, dashes, and underscores'),
  description: z.string().trim().min(3, 'Description is required').max(240),
  discountType: z.enum(['percentage', 'fixed']),
  discountValue: z.number().positive('Discount value must be greater than 0'),
  minOrderAmount: z.number().min(0, 'Minimum order cannot be negative'),
  expiresAt: z.string().min(8, 'Expiration date is required'),
});

// Local-only demonstration credential hashing via Web Crypto API.
// Note: Frontend LocalStorage authentication is strictly for local demo use.
export function generateSalt(): string {
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

export async function hashPasswordLocal(password: string, salt: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(`${salt}:${password}`);
  const digest = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join('');
}
