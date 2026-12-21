import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  ChevronDown,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Search,
} from 'lucide-react';
import { useChronoStore } from '../../lib/hooks/useChronoStore.tsx';
import { formatWhatsAppPhone, getEffectivePrice } from '../../lib/utils/format.ts';
import type { Product } from '../../types/chrono.ts';
import { StoreFooter } from '../layout/StoreFooter.tsx';
import { StoreHeader } from '../layout/StoreHeader.tsx';
import { ProductCard } from '../products/ProductCard.tsx';
import { WatchImage } from '../ui/WatchImage.tsx';
import { CartDrawer } from './CartDrawer.tsx';
import { ProductDetailModal } from './ProductDetailModal.tsx';

export const StorefrontView: React.FC = () => {
  const {
    products,
    categories,
    homepage,
    pages,
    settings,
    currentPath,
    navigate,
  } = useChronoStore();

  const [cartOpen, setCartOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  // Shop filters
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [priceRange, setPriceRange] = useState<'all' | 'under-12k' | '12k-25k' | 'over-25k'>('all');
  const [sortBy, setSortBy] = useState<'newest' | 'price-asc' | 'price-desc' | 'name'>('newest');
  const [openFaq, setOpenFaq] = useState<string | null>(pages.faqItems[0]?.id ?? null);

  const publishedProducts = useMemo(
    () => products.filter((p) => p.published),
    [products],
  );
  const visibleCategories = useMemo(
    () =>
      categories
        .filter((c) => c.visible)
        .sort((a, b) => a.sortOrder - b.sortOrder),
    [categories],
  );

  const activeCategorySlug = useMemo(() => {
    if (selectedCategory !== 'all') return selectedCategory;
    if (typeof window === 'undefined') return 'all';
    const params = new URLSearchParams(window.location.search);
    return params.get('category') || 'all';
  }, [selectedCategory, currentPath]);

  const filteredShopProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = publishedProducts.filter((p) => {
      if (q) {
        const matches =
          p.name.toLowerCase().includes(q) ||
          p.brand.toLowerCase().includes(q) ||
          p.sku.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q);
        if (!matches) return false;
      }
      if (activeCategorySlug !== 'all') {
        const cat = categories.find(
          (c) => c.slug === activeCategorySlug || c.id === activeCategorySlug,
        );
        if (!cat || p.categoryId !== cat.id) return false;
      }
      const eff = getEffectivePrice(p);
      if (priceRange === 'under-12k' && eff >= 12000) return false;
      if (priceRange === '12k-25k' && (eff < 12000 || eff > 25000)) return false;
      if (priceRange === 'over-25k' && eff <= 25000) return false;
      return true;
    });

    const sorted = [...list];
    if (sortBy === 'price-asc') sorted.sort((a, b) => getEffectivePrice(a) - getEffectivePrice(b));
    if (sortBy === 'price-desc') sorted.sort((a, b) => getEffectivePrice(b) - getEffectivePrice(a));
    if (sortBy === 'name') sorted.sort((a, b) => a.name.localeCompare(b.name));
    if (sortBy === 'newest') sorted.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    return sorted;
  }, [publishedProducts, categories, searchQuery, activeCategorySlug, priceRange, sortBy]);

  const featuredProducts = useMemo(
    () => publishedProducts.filter((p) => p.featured).slice(0, 6),
    [publishedProducts],
  );
  const newArrivals = useMemo(
    () => publishedProducts.filter((p) => p.isNewArrival).slice(0, 3),
    [publishedProducts],
  );
  const bestSellers = useMemo(
    () => publishedProducts.filter((p) => p.isBestSeller).slice(0, 3),
    [publishedProducts],
  );

  const normalizedPath = currentPath.split('?')[0];
  const waHref = `https://wa.me/${formatWhatsAppPhone(settings.whatsappNumber)}`;

  const renderHome = () => (
    <>
      {/* Split European Editorial Hero */}
      <section className="border-b border-[#1A1A1A]/10 bg-[#FAF9F6]">
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-stretch lg:grid-cols-12">
          <div className="flex flex-col justify-center px-4 py-16 sm:px-8 lg:col-span-5 lg:py-24 lg:pr-12">
            <p className="text-[11px] font-medium tracking-[0.16em] text-[#9A7B3E]">
              {homepage.heroKicker}
            </p>
            <h1
              className="mt-5 font-display font-medium leading-[1.06] text-[#1A1A1A]"
              style={{
                fontSize: 'clamp(2.65rem, 4.4vw, 4.25rem)',
                textWrap: 'balance',
              }}
            >
              {homepage.heroTitle}
            </h1>
            <div className="my-7 h-px w-14 bg-[#9A7B3E]" aria-hidden="true" />
            <p className="max-w-md text-[15px] leading-[1.75] text-[#57534C]">
              {homepage.heroSubtitle}
            </p>
            <div className="mt-9 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => navigate(homepage.heroPrimaryCtaLink || '/shop')}
                className="inline-flex h-12 items-center gap-2 whitespace-nowrap bg-[#1A1A1A] px-7 text-xs font-semibold tracking-[0.1em] text-[#FAF9F6] transition-colors hover:bg-[#9A7B3E]"
              >
                {homepage.heroPrimaryCtaLabel}
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
              {homepage.heroSecondaryCtaLabel && (
                <button
                  type="button"
                  onClick={() => navigate(homepage.heroSecondaryCtaLink || '/pages/about')}
                  className="inline-flex h-12 items-center whitespace-nowrap border-b border-[#1A1A1A]/40 px-1 text-xs font-medium tracking-[0.06em] text-[#1A1A1A] transition-colors hover:border-[#9A7B3E] hover:text-[#9A7B3E]"
                >
                  {homepage.heroSecondaryCtaLabel}
                </button>
              )}
            </div>
          </div>

          <div className="relative min-h-[360px] overflow-hidden bg-[#161513] lg:col-span-7 lg:min-h-[580px]">
            <WatchImage
              src={homepage.heroImage}
              alt={homepage.heroTitle}
              className="h-full w-full object-cover object-center"
            />
          </div>
        </div>
      </section>

      {/* Quiet Maison Standards Row */}
      <section className="border-b border-[#1A1A1A]/10 bg-[#F6F4EF]">
        <div className="mx-auto grid max-w-7xl grid-cols-2 divide-x divide-[#1A1A1A]/10 px-4 sm:px-8 lg:grid-cols-4">
          {[
            { label: 'Regulation', value: 'Six-Position Tested' },
            { label: 'Dispatch', value: 'Insured Worldwide Courier' },
            { label: 'Concierge', value: `WhatsApp ${settings.whatsappNumber}` },
            { label: 'Guarantee', value: 'Serialized Maison Card' },
          ].map((item) => (
            <div key={item.label} className="px-4 py-7 text-center">
              <p className="text-[11px] tracking-[0.12em] text-[#6B665E]">{item.label}</p>
              <p className="mt-1.5 font-display text-xl text-[#1A1A1A]">{item.value}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Featured Timepieces */}
      {homepage.showFeaturedSection && (
        <section className="mx-auto max-w-7xl px-4 py-24 sm:px-8">
          <div className="flex flex-col justify-between gap-4 border-b border-[#1A1A1A]/12 pb-6 sm:flex-row sm:items-end">
            <div>
              <h2 className="font-display text-4xl font-medium text-[#1A1A1A] sm:text-5xl">
                {homepage.featuredTitle}
              </h2>
              <p className="mt-2 text-sm text-[#6B665E]">{homepage.featuredSubtitle}</p>
            </div>
            <button
              type="button"
              onClick={() => navigate('/shop')}
              className="inline-flex items-center gap-1.5 whitespace-nowrap border-b border-[#1A1A1A]/30 pb-1 text-xs font-medium tracking-[0.06em] text-[#1A1A1A] transition-colors hover:border-[#9A7B3E] hover:text-[#9A7B3E]"
            >
              View All Timepieces
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-3">
            {(featuredProducts.length > 0 ? featuredProducts : publishedProducts.slice(0, 3)).map(
              (prod) => (
                <ProductCard key={prod.id} product={prod} onSelect={setSelectedProduct} />
              ),
            )}
          </div>
        </section>
      )}

      {/* Contrast Editorial Banner (European Lookbook Dark Band) */}
      {homepage.showPromoBanner && homepage.promoBanner.active && (
        <section className="bg-[#181715] text-[#F5F2EB]">
          <div className="mx-auto grid max-w-7xl grid-cols-1 items-stretch lg:grid-cols-12">
            <div className="flex flex-col justify-center px-4 py-20 sm:px-8 lg:col-span-6 lg:pr-14">
              <p className="text-[11px] font-medium tracking-[0.16em] text-[#C9A84C]">
                Private Allocation
              </p>
              <h2
                className="mt-4 font-display text-4xl font-medium leading-tight text-[#FAF9F6] sm:text-5xl"
                style={{ textWrap: 'balance' }}
              >
                {homepage.promoBanner.title}
              </h2>
              <p className="mt-5 max-w-lg text-sm leading-[1.8] text-[#BDB7AC]">
                {homepage.promoBanner.subtitle}
              </p>
              <div className="mt-8">
                <button
                  type="button"
                  onClick={() => navigate(homepage.promoBanner.ctaLink || '/shop')}
                  className="inline-flex h-12 items-center gap-2 whitespace-nowrap bg-[#C9A84C] px-7 text-xs font-semibold tracking-[0.08em] text-[#181715] transition-colors hover:bg-[#DFC26F]"
                >
                  {homepage.promoBanner.ctaLabel}
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
            <div className="relative min-h-[300px] overflow-hidden lg:col-span-6">
              <WatchImage
                src={homepage.promoBanner.image}
                alt={homepage.promoBanner.title}
                className="h-full w-full object-cover"
              />
            </div>
          </div>
        </section>
      )}

      {/* New Arrivals */}
      {homepage.showNewArrivalsSection && newArrivals.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 py-24 sm:px-8">
          <div className="border-b border-[#1A1A1A]/12 pb-6">
            <h2 className="font-display text-4xl font-medium text-[#1A1A1A] sm:text-5xl">
              {homepage.newArrivalsTitle}
            </h2>
            <p className="mt-2 text-sm text-[#6B665E]">{homepage.newArrivalsSubtitle}</p>
          </div>
          <div className="mt-12 grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-3">
            {newArrivals.map((prod) => (
              <ProductCard key={prod.id} product={prod} onSelect={setSelectedProduct} />
            ))}
          </div>
        </section>
      )}

      {/* Craftsmanship Story */}
      {homepage.showCraftsmanshipSection && (
        <section className="border-y border-[#1A1A1A]/10 bg-[#FAF9F6]">
          <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-14 px-4 py-24 sm:px-8 lg:grid-cols-12">
            <div className="aspect-[16/10] overflow-hidden border border-[#1A1A1A]/10 bg-[#181715] lg:col-span-6">
              <WatchImage
                src={homepage.craftsmanshipImage}
                alt={homepage.craftsmanshipTitle}
              />
            </div>
            <div className="lg:col-span-6">
              <p className="text-[11px] font-medium tracking-[0.16em] text-[#9A7B3E]">
                Atelier Savoir-Faire
              </p>
              <h2
                className="mt-4 font-display text-4xl font-medium leading-tight text-[#1A1A1A]"
                style={{ textWrap: 'balance' }}
              >
                {homepage.craftsmanshipTitle}
              </h2>
              <p className="mt-5 text-[15px] leading-[1.85] text-[#57534C]">
                {homepage.craftsmanshipBody}
              </p>
              <div className="mt-9 flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={() => navigate('/pages/about')}
                  className="inline-flex h-11 items-center border border-[#1A1A1A]/25 px-6 text-xs font-medium tracking-[0.06em] text-[#1A1A1A] transition-colors hover:border-[#1A1A1A] hover:bg-[#1A1A1A] hover:text-[#FAF9F6]"
                >
                  Read Our Story
                </button>
                <a
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-11 items-center gap-2 border-b border-[#9A7B3E] px-1 text-xs font-medium tracking-[0.04em] text-[#7E632E] transition-colors hover:border-[#1A1A1A] hover:text-[#1A1A1A]"
                >
                  <MessageCircle className="h-3.5 w-3.5" />
                  Speak with Concierge
                </a>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Best Sellers */}
      {homepage.showBestSellersSection && bestSellers.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 py-24 sm:px-8">
          <div className="border-b border-[#1A1A1A]/12 pb-6">
            <h2 className="font-display text-4xl font-medium text-[#1A1A1A] sm:text-5xl">
              {homepage.bestSellersTitle}
            </h2>
            <p className="mt-2 text-sm text-[#6B665E]">{homepage.bestSellersSubtitle}</p>
          </div>
          <div className="mt-12 grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-3">
            {bestSellers.map((prod) => (
              <ProductCard key={prod.id} product={prod} onSelect={setSelectedProduct} />
            ))}
          </div>
        </section>
      )}
    </>
  );

  const renderShop = () => (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-8">
      <div className="border-b border-[#1A1A1A]/12 pb-6">
        <p className="text-[11px] font-medium tracking-[0.14em] text-[#9A7B3E]">
          Catalogue
        </p>
        <h1 className="mt-2 font-display text-4xl font-medium text-[#1A1A1A] sm:text-5xl">
          The Collection
        </h1>
        <p className="mt-2 text-sm text-[#6B665E]">
          Showing{' '}
          <span className="font-mono tabular-nums text-[#1A1A1A]">
            {filteredShopProducts.length}
          </span>{' '}
          timepiece{filteredShopProducts.length === 1 ? '' : 's'} available.
        </p>
      </div>

      {/* Filters Toolbar */}
      <div className="mt-7 flex flex-col gap-4 border-b border-[#1A1A1A]/10 pb-7 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setSelectedCategory('all')}
            className={`whitespace-nowrap px-4 py-2 text-xs font-medium tracking-[0.04em] transition-colors ${
              activeCategorySlug === 'all'
                ? 'bg-[#1A1A1A] text-[#FAF9F6]'
                : 'border border-[#1A1A1A]/15 bg-[#FAF9F6] text-[#57534C] hover:border-[#1A1A1A]/40 hover:text-[#1A1A1A]'
            }`}
          >
            All
          </button>
          {visibleCategories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setSelectedCategory(cat.slug)}
              className={`whitespace-nowrap px-4 py-2 text-xs font-medium tracking-[0.04em] transition-colors ${
                activeCategorySlug === cat.slug
                  ? 'bg-[#1A1A1A] text-[#FAF9F6]'
                  : 'border border-[#1A1A1A]/15 bg-[#FAF9F6] text-[#57534C] hover:border-[#1A1A1A]/40 hover:text-[#1A1A1A]'
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative flex-1 sm:w-56 sm:flex-none">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#8A847B]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search watches, SKU..."
              className="h-9 w-full border border-[#1A1A1A]/15 bg-[#FAF9F6] pl-9 pr-3 text-xs text-[#1A1A1A] placeholder:text-[#8A847B] focus:border-[#9A7B3E] focus:outline-none"
            />
          </div>

          <select
            value={priceRange}
            onChange={(e) => setPriceRange(e.target.value as typeof priceRange)}
            aria-label="Filter by price"
            className="h-9 border border-[#1A1A1A]/15 bg-[#FAF9F6] px-3 text-xs text-[#1A1A1A] focus:border-[#9A7B3E] focus:outline-none"
          >
            <option value="all">All Prices</option>
            <option value="under-12k">Under 12,000</option>
            <option value="12k-25k">12,000 – 25,000</option>
            <option value="over-25k">Over 25,000</option>
          </select>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
            aria-label="Sort products"
            className="h-9 border border-[#1A1A1A]/15 bg-[#FAF9F6] px-3 text-xs text-[#1A1A1A] focus:border-[#9A7B3E] focus:outline-none"
          >
            <option value="newest">Newest</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
            <option value="name">Name A–Z</option>
          </select>
        </div>
      </div>

      {filteredShopProducts.length > 0 ? (
        <div className="mt-12 grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-3">
          {filteredShopProducts.map((prod) => (
            <ProductCard key={prod.id} product={prod} onSelect={setSelectedProduct} />
          ))}
        </div>
      ) : (
        <div className="mt-16 border border-[#1A1A1A]/10 bg-[#FAF9F6] py-16 text-center">
          <p className="font-display text-3xl text-[#1A1A1A]">No matching timepieces</p>
          <p className="mt-2 text-xs text-[#6B665E]">
            Adjust your search query or category filter to view available references.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setSelectedCategory('all');
              setPriceRange('all');
            }}
            className="mt-6 border border-[#1A1A1A] px-5 py-2 text-xs font-medium text-[#1A1A1A] hover:bg-[#1A1A1A] hover:text-[#FAF9F6]"
          >
            Reset Filters
          </button>
        </div>
      )}
    </section>
  );

  const renderCategories = () => (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-8">
      <div className="border-b border-[#1A1A1A]/12 pb-6">
        <p className="text-[11px] font-medium tracking-[0.14em] text-[#9A7B3E]">Families</p>
        <h1 className="mt-2 font-display text-4xl font-medium text-[#1A1A1A] sm:text-5xl">
          Categories
        </h1>
        <p className="mt-2 text-sm text-[#6B665E]">
          Explore our horological families curated by complication and silhouette.
        </p>
      </div>

      <div className="mt-12 grid grid-cols-1 gap-7 sm:grid-cols-2">
        {visibleCategories.map((cat) => {
          const count = publishedProducts.filter((p) => p.categoryId === cat.id).length;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => {
                setSelectedCategory(cat.slug);
                navigate(`/shop?category=${encodeURIComponent(cat.slug)}`);
              }}
              className="group overflow-hidden border border-[#1A1A1A]/10 bg-[#FAF9F6] text-left transition-all duration-300 hover:border-[#9A7B3E]/60 hover:shadow-[0_14px_34px_rgba(26,26,26,0.06)]"
            >
              <div className="aspect-[16/10] w-full overflow-hidden bg-[#181715]">
                <WatchImage
                  src={cat.image}
                  alt={cat.name}
                  className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.04]"
                />
              </div>
              <div className="p-7">
                <div className="flex items-baseline justify-between gap-4">
                  <h2 className="font-display text-3xl font-medium text-[#1A1A1A] group-hover:text-[#9A7B3E]">
                    {cat.name}
                  </h2>
                  <span className="font-mono text-xs tabular-nums text-[#6B665E]">
                    {count} reference{count === 1 ? '' : 's'}
                  </span>
                </div>
                <p className="mt-2 text-sm leading-relaxed text-[#57534C]">
                  {cat.description}
                </p>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );

  const renderCmsPage = () => {
    if (normalizedPath === '/pages/about') {
      return (
        <section className="mx-auto max-w-4xl px-4 py-18 sm:px-8">
          <p className="text-[11px] font-medium tracking-[0.14em] text-[#9A7B3E]">
            The Maison
          </p>
          <h1 className="mt-2 font-display text-4xl font-medium text-[#1A1A1A] sm:text-5xl">
            {pages.aboutTitle}
          </h1>
          <p className="mt-3 text-lg text-[#57534C]">{pages.aboutSubtitle}</p>
          <div className="mt-10 aspect-[16/9] overflow-hidden border border-[#1A1A1A]/10 bg-[#181715]">
            <WatchImage src={homepage.craftsmanshipImage} alt={pages.aboutTitle} />
          </div>
          <div className="mt-10 space-y-5 text-[15px] leading-[1.9] text-[#4E4A43]">
            {pages.aboutBody.split('\n\n').map((para, i) => (
              <p key={i}>{para}</p>
            ))}
          </div>
        </section>
      );
    }

    if (normalizedPath === '/pages/contact') {
      return (
        <section className="mx-auto max-w-5xl px-4 py-18 sm:px-8">
          <p className="text-[11px] font-medium tracking-[0.14em] text-[#9A7B3E]">
            Private Appointments
          </p>
          <h1 className="mt-2 font-display text-4xl font-medium text-[#1A1A1A] sm:text-5xl">
            {pages.contactTitle}
          </h1>
          <p className="mt-3 max-w-2xl text-base text-[#57534C]">{pages.contactSubtitle}</p>

          <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3">
            <div className="border border-[#1A1A1A]/10 bg-[#FAF9F6] p-7">
              <MapPin className="h-5 w-5 text-[#9A7B3E]" strokeWidth={1.5} />
              <h2 className="mt-5 text-xs font-semibold tracking-[0.08em] text-[#1A1A1A]">
                Salon Address
              </h2>
              <p className="mt-2 text-sm text-[#57534C]">{pages.contactAddress}</p>
              <p className="mt-2 text-xs text-[#6B665E]">{pages.contactHours}</p>
            </div>
            <div className="border border-[#1A1A1A]/10 bg-[#FAF9F6] p-7">
              <Mail className="h-5 w-5 text-[#9A7B3E]" strokeWidth={1.5} />
              <h2 className="mt-5 text-xs font-semibold tracking-[0.08em] text-[#1A1A1A]">
                Email Concierge
              </h2>
              <p className="mt-2 text-sm text-[#57534C]">
                {pages.contactEmail || settings.contactEmail}
              </p>
            </div>
            <div className="border border-[#1A1A1A]/10 bg-[#FAF9F6] p-7">
              <Phone className="h-5 w-5 text-[#9A7B3E]" strokeWidth={1.5} />
              <h2 className="mt-5 text-xs font-semibold tracking-[0.08em] text-[#1A1A1A]">
                Phone & WhatsApp
              </h2>
              <p className="mt-2 font-mono text-sm tabular-nums text-[#1A1A1A]">
                {pages.contactPhone || settings.whatsappNumber}
              </p>
              <a
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 inline-flex items-center gap-2 border-b border-[#9A7B3E] pb-0.5 text-xs font-medium text-[#7E632E] hover:border-[#1A1A1A] hover:text-[#1A1A1A]"
              >
                <MessageCircle className="h-3.5 w-3.5" />
                Open WhatsApp Chat
              </a>
            </div>
          </div>
        </section>
      );
    }

    if (normalizedPath === '/pages/faq') {
      return (
        <section className="mx-auto max-w-4xl px-4 py-18 sm:px-8">
          <p className="text-[11px] font-medium tracking-[0.14em] text-[#9A7B3E]">
            Client Service
          </p>
          <h1 className="mt-2 font-display text-4xl font-medium text-[#1A1A1A] sm:text-5xl">
            {pages.faqTitle}
          </h1>
          <div className="mt-12 divide-y divide-[#1A1A1A]/10 border-y border-[#1A1A1A]/10">
            {pages.faqItems.map((item) => {
              const isOpen = openFaq === item.id;
              return (
                <div key={item.id} className="py-6">
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : item.id)}
                    className="flex w-full items-center justify-between gap-4 text-left"
                  >
                    <span className="font-display text-2xl text-[#1A1A1A]">{item.question}</span>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 text-[#9A7B3E] transition-transform ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#57534C]">
                      {item.answer}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      );
    }

    if (normalizedPath === '/pages/privacy') {
      return (
        <section className="mx-auto max-w-3xl px-4 py-18 sm:px-8">
          <h1 className="font-display text-4xl font-medium text-[#1A1A1A] sm:text-5xl">
            {pages.privacyTitle}
          </h1>
          <div className="mt-8 space-y-5 text-[15px] leading-[1.85] text-[#4E4A43]">
            {pages.privacyBody.split('\n\n').map((p, idx) => (
              <p key={idx}>{p}</p>
            ))}
          </div>
        </section>
      );
    }

    return (
      <section className="mx-auto max-w-3xl px-4 py-18 sm:px-8">
        <h1 className="font-display text-4xl font-medium text-[#1A1A1A] sm:text-5xl">
          {pages.termsTitle}
        </h1>
        <div className="mt-8 space-y-5 text-[15px] leading-[1.85] text-[#4E4A43]">
          {pages.termsBody.split('\n\n').map((p, idx) => (
            <p key={idx}>{p}</p>
          ))}
        </div>
      </section>
    );
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#F6F4EF] text-[#1A1A1A]">
      <StoreHeader onOpenCart={() => setCartOpen(true)} />
      <main className="flex-1">
        {normalizedPath === '/shop'
          ? renderShop()
          : normalizedPath === '/categories'
            ? renderCategories()
            : normalizedPath.startsWith('/pages/')
              ? renderCmsPage()
              : renderHome()}
      </main>
      <StoreFooter />

      <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} />
      <ProductDetailModal
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
        onOpenCart={() => setCartOpen(true)}
      />
    </div>
  );
};
