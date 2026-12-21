import React, { useMemo, useState } from 'react';
import { Eye, Pencil, Plus, Search, Trash2, X } from 'lucide-react';
import { useChronoStore } from '../../lib/hooks/useChronoStore.tsx';
import { formatDate, formatPrice } from '../../lib/utils/format.ts';
import type { Customer } from '../../types/chrono.ts';
import { ConfirmDialog } from '../ui/ConfirmDialog.tsx';

export const AdminCustomers: React.FC = () => {
  const { customers, orders, settings, createCustomer, updateCustomer, deleteCustomer } =
    useChronoStore();

  const [search, setSearch] = useState('');
  const [viewCustomer, setViewCustomer] = useState<Customer | null>(null);
  const [editorOpen, setEditorOpen] = useState(false);
  const [editing, setEditing] = useState<Customer | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Customer | null>(null);
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    notes: '',
  });

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return customers.filter((c) => {
      if (!q) return true;
      return (
        c.name.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q) ||
        c.phone.toLowerCase().includes(q) ||
        c.city.toLowerCase().includes(q)
      );
    });
  }, [customers, search]);

  const getCustomerStats = (customerId: string) => {
    const customerOrders = orders.filter((o) => o.customerId === customerId);
    const totalSpent = customerOrders
      .filter((o) => o.status !== 'Cancelled')
      .reduce((sum, o) => sum + o.totalAmount, 0);
    return { customerOrders, totalSpent };
  };

  const openCreate = () => {
    setEditing(null);
    setForm({ name: '', email: '', phone: '', address: '', city: '', notes: '' });
    setEditorOpen(true);
  };

  const openEdit = (cust: Customer) => {
    setEditing(cust);
    setForm({
      name: cust.name,
      email: cust.email,
      phone: cust.phone,
      address: cust.address,
      city: cust.city,
      notes: cust.notes,
    });
    setEditorOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (editing) {
      updateCustomer(editing.id, form);
    } else {
      createCustomer(form);
    }
    setEditorOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 border-b border-white/[0.08] pb-5 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-display text-3xl font-medium text-[#F5F2EB] sm:text-4xl">
            Customers
          </h1>
          <p className="mt-1 text-xs text-[#A19B90]">
            View collector profiles, contact information, and linked order history.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex h-10 items-center gap-2 whitespace-nowrap bg-[#C9A84C] px-4 text-xs font-semibold text-[#0A0A0B] hover:bg-[#DFC26F]"
        >
          <Plus className="h-4 w-4" />
          Add Customer
        </button>
      </div>

      <div className="relative max-w-sm">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#A19B90]" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search name, email, phone, city..."
          className="h-9 w-full border border-white/15 bg-[#111114] pl-9 pr-3 text-xs text-[#F5F2EB] focus:border-[#C9A84C] focus:outline-none"
        />
      </div>

      <div className="overflow-x-auto border border-white/[0.08] bg-[#111114]">
        <table className="w-full min-w-[680px] text-left text-xs">
          <thead>
            <tr className="border-b border-white/[0.08] text-[#A19B90]">
              <th className="px-4 py-3 font-medium">Customer</th>
              <th className="px-4 py-3 font-medium">Contact</th>
              <th className="px-4 py-3 font-medium">City</th>
              <th className="px-4 py-3 font-medium">Orders</th>
              <th className="px-4 py-3 font-medium">Total Spent</th>
              <th className="px-4 py-3 text-right font-medium">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/[0.05]">
            {filtered.map((cust) => {
              const { customerOrders, totalSpent } = getCustomerStats(cust.id);
              return (
                <tr key={cust.id} className="hover:bg-white/[0.02]">
                  <td className="px-4 py-3">
                    <p className="font-medium text-[#F5F2EB]">{cust.name}</p>
                    <p className="text-[11px] text-[#A19B90]">
                      Joined {formatDate(cust.createdAt)}
                    </p>
                  </td>
                  <td className="px-4 py-3">
                    <p className="text-[#D5CFC2]">{cust.email}</p>
                    <p className="font-mono text-[11px] text-[#A19B90]">{cust.phone}</p>
                  </td>
                  <td className="px-4 py-3 text-[#D5CFC2]">{cust.city || '—'}</td>
                  <td className="px-4 py-3 font-mono tabular-nums text-[#F5F2EB]">
                    {customerOrders.length}
                  </td>
                  <td className="px-4 py-3 font-mono tabular-nums text-[#C9A84C]">
                    {formatPrice(totalSpent, settings)}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => setViewCustomer(cust)}
                        className="rounded-md p-2 text-[#A19B90] hover:bg-white/5 hover:text-[#C9A84C]"
                        aria-label={`View ${cust.name}`}
                      >
                        <Eye className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => openEdit(cust)}
                        className="rounded-md p-2 text-[#A19B90] hover:bg-white/5 hover:text-[#F5F2EB]"
                        aria-label={`Edit ${cust.name}`}
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(cust)}
                        className="rounded-md p-2 text-[#A19B90] hover:bg-red-500/10 hover:text-red-400"
                        aria-label={`Delete ${cust.name}`}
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
                  No customers found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Customer Profile / History Modal */}
      {viewCustomer && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
        >
          <div className="max-h-[88vh] w-full max-w-xl overflow-y-auto border border-white/10 bg-[#111114] p-6 shadow-2xl">
            <div className="flex items-start justify-between border-b border-white/[0.08] pb-4">
              <div>
                <h2 className="font-display text-2xl text-[#F5F2EB]">{viewCustomer.name}</h2>
                <p className="text-xs text-[#A19B90]">
                  {viewCustomer.email} · {viewCustomer.phone}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setViewCustomer(null)}
                className="text-[#A19B90] hover:text-[#F5F2EB]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-4 space-y-2 text-xs text-[#D5CFC2]">
              <p>
                <span className="text-[#A19B90]">Address:</span> {viewCustomer.address},{' '}
                {viewCustomer.city}
              </p>
              {viewCustomer.notes && (
                <p>
                  <span className="text-[#A19B90]">Notes:</span> {viewCustomer.notes}
                </p>
              )}
            </div>
            <h3 className="mt-6 text-xs font-semibold text-[#F5F2EB]">Order History</h3>
            <div className="mt-2 divide-y divide-white/[0.06] border-y border-white/[0.08]">
              {getCustomerStats(viewCustomer.id).customerOrders.map((ord) => (
                <div key={ord.id} className="flex items-center justify-between py-3 text-xs">
                  <div>
                    <p className="font-mono text-[#F5F2EB]">{ord.orderNumber}</p>
                    <p className="text-[11px] text-[#A19B90]">
                      {formatDate(ord.createdAt)} · {ord.status} · {ord.paymentStatus}
                    </p>
                  </div>
                  <p className="font-mono tabular-nums text-[#C9A84C]">
                    {formatPrice(ord.totalAmount, settings)}
                  </p>
                </div>
              ))}
              {getCustomerStats(viewCustomer.id).customerOrders.length === 0 && (
                <p className="py-5 text-center text-xs text-[#A19B90]">No orders yet.</p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Add/Edit Customer Modal */}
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
                {editing ? 'Edit Customer' : 'Add Customer'}
              </h2>
              <button
                type="button"
                onClick={() => setEditorOpen(false)}
                className="text-[#A19B90] hover:text-[#F5F2EB]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-5 space-y-4">
              <div>
                <label className="mb-1 block text-xs text-[#A19B90]">Full Name</label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="h-10 w-full border border-white/15 bg-[#0A0A0B] px-3 text-sm text-[#F5F2EB]"
                />
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs text-[#A19B90]">Email</label>
                  <input
                    type="email"
                    required
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    className="h-10 w-full border border-white/15 bg-[#0A0A0B] px-3 text-sm text-[#F5F2EB]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs text-[#A19B90]">Phone</label>
                  <input
                    type="tel"
                    required
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    className="h-10 w-full border border-white/15 bg-[#0A0A0B] px-3 text-sm text-[#F5F2EB]"
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs text-[#A19B90]">Address</label>
                  <input
                    type="text"
                    value={form.address}
                    onChange={(e) => setForm({ ...form, address: e.target.value })}
                    className="h-10 w-full border border-white/15 bg-[#0A0A0B] px-3 text-sm text-[#F5F2EB]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs text-[#A19B90]">City</label>
                  <input
                    type="text"
                    value={form.city}
                    onChange={(e) => setForm({ ...form, city: e.target.value })}
                    className="h-10 w-full border border-white/15 bg-[#0A0A0B] px-3 text-sm text-[#F5F2EB]"
                  />
                </div>
              </div>
              <div>
                <label className="mb-1 block text-xs text-[#A19B90]">Notes</label>
                <textarea
                  rows={2}
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                  className="w-full border border-white/15 bg-[#0A0A0B] px-3 py-2 text-sm text-[#F5F2EB]"
                />
              </div>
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
                Save Customer
              </button>
            </div>
          </form>
        </div>
      )}

      <ConfirmDialog
        open={deleteTarget !== null}
        title="Delete Customer"
        description={`Remove "${deleteTarget?.name}" from your customer records? Existing orders will retain their delivery snapshot.`}
        confirmLabel="Delete Customer"
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) deleteCustomer(deleteTarget.id);
          setDeleteTarget(null);
        }}
      />
    </div>
  );
};
