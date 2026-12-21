import React, { useEffect, useState } from 'react';
import { Minus, Plus, ShoppingBag, X, MessageCircle } from 'lucide-react';
import { useChronoStore } from '../../lib/hooks/useChronoStore.tsx';
import {
  formatPrice,
  formatWhatsAppPhone,
  getEffectivePrice,
} from '../../lib/utils/format.ts';
import type { Product } from '../../types/chrono.ts';
import { WatchImage } from '../ui/WatchImage.tsx';

interface ProductDetailModalProps {
  product: Product | null;
  onClose: () => void;
  onOpenCart: () => void;
}

export const ProductDetailModal: React.FC<ProductDetailModalProps> = ({
  product,
  onClose,
  onOpenCart,
}) => {
  const { categories, settings, addToCart } = useChronoStore();
  const [activeImage, setActiveImage] = useState(0);
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    setActiveImage(0);
    setQuantity(1);
  }, [product?.id]);

  if (!product) return null;

  const category = categories.find((c) => c.id === product.categoryId);
  const effectivePrice = getEffectivePrice(product);
  const hasDiscount =
    product.discountPrice !== null &&
    product.discountPrice > 0 &&
    product.discountPrice < product.price;

  const images = product.images.length > 0 ? product.images : [''];
  const waInquiryUrl = `https://wa.me/${formatWhatsAppPhone(settings.whatsappNumber)}?text=${encodeURIComponent(
    `Hello ${settings.siteName}, I would like to inquire about the ${product.name} (${product.sku}) listed at ${formatPrice(effectivePrice, settings)}.`,
  )}`;

  const handleAdd = () => {
    addToCart(product.id, quantity);
    onClose();
    onOpenCart();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1A1A1A]/65 p-3 backdrop-blur-sm sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pdp-title"
    >
      <div className="relative max-h-[92vh] w-full max-w-5xl overflow-y-auto border border-[#1A1A1A]/15 bg-[#FAF9F6] text-[#1A1A1A] shadow-2xl">
        <button
          type="button"
          onClick={onClose}
          className="absolute right-4 top-4 z-10 flex h-9 w-9 items-center justify-center border border-[#1A1A1A]/15 bg-[#FAF9F6]/90 text-[#1A1A1A] transition-colors hover:border-[#1A1A1A] hover:bg-[#1A1A1A] hover:text-[#FAF9F6]"
          aria-label="Close product details"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-12">
          {/* Gallery */}
          <div className="bg-[#EDEAE2] p-6 sm:p-8 lg:col-span-7">
            <div className="aspect-[4/3] w-full overflow-hidden border border-[#1A1A1A]/10 bg-[#181715]">
              <WatchImage
                src={images[activeImage] ?? ''}
                alt={product.name}
                fallbackLabel={product.name}
              />
            </div>

            {images.length > 1 && (
              <div className="mt-4 flex gap-3 overflow-x-auto pb-1">
                {images.map((img, idx) => (
                  <button
                    key={`${product.id}-img-${idx}`}
                    type="button"
                    onClick={() => setActiveImage(idx)}
                    className={`h-16 w-20 shrink-0 overflow-hidden border transition-colors ${
                      idx === activeImage
                        ? 'border-[#9A7B3E] ring-1 ring-[#9A7B3E]'
                        : 'border-[#1A1A1A]/15 opacity-75 hover:opacity-100'
                    }`}
                  >
                    <WatchImage src={img} alt={`${product.name} view ${idx + 1}`} />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Contiguous Purchase Module */}
          <div className="flex flex-col border-t border-[#1A1A1A]/10 bg-[#FAF9F6] p-6 sm:p-9 lg:col-span-5 lg:border-l lg:border-t-0">
            <p className="text-[11px] font-medium tracking-[0.09em] text-[#6B665E]">
              {product.brand}
              <span aria-hidden="true" className="mx-2">·</span>
              {category?.name ?? 'Collection'}
              <span aria-hidden="true" className="mx-2">·</span>
              {product.sku}
            </p>

            <h2
              id="pdp-title"
              className="mt-3 font-display text-3xl font-medium leading-tight text-[#1A1A1A] sm:text-4xl"
            >
              {product.name}
            </h2>

            <div className="mt-4 flex items-baseline gap-3">
              <span className="font-mono text-2xl font-medium tabular-nums text-[#1A1A1A]">
                {formatPrice(effectivePrice, settings)}
              </span>
              {hasDiscount && (
                <span className="font-mono text-sm tabular-nums text-[#8A847B] line-through">
                  {formatPrice(product.price, settings)}
                </span>
              )}
            </div>

            <p className="mt-1 text-xs text-[#6B665E]">
              {product.stock > 0
                ? `In stock — ${product.stock} piece${product.stock === 1 ? '' : 's'} ready for dispatch`
                : 'Currently out of stock'}
            </p>

            <p className="mt-6 text-sm leading-[1.75] text-[#4E4A43]">
              {product.description}
            </p>

            {/* Quantity & CTA */}
            <div className="mt-7 flex flex-col gap-3">
              <div className="flex items-center gap-3">
                <div className="inline-flex items-center border border-[#1A1A1A]/20 bg-[#F6F4EF]">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="flex h-11 w-10 items-center justify-center text-[#6B665E] hover:text-[#1A1A1A]"
                    aria-label="Decrease quantity"
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <span className="w-10 text-center font-mono text-sm tabular-nums text-[#1A1A1A]">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setQuantity((q) =>
                        product.stock > 0 ? Math.min(product.stock, q + 1) : q + 1,
                      )
                    }
                    className="flex h-11 w-10 items-center justify-center text-[#6B665E] hover:text-[#1A1A1A]"
                    aria-label="Increase quantity"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>

                <button
                  type="button"
                  disabled={product.stock === 0}
                  onClick={handleAdd}
                  className="inline-flex h-11 flex-1 items-center justify-center gap-2 whitespace-nowrap bg-[#1A1A1A] px-5 text-xs font-semibold tracking-[0.08em] text-[#FAF9F6] transition-colors hover:bg-[#9A7B3E] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ShoppingBag className="h-3.5 w-3.5" />
                  Add to Bag
                </button>
              </div>

              <a
                href={waInquiryUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-11 items-center justify-center gap-2 border border-[#1A1A1A]/20 text-xs font-medium text-[#1A1A1A] transition-colors hover:border-[#9A7B3E] hover:text-[#7E632E]"
              >
                <MessageCircle className="h-3.5 w-3.5" />
                Inquire via WhatsApp ({settings.whatsappNumber})
              </a>
            </div>

            {/* Specifications */}
            {product.specifications.length > 0 && (
              <div className="mt-8 border-t border-[#1A1A1A]/10 pt-6">
                <h3 className="text-xs font-semibold tracking-[0.1em] text-[#1A1A1A]">
                  Specifications
                </h3>
                <dl className="mt-3 divide-y divide-[#1A1A1A]/8">
                  {product.specifications.map((spec, idx) => (
                    <div
                      key={`${spec.label}-${idx}`}
                      className="flex items-center justify-between gap-4 py-2.5 text-xs"
                    >
                      <dt className="text-[#6B665E]">{spec.label}</dt>
                      <dd className="text-right font-medium text-[#1A1A1A]">{spec.value}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
