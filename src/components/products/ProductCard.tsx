import React from 'react';
import { Plus } from 'lucide-react';
import { useChronoStore } from '../../lib/hooks/useChronoStore.tsx';
import { formatPrice, getEffectivePrice } from '../../lib/utils/format.ts';
import type { Product } from '../../types/chrono.ts';
import { WatchImage } from '../ui/WatchImage.tsx';

interface ProductCardProps {
  product: Product;
  onSelect: (product: Product) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product, onSelect }) => {
  const { categories, settings, addToCart } = useChronoStore();
  const category = categories.find((c) => c.id === product.categoryId);
  const effectivePrice = getEffectivePrice(product);
  const hasDiscount =
    product.discountPrice !== null &&
    product.discountPrice > 0 &&
    product.discountPrice < product.price;

  return (
    <article className="group flex flex-col border border-[#1A1A1A]/10 bg-[#FAF9F6] transition-all duration-300 hover:-translate-y-0.5 hover:border-[#9A7B3E]/60 hover:shadow-[0_14px_34px_rgba(26,26,26,0.06)]">
      <button
        type="button"
        onClick={() => onSelect(product)}
        className="relative aspect-[4/3] w-full overflow-hidden bg-[#17171A] text-left focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#9A7B3E]"
      >
        <WatchImage
          src={product.images[0] ?? ''}
          alt={product.name}
          className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
          fallbackLabel={product.name}
        />
      </button>

      <div className="flex flex-1 flex-col p-6">
        <div className="flex items-center justify-between gap-2 text-[11px] tracking-[0.06em] text-[#6B665E]">
          <span className="truncate">
            {category?.name ?? 'Collection'}
            <span aria-hidden="true" className="mx-1.5">·</span>
            {product.sku}
          </span>
          {product.stock === 0 ? (
            <span className="shrink-0 font-medium text-red-700">Sold out</span>
          ) : hasDiscount ? (
            <span className="shrink-0 font-medium text-[#9A7B3E]">Privilege</span>
          ) : null}
        </div>

        <button
          type="button"
          onClick={() => onSelect(product)}
          className="mt-2.5 text-left"
        >
          <h3 className="font-display text-[26px] font-medium leading-[1.15] text-[#1A1A1A] transition-colors group-hover:text-[#9A7B3E]">
            {product.name}
          </h3>
        </button>

        <div className="mt-auto flex items-end justify-between gap-3 border-t border-[#1A1A1A]/8 pt-5">
          <div className="flex flex-col">
            <div className="flex items-baseline gap-2.5">
              <span className="font-mono text-sm font-medium tabular-nums text-[#1A1A1A]">
                {formatPrice(effectivePrice, settings)}
              </span>
              {hasDiscount && (
                <span className="font-mono text-xs tabular-nums text-[#8A847B] line-through">
                  {formatPrice(product.price, settings)}
                </span>
              )}
            </div>
            <span className="mt-0.5 text-[11px] text-[#6B665E]">
              {product.stock > 0 ? `${product.stock} available` : 'Available on request'}
            </span>
          </div>

          <button
            type="button"
            disabled={product.stock === 0}
            onClick={() => addToCart(product.id, 1)}
            className="inline-flex h-9 shrink-0 items-center gap-1.5 whitespace-nowrap border border-[#1A1A1A]/20 bg-transparent px-3.5 text-xs font-medium tracking-[0.04em] text-[#1A1A1A] transition-colors hover:border-[#1A1A1A] hover:bg-[#1A1A1A] hover:text-[#FAF9F6] disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Plus className="h-3.5 w-3.5" strokeWidth={1.7} />
            <span>Add</span>
          </button>
        </div>
      </div>
    </article>
  );
};
