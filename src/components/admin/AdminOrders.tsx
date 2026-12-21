import React, { useMemo, useState } from 'react';
import { Eye, MessageCircle, Search, Trash2, X } from 'lucide-react';
import { useChronoStore } from '../../lib/hooks/useChronoStore.tsx';
import {
  buildWhatsAppOrderUrl,
  formatDate,
  formatPrice,
} from '../../lib/utils/format.ts';
import type { Order, OrderStatus, PaymentStatus } from '../../types/chrono.ts';
import { ConfirmDialog } from '../ui/ConfirmDialog.tsx';
import { WatchImage } from '../ui/WatchImage.tsx';

const ORDER_STATUSES: OrderStatus[] = [
  'Pending',
  'Confirmed',
  'Processing',
  'Shipped',
  'Delivered',
  'Cancelled',
];

const PAYMENT_STATUSES: PaymentStatus[] = [
  'Unpaid',
  'Pending Verification',
  'Paid',
  'Refunded',
];

export const AdminOrders: React.FC = () => {
  const {
    orders,
    settings,
    updateOrderStatus,
    updateOrderPaymentStatus,
    deleteOrder,
  } = useChronoStore();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | OrderStatus>('all');
  const [dateFilter, setDateFilter] = useState('');
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Order | null>(null);

  const selectedOrder = orders.find((o) => o.id === selectedOrderId) ?? null;

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return orders.filter((o) => {
      if (statusFilter !== 'all' && o.status !== statusFilter) return false;
      if (dateFilter && !o.createdAt.startsWith(dateFilter)) return false;
      if (q) {
        return (
          o.orderNumber.toLowerCase().includes(q) ||
          o.customer.name.toLowerCase().includes(q) ||
          o.customer.phone.toLowerCase().includes(q) ||
          o.customer.email.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [orders, search, statusFilter, dateFilter]);

  return (
    <div className="space-y-6">
      <div className="border-b border-white/[0.08] pb-5">
        <h1 className="font-display text-3xl font-medium text-[#F5F2EB] sm:text-4xl">
          Orders
        </h1>
        <p className="mt-1 text-xs text-[#A19B90]">
          Track WhatsApp orders, update fulfillment stages, and verify payment status separately.
        </p>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 sm:max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#A19B90]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search order ID, customer, phone..."
            className="h-9 w-full border border-white/15 bg-[#111114] pl-9 pr-3 text-xs text-[#F5F2EB] focus:border-[#C9A84C] focus:outline-none"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as typeof statusFilter)}
            className="h-9 border border-white/15 bg-[#111114] px-3 text-xs text-[#F5F2EB]"
          >
            <option value="all">All Statuses</option>
            {ORDER_STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
          <input
            type="date"
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value)}
            aria-label="Filter by date"
            className="h-9 border border-white/15 bg-[#111114] px-3 text-xs text-[#F5F2EB]"
          />
          {dateFilter && (
            <button
              type="button"
              onClick={() => setDateFilter('')}
              className="h-9 border border-white/15 px-3 text-xs text-[#A19B90] hover:text-[#F5F2EB]"
            >
              Clear date
            </button>
          )}
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto border border-white/[0.08] bg-[#111114]">
        <table className="w-full min-w-[760px] text-left text-xs">
          <thead>
            <tr className="border-b border-white/[0.08] text-[#A19B90]">
              <th className="px-4 py-3 font-medium">Order</th>
              <th className="px-4 py-3 font-medium">Customer</th>
              <th className="px-4 py-3 font-medium">Total</th>
              <th className="px-4 py-3 font-medium">Order Status</th>
              <th className="px-4 py-3 font-medium">Payment</th>
              <th className="px-4 py-3 text-right font-medium">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/[0.05]">
            {filtered.map((ord) => (
              <tr key={ord.id} className="hover:bg-white/[0.02]">
                <td className="px-4 py-3">
                  <p className="font-mono text-[#F5F2EB]">{ord.orderNumber}</p>
                  <p className="mt-0.5 text-[11px] text-[#A19B90]">
                    {formatDate(ord.createdAt)} · {ord.orderChannel}
                  </p>
                </td>
                <td className="px-4 py-3">
                  <p className="text-[#F5F2EB]">{ord.customer.name}</p>
                  <p className="text-[11px] text-[#A19B90]">{ord.customer.phone}</p>
                </td>
                <td className="px-4 py-3 font-mono tabular-nums text-[#F5F2EB]">
                  {formatPrice(ord.totalAmount, settings)}
                </td>
                <td className="px-4 py-3">
                  <select
                    value={ord.status}
                    onChange={(e) => updateOrderStatus(ord.id, e.target.value as OrderStatus)}
                    className="h-8 border border-white/15 bg-[#0A0A0B] px-2 text-xs text-[#F5F2EB] focus:border-[#C9A84C] focus:outline-none"
                  >
                    {ORDER_STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </td>
                <td className="px-4 py-3">
                  <select
                    value={ord.paymentStatus}
                    onChange={(e) =>
                      updateOrderPaymentStatus(ord.id, e.target.value as PaymentStatus)
                    }
                    className={`h-8 border border-white/15 bg-[#0A0A0B] px-2 text-xs focus:border-[#C9A84C] focus:outline-none ${
                      ord.paymentStatus === 'Paid'
                        ? 'text-emerald-400'
                        : ord.paymentStatus === 'Refunded'
                          ? 'text-red-400'
                          : 'text-amber-400'
                    }`}
                  >
                    {PAYMENT_STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </td>
                <td className="px-4 py-3 text-right">
                  <div className="inline-flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => setSelectedOrderId(ord.id)}
                      className="rounded-md p-2 text-[#A19B90] hover:bg-white/5 hover:text-[#C9A84C]"
                      aria-label={`View order ${ord.orderNumber}`}
                    >
                      <Eye className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(ord)}
                      className="rounded-md p-2 text-[#A19B90] hover:bg-red-500/10 hover:text-red-400"
                      aria-label={`Delete order ${ord.orderNumber}`}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={6} className="px-4 py-12 text-center text-[#A19B90]">
                  No orders match your current filters.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Order Detail Modal */}
      {selectedOrder && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
        >
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto border border-white/10 bg-[#111114] p-6 shadow-2xl">
            <div className="flex items-start justify-between border-b border-white/[0.08] pb-4">
              <div>
                <h2 className="font-display text-2xl font-medium text-[#F5F2EB]">
                  Order {selectedOrder.orderNumber}
                </h2>
                <p className="mt-0.5 text-xs text-[#A19B90]">
                  Placed {formatDate(selectedOrder.createdAt)} · Channel:{' '}
                  {selectedOrder.orderChannel}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedOrderId(null)}
                className="p-1.5 text-[#A19B90] hover:text-[#F5F2EB]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="border border-white/[0.08] bg-[#0A0A0B] p-4 text-xs">
                <p className="font-semibold text-[#F5F2EB]">Customer & Delivery</p>
                <p className="mt-2 text-[#D5CFC2]">{selectedOrder.customer.name}</p>
                <p className="text-[#A19B90]">{selectedOrder.customer.email}</p>
                <p className="font-mono text-[#A19B90]">{selectedOrder.customer.phone}</p>
                <p className="mt-2 text-[#A19B90]">
                  {selectedOrder.customer.address}, {selectedOrder.customer.city}
                </p>
                {selectedOrder.customer.notes && (
                  <p className="mt-2 italic text-[#C9A84C]">
                    Note: {selectedOrder.customer.notes}
                  </p>
                )}
              </div>

              <div className="space-y-3 border border-white/[0.08] bg-[#0A0A0B] p-4 text-xs">
                <div>
                  <label className="mb-1 block text-[#A19B90]">Order Status</label>
                  <select
                    value={selectedOrder.status}
                    onChange={(e) =>
                      updateOrderStatus(selectedOrder.id, e.target.value as OrderStatus)
                    }
                    className="h-9 w-full border border-white/15 bg-[#111114] px-2 text-xs text-[#F5F2EB]"
                  >
                    {ORDER_STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-[#A19B90]">Payment Status (separate)</label>
                  <select
                    value={selectedOrder.paymentStatus}
                    onChange={(e) =>
                      updateOrderPaymentStatus(
                        selectedOrder.id,
                        e.target.value as PaymentStatus,
                      )
                    }
                    className="h-9 w-full border border-white/15 bg-[#111114] px-2 text-xs text-[#F5F2EB]"
                  >
                    {PAYMENT_STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            <div className="mt-5 divide-y divide-white/[0.06] border-y border-white/[0.08]">
              {selectedOrder.items.map((item) => (
                <div key={item.productId} className="flex items-center gap-4 py-3 text-xs">
                  <div className="h-14 w-16 shrink-0 overflow-hidden border border-white/10 bg-[#17171C]">
                    <WatchImage src={item.image} alt={item.productName} />
                  </div>
                  <div className="flex-1">
                    <p className="font-medium text-[#F5F2EB]">{item.productName}</p>
                    <p className="font-mono text-[11px] text-[#A19B90]">
                      {item.sku} · Qty {item.quantity} × {formatPrice(item.unitPrice, settings)}
                    </p>
                  </div>
                  <p className="font-mono tabular-nums text-[#F5F2EB]">
                    {formatPrice(item.subtotal, settings)}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-4 space-y-1.5 text-xs">
              <div className="flex justify-between text-[#A19B90]">
                <span>Subtotal</span>
                <span className="font-mono tabular-nums text-[#F5F2EB]">
                  {formatPrice(selectedOrder.subtotal, settings)}
                </span>
              </div>
              {selectedOrder.discountAmount > 0 && (
                <div className="flex justify-between text-[#C9A84C]">
                  <span>Coupon ({selectedOrder.couponCode})</span>
                  <span className="font-mono tabular-nums">
                    -{formatPrice(selectedOrder.discountAmount, settings)}
                  </span>
                </div>
              )}
              <div className="flex justify-between text-[#A19B90]">
                <span>Shipping</span>
                <span className="font-mono tabular-nums text-[#F5F2EB]">
                  {selectedOrder.shippingFee === 0
                    ? 'Complimentary'
                    : formatPrice(selectedOrder.shippingFee, settings)}
                </span>
              </div>
              <div className="flex justify-between border-t border-white/[0.08] pt-2 text-sm font-semibold text-[#F5F2EB]">
                <span>Total</span>
                <span className="font-mono tabular-nums text-[#C9A84C]">
                  {formatPrice(selectedOrder.totalAmount, settings)}
                </span>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap justify-between gap-3">
              <a
                href={buildWhatsAppOrderUrl(selectedOrder, settings)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-10 items-center gap-2 bg-[#C9A84C] px-4 text-xs font-semibold text-[#0A0A0B] hover:bg-[#DFC26F]"
              >
                <MessageCircle className="h-4 w-4" />
                Open in WhatsApp
              </a>
              <button
                type="button"
                onClick={() => setSelectedOrderId(null)}
                className="border border-white/15 px-4 py-2 text-xs text-[#F5F2EB] hover:bg-white/5"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={deleteTarget !== null}
        title="Delete Order"
        description={`Remove order ${deleteTarget?.orderNumber} permanently from LocalStorage?`}
        confirmLabel="Delete Order"
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) deleteOrder(deleteTarget.id);
          setDeleteTarget(null);
        }}
      />
    </div>
  );
};
