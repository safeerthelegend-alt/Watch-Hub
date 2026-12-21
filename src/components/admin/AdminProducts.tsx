import React, { useMemo, useState } from 'react';
import { Pencil, Plus, Search, Trash2, X } from 'lucide-react';
import { useChronoStore } from '../../lib/hooks/useChronoStore.tsx';
import { formatPrice, getEffectivePrice } from '../../lib/utils/format.ts';
import { productSchema } from '../../lib/utils/validation.ts';
import type { Product, ProductSpec } from '../../types/chrono.ts';
import { ConfirmDialog } from '../ui/ConfirmDialog.tsx';
import { ImagePicker } from '../ui/ImagePicker.tsx';
import { WatchImage } from '../ui/WatchImage.tsx';

export const AdminProducts: React.FC = () => {
  const { products, categories, settings, createProduct, updateProduct, deleteProduct } =
    useChronoStore();

  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('all');
  const [sortBy, setSortBy] = useState<'newest' | 'price-asc' | 'price-desc' | 'stock'>('newest');
  const [editorOpen, setEditorOpen] = useState(false);
  const [editing, setEditing] = useState<Product | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Product | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  const [form, setForm] = useState({
    name: '',
    brand: 'CHRONO LUXE',
    categoryId: categories[0]?.id ?? '',
    price: 10000,
    discountPrice: '',
    description: '',
    stock: 5,
    sku: '',
    images: [''] as string[],
    specifications: [
      { label: 'Case Material', value: '' },
      { label: 'Movement', value: '' },
    ] as ProductSpec[],
    featured: false,
    isNewArrival: true,
    isBestSeller: false,
    published: true,
  });

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = products.filter((p) => {
      if (catFilter !== 'all' && p.categoryId !== catFilter) return false;
      if (q) {
        return (
          p.name.toLowerCase().includes(q) ||
          p.sku.toLowerCase().includes(q) ||
          p.brand.toLowerCase().includes(q)
        );
      }
      return true;
    });
    const copy = [...list];
    if (sortBy === 'price-asc') copy.sort((a, b) => getEffectivePrice(a) - getEffectivePrice(b));
    if (sortBy === 'price-desc') copy.sort((a, b) => getEffectivePrice(b) - getEffectivePrice(a));
    if (sortBy === 'stock') copy.sort((a, b) => a.stock - b.stock);
    if (sortBy === 'newest') copy.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    return copy;
  }, [products, search, catFilter, sortBy]);

  const openCreate = () => {
    setEditing(null);
    setFormError(null);
    setForm({
      name: '',
      brand: settings.siteName,
      categoryId: categories[0]?.id ?? '',
      price: 12000,
      discountPrice: '',
      description: '',
      stock: 5,
      sku: `CL-${String(products.length + 1).padStart(3, '0')}`,
      images: [''],
      specifications: [
        { label: 'Case Diameter', value: '41 mm' },
        { label: 'Movement', value: 'Automatic Mechanical' },
      ],
      featured: false,
      isNewArrival: true,
      isBestSeller: false,
      published: true,
    });
    setEditorOpen(true);
  };

  const openEdit = (product: Product) => {
    setEditing(product);
    setFormError(null);
    setForm({
      name: product.name,
      brand: product.brand,
      categoryId: product.categoryId,
      price: product.price,
      discountPrice: product.discountPrice !== null ? String(product.discountPrice) : '',
      description: product.description,
      stock: product.stock,
      sku: product.sku,
      images: product.images.length > 0 ? [...product.images] : [''],
      specifications:
        product.specifications.length > 0
          ? product.specifications.map((s) => ({ ...s }))
          : [{ label: '', value: '' }],
      featured: product.featured,
      isNewArrival: product.isNewArrival,
      isBestSeller: product.isBestSeller,
      published: product.published,
    });
    setEditorOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const numericPrice = Number(form.price);
    const numericDiscount =
      form.discountPrice.trim() !== '' ? Number(form.discountPrice) : null;
    const numericStock = Number(form.stock);

    const check = productSchema.safeParse({
      name: form.name,
      brand: form.brand,
      categoryId: form.categoryId,
      price: numericPrice,
      discountPrice: numericDiscount,
      description: form.description,
      stock: numericStock,
      sku: form.sku,
    });
    if (!check.success) {
      setFormError(check.error.issues[0]?.message ?? 'Please review the product fields.');
      return;
    }

    const cleanImages = form.images.map((s) => s.trim()).filter(Boolean);
    const cleanSpecs = form.specifications.filter(
      (s) => s.label.trim() !== '' && s.value.trim() !== '',
    );

    const payload = {
      name: check.data.name,
      brand: check.data.brand,
      categoryId: check.data.categoryId,
      price: check.data.price,
      discountPrice:
        check.data.discountPrice && check.data.discountPrice < check.data.price
          ? check.data.discountPrice
          : null,
      description: check.data.description,
      stock: check.data.stock,
      sku: check.data.sku.toUpperCase(),
      images: cleanImages,
      specifications: cleanSpecs,
      featured: form.featured,
      isNewArrival: form.isNewArrival,
      isBestSeller: form.isBestSeller,
      published: form.published,
    };

    if (editing) {
      updateProduct(editing.id, payload);
    } else {
      createProduct(payload);
    }
    setEditorOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 border-b border-white/[0.08] pb-5 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-display text-3xl font-medium text-[#F5F2EB] sm:text-4xl">
            Products
          </h1>
          <p className="mt-1 text-xs text-[#A19B90]">
            Add, edit, or remove watch references. Every change syncs immediately to the storefront.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex h-10 items-center gap-2 whitespace-nowrap bg-[#C9A84C] px-4 text-xs font-semibold text-[#0A0A0B] hover:bg-[#DFC26F]"
        >
          <Plus className="h-4 w-4" />
          Add Product
        </button>
      </div>

      {/* Search & Filters */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 sm:max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#A19B90]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, SKU, or brand..."
            className="h-9 w-full border border-white/15 bg-[#111114] pl-9 pr-3 text-xs text-[#F5F2EB] focus:border-[#C9A84C] focus:outline-none"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          <select
            value={catFilter}
            onChange={(e) => setCatFilter(e.target.value)}
            className="h-9 border border-white/15 bg-[#111114] px-3 text-xs text-[#F5F2EB] focus:border-[#C9A84C] focus:outline-none"
          >
            <option value="all">All Categories</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name}
              </option>
            ))}
          </select>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
            className="h-9 border border-white/15 bg-[#111114] px-3 text-xs text-[#F5F2EB] focus:border-[#C9A84C] focus:outline-none"
          >
            <option value="newest">Newest</option>
            <option value="price-asc">Price: Low–High</option>
            <option value="price-desc">Price: High–Low</option>
            <option value="stock">Stock: Low–High</option>
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto border border-white/[0.08] bg-[#111114]">
        <table className="w-full min-w-[720px] text-left text-xs">
          <thead>
            <tr className="border-b border-white/[0.08] text-[#A19B90]">
              <th className="px-4 py-3 font-medium">Product</th>
              <th className="px-4 py-3 font-medium">Category</th>
              <th className="px-4 py-3 font-medium">Price</th>
              <th className="px-4 py-3 font-medium">Stock</th>
              <th className="px-4 py-3 font-medium">Visibility</th>
              <th className="px-4 py-3 text-right font-medium">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/[0.05]">
            {filtered.map((prod) => {
              const cat = categories.find((c) => c.id === prod.categoryId);
              return (
                <tr key={prod.id} className="hover:bg-white/[0.02]">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="h-12 w-14 shrink-0 overflow-hidden border border-white/10 bg-[#17171C]">
                        <WatchImage src={prod.images[0] ?? ''} alt={prod.name} />
                      </div>
                      <div className="min-w-0">
                        <p className="truncate font-medium text-[#F5F2EB]">{prod.name}</p>
                        <p className="mt-0.5 font-mono text-[11px] text-[#A19B90]">
                          {prod.sku} · {prod.brand}
                          {prod.featured ? ' · Featured' : ''}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-[#D5CFC2]">{cat?.name ?? '—'}</td>
                  <td className="px-4 py-3">
                    <p className="font-mono tabular-nums text-[#F5F2EB]">
                      {formatPrice(getEffectivePrice(prod), settings)}
                    </p>
                    {prod.discountPrice && prod.discountPrice < prod.price && (
                      <p className="font-mono text-[11px] tabular-nums text-[#A19B90] line-through">
                        {formatPrice(prod.price, settings)}
                      </p>
                    )}
                  </td>
                  <td
                    className={`px-4 py-3 font-mono tabular-nums ${
                      prod.stock === 0 ? 'text-red-400' : 'text-[#F5F2EB]'
                    }`}
                  >
                    {prod.stock}
                  </td>
                  <td className="px-4 py-3">
                    <button
                      type="button"
                      onClick={() => updateProduct(prod.id, { published: !prod.published })}
                      className={`text-xs font-medium ${
                        prod.published ? 'text-emerald-400' : 'text-[#A19B90]'
                      }`}
                    >
                      {prod.published ? 'Published' : 'Draft'}
                    </button>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => openEdit(prod)}
                        className="rounded-md p-2 text-[#A19B90] hover:bg-white/5 hover:text-[#C9A84C]"
                        aria-label={`Edit ${prod.name}`}
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(prod)}
                        className="rounded-md p-2 text-[#A19B90] hover:bg-red-500/10 hover:text-red-400"
                        aria-label={`Delete ${prod.name}`}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={6} className="px-4 py-12 text-center text-[#A19B90]">
                  No products found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Editor Modal */}
      {editorOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3 backdrop-blur-sm sm:p-6"
          role="dialog"
          aria-modal="true"
        >
          <form
            onSubmit={handleSave}
            className="max-h-[92vh] w-full max-w-3xl overflow-y-auto border border-white/10 bg-[#111114] p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-white/[0.08] pb-4">
              <h2 className="font-display text-2xl font-medium text-[#F5F2EB]">
                {editing ? 'Edit Product' : 'Add New Product'}
              </h2>
              <button
                type="button"
                onClick={() => setEditorOpen(false)}
                className="p-1.5 text-[#A19B90] hover:text-[#F5F2EB]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {formError && (
              <div className="mt-4 rounded-md border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-300">
                {formError}
              </div>
            )}

            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs text-[#A19B90]">Product Name</label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="h-10 w-full border border-white/15 bg-[#0A0A0B] px-3 text-sm text-[#F5F2EB] focus:border-[#C9A84C] focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs text-[#A19B90]">Brand</label>
                <input
                  type="text"
                  required
                  value={form.brand}
                  onChange={(e) => setForm({ ...form, brand: e.target.value })}
                  className="h-10 w-full border border-white/15 bg-[#0A0A0B] px-3 text-sm text-[#F5F2EB] focus:border-[#C9A84C] focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs text-[#A19B90]">Category</label>
                <select
                  required
                  value={form.categoryId}
                  onChange={(e) => setForm({ ...form, categoryId: e.target.value })}
                  className="h-10 w-full border border-white/15 bg-[#0A0A0B] px-3 text-sm text-[#F5F2EB] focus:border-[#C9A84C] focus:outline-none"
                >
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs text-[#A19B90]">
                  Regular Price ({settings.currencySymbol})
                </label>
                <input
                  type="number"
                  min={1}
                  required
                  value={form.price}
                  onChange={(e) => setForm({ ...form, price: Number(e.target.value) })}
                  className="h-10 w-full border border-white/15 bg-[#0A0A0B] px-3 font-mono text-sm tabular-nums text-[#F5F2EB] focus:border-[#C9A84C] focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs text-[#A19B90]">
                  Sale Price (optional)
                </label>
                <input
                  type="number"
                  min={0}
                  value={form.discountPrice}
                  onChange={(e) => setForm({ ...form, discountPrice: e.target.value })}
                  className="h-10 w-full border border-white/15 bg-[#0A0A0B] px-3 font-mono text-sm tabular-nums text-[#F5F2EB] focus:border-[#C9A84C] focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs text-[#A19B90]">SKU</label>
                <input
                  type="text"
                  required
                  value={form.sku}
                  onChange={(e) => setForm({ ...form, sku: e.target.value })}
                  className="h-10 w-full border border-white/15 bg-[#0A0A0B] px-3 font-mono text-sm uppercase text-[#F5F2EB] focus:border-[#C9A84C] focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs text-[#A19B90]">Stock Quantity</label>
                <input
                  type="number"
                  min={0}
                  required
                  value={form.stock}
                  onChange={(e) => setForm({ ...form, stock: Number(e.target.value) })}
                  className="h-10 w-full border border-white/15 bg-[#0A0A0B] px-3 font-mono text-sm tabular-nums text-[#F5F2EB] focus:border-[#C9A84C] focus:outline-none"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs text-[#A19B90]">Description</label>
                <textarea
                  rows={3}
                  required
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="w-full border border-white/15 bg-[#0A0A0B] px-3 py-2 text-sm text-[#F5F2EB] focus:border-[#C9A84C] focus:outline-none"
                />
              </div>

              {/* Images */}
              <div className="space-y-3 sm:col-span-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-[#F5F2EB]">Product Images</span>
                  <button
                    type="button"
                    onClick={() => setForm({ ...form, images: [...form.images, ''] })}
                    className="text-xs text-[#C9A84C] hover:text-[#DFC26F]"
                  >
                    + Add Image Slot
                  </button>
                </div>
                {form.images.map((url, idx) => (
                  <div key={idx} className="relative">
                    <ImagePicker
                      label={`Image ${idx + 1}${idx === 0 ? ' (Primary)' : ''}`}
                      value={url}
                      folder="Products"
                      onChange={(nextUrl) => {
                        const updated = [...form.images];
                        updated[idx] = nextUrl;
                        setForm({ ...form, images: updated });
                      }}
                    />
                    {form.images.length > 1 && (
                      <button
                        type="button"
                        onClick={() =>
                          setForm({
                            ...form,
                            images: form.images.filter((_, i) => i !== idx),
                          })
                        }
                        className="absolute right-0 top-0 text-[11px] text-[#A19B90] hover:text-red-400"
                      >
                        Remove slot
                      </button>
                    )}
                  </div>
                ))}
              </div>

              {/* Specifications */}
              <div className="space-y-2 sm:col-span-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-[#F5F2EB]">Specifications</span>
                  <button
                    type="button"
                    onClick={() =>
                      setForm({
                        ...form,
                        specifications: [...form.specifications, { label: '', value: '' }],
                      })
                    }
                    className="text-xs text-[#C9A84C] hover:text-[#DFC26F]"
                  >
                    + Add Specification
                  </button>
                </div>
                {form.specifications.map((spec, idx) => (
                  <div key={idx} className="flex gap-2">
                    <input
                      type="text"
                      placeholder="Label (e.g. Case)"
                      value={spec.label}
                      onChange={(e) => {
                        const copy = [...form.specifications];
                        copy[idx] = { ...copy[idx], label: e.target.value };
                        setForm({ ...form, specifications: copy });
                      }}
                      className="h-9 flex-1 border border-white/15 bg-[#0A0A0B] px-3 text-xs text-[#F5F2EB] focus:border-[#C9A84C] focus:outline-none"
                    />
                    <input
                      type="text"
                      placeholder="Value (e.g. 41 mm)"
                      value={spec.value}
                      onChange={(e) => {
                        const copy = [...form.specifications];
                        copy[idx] = { ...copy[idx], value: e.target.value };
                        setForm({ ...form, specifications: copy });
                      }}
                      className="h-9 flex-1 border border-white/15 bg-[#0A0A0B] px-3 text-xs text-[#F5F2EB] focus:border-[#C9A84C] focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setForm({
                          ...form,
                          specifications: form.specifications.filter((_, i) => i !== idx),
                        })
                      }
                      className="px-2 text-[#A19B90] hover:text-red-400"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>

              {/* Placement Toggles */}
              <div className="flex flex-wrap gap-5 border-t border-white/[0.08] pt-4 sm:col-span-2">
                {[
                  { key: 'published' as const, label: 'Published on Store' },
                  { key: 'featured' as const, label: 'Featured' },
                  { key: 'isNewArrival' as const, label: 'New Arrival' },
                  { key: 'isBestSeller' as const, label: 'Best Seller' },
                ].map((toggle) => (
                  <label
                    key={toggle.key}
                    className="inline-flex cursor-pointer items-center gap-2 text-xs text-[#D5CFC2]"
                  >
                    <input
                      type="checkbox"
                      checked={form[toggle.key]}
                      onChange={(e) => setForm({ ...form, [toggle.key]: e.target.checked })}
                      className="h-4 w-4 accent-[#C9A84C]"
                    />
                    {toggle.label}
                  </label>
                ))}
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-3 border-t border-white/[0.08] pt-4">
              <button
                type="button"
                onClick={() => setEditorOpen(false)}
                className="border border-white/15 px-4 py-2 text-xs font-medium text-[#F5F2EB] hover:bg-white/5"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="bg-[#C9A84C] px-5 py-2 text-xs font-semibold text-[#0A0A0B] hover:bg-[#DFC26F]"
              >
                {editing ? 'Save Changes' : 'Create Product'}
              </button>
            </div>
          </form>
        </div>
      )}

      <ConfirmDialog
        open={deleteTarget !== null}
        title="Delete Product"
        description={`Are you sure you want to permanently remove "${deleteTarget?.name}" from your catalog? This will immediately hide it from the public store.`}
        confirmLabel="Delete Product"
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) deleteProduct(deleteTarget.id);
          setDeleteTarget(null);
        }}
      />
    </div>
  );
};
