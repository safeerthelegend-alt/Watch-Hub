import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  MessageCircle,
  Minus,
  Plus,
  ShoppingBag,
  Tag,
  Trash2,
  X,
} from 'lucide-react';
import { useChronoStore } from '../../lib/hooks/useChronoStore.tsx';
import {
  buildWhatsAppOrderUrl,
  formatPrice,
  getEffectivePrice,
} from '../../lib/utils/format.ts';
import { checkoutCustomerSchema } from '../../lib/utils/validation.ts';
import type { Order } from '../../types/chrono.ts';
import { WatchImage } from '../ui/WatchImage.tsx';

interface CartDrawerProps {
  open: boolean;
  onClose: () => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({ open, onClose }) => {
  const {
    cart,
    products,
    settings,
    updateCartQty,
    removeFromCart,
    validateCoupon,
    placeOrder,
    pushToast,
  } = useChronoStore();

  const [step, setStep] = useState<'bag' | 'checkout' | 'confirmed'>('bag');
  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<string | null>(null);
  const [couponError, setCouponError] = useState<string | null>(null);
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);

  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    notes: '',
  });
  const [formError, setFormError] = useState<string | null>(null);

  const lines = useMemo(
    () =>
      cart
        .map((c) => {
          const product = products.find((p) => p.id === c.productId);
          if (!product) return null;
          const unitPrice = getEffectivePrice(product);
          return { ...c, product, unitPrice, lineTotal: unitPrice * c.quantity };
        })
        .filter((x): x is NonNullable<typeof x> => x !== null),
    [cart, products],
  );

  const subtotal = lines.reduce((sum, l) => sum + l.lineTotal, 0);
  const couponCheck = appliedCoupon ? validateCoupon(appliedCoupon, subtotal) : null;
  const discountAmount = couponCheck?.valid ? couponCheck.discountAmount : 0;
  const shippingFee =
    subtotal === 0 || subtotal >= settings.freeShippingThreshold ? 0 : settings.shippingFee;
  const total = Math.max(0, subtotal - discountAmount + shippingFee);

  if (!open) return null;

  const handleClose = () => {
    setStep('bag');
    setFormError(null);
    onClose();
  };

  const handleApplyCoupon = () => {
    const check = validateCoupon(couponInput, subtotal);
    if (!check.valid) {
      setCouponError(check.error ?? 'Invalid coupon');
      setAppliedCoupon(null);
      return;
    }
    setCouponError(null);
    setAppliedCoupon(check.coupon!.code);
    pushToast(`Coupon ${check.coupon!.code} applied`);
  };

  const handlePlaceOrder = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = checkoutCustomerSchema.safeParse(form);
    if (!parsed.success) {
      setFormError(parsed.error.issues[0]?.message ?? 'Please check your delivery details.');
      return;
    }
    setFormError(null);
    const result = placeOrder({
      customer: {
        name: parsed.data.name,
        email: parsed.data.email,
        phone: parsed.data.phone,
        address: parsed.data.address,
        city: parsed.data.city,
        notes: parsed.data.notes || undefined,
      },
      couponCode: appliedCoupon,
    });
    if (!result.order) {
      setFormError(result.error ?? 'Unable to place order.');
      return;
    }
    const whatsappUrl = buildWhatsAppOrderUrl(result.order, settings);
    setConfirmedOrder(result.order);
    setAppliedCoupon(null);
    setCouponInput('');
    setStep('confirmed');

    // Open WhatsApp immediately from the user's submit gesture
    const link = document.createElement('a');
    link.href = whatsappUrl;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  const waUrl = confirmedOrder ? buildWhatsAppOrderUrl(confirmedOrder, settings) : '#';

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#1A1A1A]/55 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping bag"
    >
      <div className="flex h-full w-full max-w-md flex-col border-l border-[#1A1A1A]/15 bg-[#FAF9F6] text-[#1A1A1A] shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#1A1A1A]/10 px-6 py-4">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="h-4 w-4 text-[#9A7B3E]" strokeWidth={1.6} />
            <h2 className="font-display text-2xl font-medium text-[#1A1A1A]">
              {step === 'bag'
                ? 'Your Bag'
                : step === 'checkout'
                  ? 'Concierge Checkout'
                  : 'Order Recorded'}
            </h2>
          </div>
          <button
            type="button"
            onClick={handleClose}
            className="p-1.5 text-[#6B665E] transition-colors hover:text-[#1A1A1A]"
            aria-label="Close shopping bag"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6 py-5">
          {step === 'confirmed' && confirmedOrder ? (
            <div className="space-y-6 py-4">
              <div className="flex flex-col items-center text-center">
                <CheckCircle2 className="h-12 w-12 text-[#9A7B3E]" strokeWidth={1.4} />
                <h3 className="mt-4 font-display text-3xl text-[#1A1A1A]">
                  Order {confirmedOrder.orderNumber}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#6B665E]">
                  We have opened WhatsApp with your prefilled order summary. Please tap{' '}
                  <span className="font-medium text-[#1A1A1A]">Send</span> in WhatsApp to confirm
                  your order with our concierge. Your reference is saved as{' '}
                  <span className="font-medium text-[#1A1A1A]">Pending</span> (payment status:{' '}
                  <span className="font-medium text-[#1A1A1A]">Unpaid</span>).
                </p>
              </div>

              <div className="space-y-2 border-y border-[#1A1A1A]/10 py-4 text-xs">
                {confirmedOrder.items.map((item) => (
                  <div key={item.productId} className="flex justify-between gap-3">
                    <span className="text-[#4E4A43]">
                      {item.productName} × {item.quantity}
                    </span>
                    <span className="font-mono tabular-nums text-[#1A1A1A]">
                      {formatPrice(item.subtotal, settings)}
                    </span>
                  </div>
                ))}
                {confirmedOrder.discountAmount > 0 && (
                  <div className="flex justify-between text-[#7E632E]">
                    <span>Coupon ({confirmedOrder.couponCode})</span>
                    <span className="font-mono tabular-nums">
                      -{formatPrice(confirmedOrder.discountAmount, settings)}
                    </span>
                  </div>
                )}
                <div className="flex justify-between border-t border-[#1A1A1A]/10 pt-2 text-sm font-semibold text-[#1A1A1A]">
                  <span>Total</span>
                  <span className="font-mono tabular-nums">
                    {formatPrice(confirmedOrder.totalAmount, settings)}
                  </span>
                </div>
              </div>

              <a
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex h-12 w-full items-center justify-center gap-2 bg-[#1A1A1A] text-xs font-semibold tracking-[0.06em] text-[#FAF9F6] transition-colors hover:bg-[#9A7B3E]"
              >
                <MessageCircle className="h-4 w-4" />
                Open WhatsApp Again ({settings.whatsappNumber})
              </a>

              <button
                type="button"
                onClick={handleClose}
                className="w-full border border-[#1A1A1A]/20 py-2.5 text-xs font-medium text-[#1A1A1A] transition-colors hover:bg-[#EDEAE2]"
              >
                Continue Browsing
              </button>
            </div>
          ) : lines.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center py-16 text-center">
              <ShoppingBag className="h-10 w-10 text-[#6B665E]/40" strokeWidth={1.2} />
              <p className="mt-4 font-display text-2xl text-[#1A1A1A]">Your bag is empty</p>
              <p className="mt-1 max-w-xs text-xs text-[#6B665E]">
                Explore our mechanical chronographs, tourbillons, and dress timepieces.
              </p>
              <button
                type="button"
                onClick={handleClose}
                className="mt-6 border border-[#1A1A1A] px-5 py-2 text-xs font-medium text-[#1A1A1A] transition-colors hover:bg-[#1A1A1A] hover:text-[#FAF9F6]"
              >
                Explore Collection
              </button>
            </div>
          ) : step === 'bag' ? (
            <div className="space-y-5">
              {lines.map(({ product, quantity, unitPrice, lineTotal }) => (
                <div
                  key={product.id}
                  className="flex gap-4 border-b border-[#1A1A1A]/10 pb-5"
                >
                  <div className="h-20 w-24 shrink-0 overflow-hidden border border-[#1A1A1A]/10 bg-[#181715]">
                    <WatchImage src={product.images[0] ?? ''} alt={product.name} />
                  </div>
                  <div className="flex flex-1 flex-col">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-sm font-medium text-[#1A1A1A]">{product.name}</p>
                        <p className="mt-0.5 font-mono text-xs tabular-nums text-[#6B665E]">
                          {formatPrice(unitPrice, settings)} each
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeFromCart(product.id)}
                        className="text-[#8A847B] transition-colors hover:text-red-700"
                        aria-label={`Remove ${product.name}`}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <div className="mt-3 flex items-center justify-between">
                      <div className="inline-flex items-center border border-[#1A1A1A]/15 bg-[#F6F4EF]">
                        <button
                          type="button"
                          onClick={() => updateCartQty(product.id, quantity - 1)}
                          className="flex h-7 w-7 items-center justify-center text-[#6B665E] hover:text-[#1A1A1A]"
                          aria-label="Decrease quantity"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="w-7 text-center font-mono text-xs tabular-nums text-[#1A1A1A]">
                          {quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateCartQty(product.id, quantity + 1)}
                          className="flex h-7 w-7 items-center justify-center text-[#6B665E] hover:text-[#1A1A1A]"
                          aria-label="Increase quantity"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>
                      <span className="font-mono text-sm tabular-nums text-[#1A1A1A]">
                        {formatPrice(lineTotal, settings)}
                      </span>
                    </div>
                  </div>
                </div>
              ))}

              {/* Coupon box */}
              <div className="space-y-2 pt-1">
                <label className="flex items-center gap-1.5 text-xs text-[#6B665E]">
                  <Tag className="h-3 w-3" />
                  Privilege Code
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value)}
                    placeholder="e.g. WELCOME500"
                    className="h-9 flex-1 border border-[#1A1A1A]/20 bg-[#F6F4EF] px-3 font-mono text-xs uppercase text-[#1A1A1A] placeholder:text-[#8A847B] focus:border-[#9A7B3E] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={handleApplyCoupon}
                    className="h-9 whitespace-nowrap border border-[#1A1A1A]/20 px-4 text-xs font-medium text-[#1A1A1A] transition-colors hover:border-[#1A1A1A] hover:bg-[#1A1A1A] hover:text-[#FAF9F6]"
                  >
                    Apply
                  </button>
                </div>
                {couponError && <p className="text-xs text-red-700">{couponError}</p>}
                {appliedCoupon && couponCheck?.valid && (
                  <p className="text-xs font-medium text-[#7E632E]">
                    Applied {appliedCoupon} (-{formatPrice(discountAmount, settings)})
                  </p>
                )}
              </div>
            </div>
          ) : (
            <form id="checkout-form" onSubmit={handlePlaceOrder} className="space-y-4">
              {formError && (
                <div className="border border-red-700/30 bg-red-50 px-3 py-2 text-xs text-red-800">
                  {formError}
                </div>
              )}
              <div>
                <label className="mb-1 block text-xs text-[#6B665E]">Full Name</label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="h-10 w-full border border-[#1A1A1A]/20 bg-[#F6F4EF] px-3 text-sm text-[#1A1A1A] focus:border-[#9A7B3E] focus:outline-none"
                />
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs text-[#6B665E]">Phone / WhatsApp</label>
                  <input
                    type="tel"
                    required
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    className="h-10 w-full border border-[#1A1A1A]/20 bg-[#F6F4EF] px-3 text-sm text-[#1A1A1A] focus:border-[#9A7B3E] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs text-[#6B665E]">City</label>
                  <input
                    type="text"
                    required
                    value={form.city}
                    onChange={(e) => setForm({ ...form, city: e.target.value })}
                    className="h-10 w-full border border-[#1A1A1A]/20 bg-[#F6F4EF] px-3 text-sm text-[#1A1A1A] focus:border-[#9A7B3E] focus:outline-none"
                  />
                </div>
              </div>
              <div>
                <label className="mb-1 block text-xs text-[#6B665E]">Email Address</label>
                <input
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="h-10 w-full border border-[#1A1A1A]/20 bg-[#F6F4EF] px-3 text-sm text-[#1A1A1A] focus:border-[#9A7B3E] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs text-[#6B665E]">Delivery Address</label>
                <textarea
                  required
                  rows={2}
                  value={form.address}
                  onChange={(e) => setForm({ ...form, address: e.target.value })}
                  className="w-full border border-[#1A1A1A]/20 bg-[#F6F4EF] px-3 py-2 text-sm text-[#1A1A1A] focus:border-[#9A7B3E] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs text-[#6B665E]">Order Notes (optional)</label>
                <textarea
                  rows={2}
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                  placeholder="Gift wrap, preferred delivery window, sizing note..."
                  className="w-full border border-[#1A1A1A]/20 bg-[#F6F4EF] px-3 py-2 text-sm text-[#1A1A1A] placeholder:text-[#8A847B] focus:border-[#9A7B3E] focus:outline-none"
                />
              </div>
              <p className="text-xs leading-relaxed text-[#6B665E]">
                Submitting this form immediately opens WhatsApp ({settings.whatsappNumber}) with
                your order details so you can confirm directly. Your order is saved as{' '}
                <span className="font-medium text-[#1A1A1A]">Pending / Unpaid</span> until
                confirmed.
              </p>
            </form>
          )}
        </div>

        {/* Footer totals */}
        {step !== 'confirmed' && lines.length > 0 && (
          <div className="space-y-3 border-t border-[#1A1A1A]/10 bg-[#EDEAE2] px-6 py-5">
            <div className="space-y-1.5 text-xs">
              <div className="flex justify-between text-[#6B665E]">
                <span>Subtotal</span>
                <span className="font-mono tabular-nums text-[#1A1A1A]">
                  {formatPrice(subtotal, settings)}
                </span>
              </div>
              {discountAmount > 0 && (
                <div className="flex justify-between text-[#7E632E]">
                  <span>Discount ({appliedCoupon})</span>
                  <span className="font-mono tabular-nums">
                    -{formatPrice(discountAmount, settings)}
                  </span>
                </div>
              )}
              <div className="flex justify-between text-[#6B665E]">
                <span>Shipping</span>
                <span className="font-mono tabular-nums text-[#1A1A1A]">
                  {shippingFee === 0 ? 'Complimentary' : formatPrice(shippingFee, settings)}
                </span>
              </div>
              <div className="flex justify-between border-t border-[#1A1A1A]/10 pt-2 text-sm font-semibold text-[#1A1A1A]">
                <span>Total</span>
                <span className="font-mono tabular-nums">
                  {formatPrice(total, settings)}
                </span>
              </div>
            </div>

            {step === 'bag' ? (
              <button
                type="button"
                onClick={() => setStep('checkout')}
                className="flex h-11 w-full items-center justify-center bg-[#1A1A1A] text-xs font-semibold tracking-[0.08em] text-[#FAF9F6] transition-colors hover:bg-[#9A7B3E]"
              >
                Proceed to WhatsApp Checkout
              </button>
            ) : (
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setStep('bag')}
                  className="h-11 border border-[#1A1A1A]/20 px-4 text-xs font-medium text-[#1A1A1A] transition-colors hover:bg-[#FAF9F6]"
                >
                  Back
                </button>
                <button
                  type="submit"
                  form="checkout-form"
                  className="flex h-11 flex-1 items-center justify-center gap-2 bg-[#1A1A1A] text-xs font-semibold tracking-[0.08em] text-[#FAF9F6] transition-colors hover:bg-[#9A7B3E]"
                >
                  <MessageCircle className="h-4 w-4" />
                  Confirm on WhatsApp
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
