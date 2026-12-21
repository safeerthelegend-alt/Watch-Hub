import React, { useState } from 'react';
import { Pencil, Plus, Trash2, X } from 'lucide-react';
import { useChronoStore } from '../../lib/hooks/useChronoStore.tsx';
import { formatPrice } from '../../lib/utils/format.ts';
import { couponSchema } from '../../lib/utils/validation.ts';
import type { Coupon, DiscountType } from '../../types/chrono.ts';
import { ConfirmDialog } from '../ui/ConfirmDialog.tsx';

export const AdminCoupons: React.FC = () => {
  const { coupons, settings, createCoupon, updateCoupon, deleteCoupon } = useChronoStore();
  const [editorOpen, setEditorOpen] = useState(false);
  const [editing, setEditing] = useState<Coupon | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Coupon | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [form, setForm] = useState({
    code: '',
    description: '',
    discountType: 'percentage' as DiscountType,
    discountValue: 10,
    minOrderAmount: 5000,
    expiresAt: new Date(Date.now() + 90 * 86400000).toISOString().slice(0, 10),
    enabled: true,
  });

  const openCreate = () => {
    setEditing(null);
    setError(null);
    setForm({
      code: '',
      description: '',
      discountType: 'percentage',
      discountValue: 10,
      minOrderAmount: 5000,
      expiresAt: new Date(Date.now() + 90 * 86400000).toISOString().slice(0, 10),
      enabled: true,
    });
    setEditorOpen(true);
  };

  const openEdit = (coupon: Coupon) => {
    setEditing(coupon);
    setError(null);
    setForm({
      code: coupon.code,
      description: coupon.description,
      discountType: coupon.discountType,
      discountValue: coupon.discountValue,
      minOrderAmount: coupon.minOrderAmount,
      expiresAt: coupon.expiresAt,
      enabled: coupon.enabled,
    });
    setEditorOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const check = couponSchema.safeParse({
      code: form.code,
      description: form.description,
      discountType: form.discountType,
      discountValue: Number(form.discountValue),
      minOrderAmount: Number(form.minOrderAmount),
      expiresAt: form.expiresAt,
    });
    if (!check.success) {
      setError(check.error.issues[0]?.message ?? 'Invalid coupon details.');
      return;
    }
    if (editing) {
      updateCoupon(editing.id, { ...check.data, enabled: form.enabled });
    } else {
      createCoupon({ ...check.data, enabled: form.enabled });
    }
    setEditorOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 border-b border-white/[0.08] pb-5 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-display text-3xl font-medium text-[#F5F2EB] sm:text-4xl">
            Coupons & Discounts
          </h1>
          <p className="mt-1 text-xs text-[#A19B90]">
            Create percentage or fixed-amount codes validated automatically inside the shopping bag.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex h-10 items-center gap-2 whitespace-nowrap bg-[#C9A84C] px-4 text-xs font-semibold text-[#0A0A0B] hover:bg-[#DFC26F]"
        >
          <Plus className="h-4 w-4" />
          Create Coupon
        </button>
      </div>

      <div className="overflow-x-auto border border-white/[0.08] bg-[#111114]">
        <table className="w-full min-w-[680px] text-left text-xs">
          <thead>
            <tr className="border-b border-white/[0.08] text-[#A19B90]">
              <th className="px-4 py-3 font-medium">Code</th>
              <th className="px-4 py-3 font-medium">Discount</th>
              <th className="px-4 py-3 font-medium">Min Order</th>
              <th className="px-4 py-3 font-medium">Expires</th>
              <th className="px-4 py-3 font-medium">Uses</th>
              <th className="px-4 py-3 font-medium">Status</th>
              <th className="px-4 py-3 text-right font-medium">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/[0.05]">
            {coupons.map((c) => (
              <tr key={c.id} className="hover:bg-white/[0.02]">
                <td className="px-4 py-3">
                  <p className="font-mono font-semibold text-[#C9A84C]">{c.code}</p>
                  <p className="mt-0.5 max-w-[240px] truncate text-[11px] text-[#A19B90]">
                    {c.description}
                  </p>
                </td>
                <td className="px-4 py-3 font-mono tabular-nums text-[#F5F2EB]">
                  {c.discountType === 'percentage'
                    ? `${c.discountValue}%`
                    : formatPrice(c.discountValue, settings)}
                </td>
                <td className="px-4 py-3 font-mono tabular-nums text-[#D5CFC2]">
                  {formatPrice(c.minOrderAmount, settings)}
                </td>
                <td className="px-4 py-3 font-mono tabular-nums text-[#A19B90]">{c.expiresAt}</td>
                <td className="px-4 py-3 font-mono tabular-nums text-[#F5F2EB]">
                  {c.usageCount}
                </td>
                <td className="px-4 py-3">
                  <button
                    type="button"
                    onClick={() => updateCoupon(c.id, { enabled: !c.enabled })}
                    className={`font-medium ${c.enabled ? 'text-emerald-400' : 'text-[#A19B90]'}`}
                  >
                    {c.enabled ? 'Enabled' : 'Disabled'}
                  </button>
                </td>
                <td className="px-4 py-3 text-right">
                  <div className="inline-flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => openEdit(c)}
                      className="rounded-md p-2 text-[#A19B90] hover:text-[#C9A84C]"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(c)}
                      className="rounded-md p-2 text-[#A19B90] hover:text-red-400"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {editorOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
        >
          <form
            onSubmit={handleSave}
            className="w-full max-w-lg border border-white/10 bg-[#111114] p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-white/[0.08] pb-4">
              <h2 className="font-display text-2xl text-[#F5F2EB]">
                {editing ? 'Edit Coupon' : 'Create Coupon'}
              </h2>
              <button
                type="button"
                onClick={() => setEditorOpen(false)}
                className="text-[#A19B90] hover:text-[#F5F2EB]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            {error && (
              <div className="mt-4 rounded-md border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-300">
                {error}
              </div>
            )}
            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs text-[#A19B90]">Coupon Code</label>
                <input
                  type="text"
                  required
                  value={form.code}
                  onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })}
                  className="h-10 w-full border border-white/15 bg-[#0A0A0B] px-3 font-mono text-sm uppercase text-[#F5F2EB]"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs text-[#A19B90]">Description</label>
                <input
                  type="text"
                  required
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="h-10 w-full border border-white/15 bg-[#0A0A0B] px-3 text-sm text-[#F5F2EB]"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs text-[#A19B90]">Discount Type</label>
                <select
                  value={form.discountType}
                  onChange={(e) =>
                    setForm({ ...form, discountType: e.target.value as DiscountType })
                  }
                  className="h-10 w-full border border-white/15 bg-[#0A0A0B] px-3 text-sm text-[#F5F2EB]"
                >
                  <option value="percentage">Percentage (%)</option>
                  <option value="fixed">Fixed Amount ({settings.currencySymbol})</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs text-[#A19B90]">Value</label>
                <input
                  type="number"
                  min={1}
                  required
                  value={form.discountValue}
                  onChange={(e) =>
                    setForm({ ...form, discountValue: Number(e.target.value) })
                  }
                  className="h-10 w-full border border-white/15 bg-[#0A0A0B] px-3 font-mono text-sm text-[#F5F2EB]"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs text-[#A19B90]">Minimum Order</label>
                <input
                  type="number"
                  min={0}
                  required
                  value={form.minOrderAmount}
                  onChange={(e) =>
                    setForm({ ...form, minOrderAmount: Number(e.target.value) })
                  }
                  className="h-10 w-full border border-white/15 bg-[#0A0A0B] px-3 font-mono text-sm text-[#F5F2EB]"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs text-[#A19B90]">Expiration Date</label>
                <input
                  type="date"
                  required
                  value={form.expiresAt}
                  onChange={(e) => setForm({ ...form, expiresAt: e.target.value })}
                  className="h-10 w-full border border-white/15 bg-[#0A0A0B] px-3 text-sm text-[#F5F2EB]"
                />
              </div>
              <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-[#D5CFC2] sm:col-span-2">
                <input
                  type="checkbox"
                  checked={form.enabled}
                  onChange={(e) => setForm({ ...form, enabled: e.target.checked })}
                  className="h-4 w-4 accent-[#C9A84C]"
                />
                Enabled for checkout
              </label>
            </div>
            <div className="mt-6 flex justify-end gap-3 border-t border-white/[0.08] pt-4">
              <button
                type="button"
                onClick={() => setEditorOpen(false)}
                className="border border-white/15 px-4 py-2 text-xs text-[#F5F2EB]"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="bg-[#C9A84C] px-5 py-2 text-xs font-semibold text-[#0A0A0B]"
              >
                {editing ? 'Save Changes' : 'Create Coupon'}
              </button>
            </div>
          </form>
        </div>
      )}

      <ConfirmDialog
        open={deleteTarget !== null}
        title="Delete Coupon"
        description={`Delete coupon code "${deleteTarget?.code}"?`}
        confirmLabel="Delete Coupon"
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) deleteCoupon(deleteTarget.id);
          setDeleteTarget(null);
        }}
      />
    </div>
  );
};
