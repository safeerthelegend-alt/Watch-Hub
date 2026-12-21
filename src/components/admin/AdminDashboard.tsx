import React, { useMemo } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ArrowUpRight, Plus, Settings, ShoppingCart, Watch } from 'lucide-react';
import { useChronoStore } from '../../lib/hooks/useChronoStore.tsx';
import { formatDate, formatPrice, getEffectivePrice } from '../../lib/utils/format.ts';
import type { AdminSection } from '../../types/chrono.ts';
import { WatchImage } from '../ui/WatchImage.tsx';

interface AdminDashboardProps {
  onNavigateSection: (section: AdminSection, path: string) => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ onNavigateSection }) => {
  const { products, categories, orders, customers, settings } = useChronoStore();

  const stats = useMemo(() => {
    const pendingOrders = orders.filter((o) => o.status === 'Pending').length;
    const completedOrders = orders.filter((o) => o.status === 'Delivered').length;
    const revenue = orders
      .filter((o) => o.status !== 'Cancelled')
      .reduce((sum, o) => sum + o.totalAmount, 0);
    const paidRevenue = orders
      .filter((o) => o.paymentStatus === 'Paid' && o.status !== 'Cancelled')
      .reduce((sum, o) => sum + o.totalAmount, 0);
    return {
      totalProducts: products.length,
      totalCategories: categories.length,
      totalOrders: orders.length,
      totalCustomers: customers.length,
      pendingOrders,
      completedOrders,
      revenue,
      paidRevenue,
    };
  }, [products, categories, orders, customers]);

  const monthlyData = useMemo(() => {
    const map = new Map<string, { month: string; revenue: number; orders: number; sortKey: number }>();
    const now = new Date();
    for (let i = 5; i >= 0; i -= 1) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      const label = d.toLocaleDateString('en-US', { month: 'short' });
      map.set(key, { month: label, revenue: 0, orders: 0, sortKey: d.getTime() });
    }
    orders.forEach((ord) => {
      if (ord.status === 'Cancelled') return;
      const d = new Date(ord.createdAt);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      const bucket = map.get(key);
      if (bucket) {
        bucket.revenue += ord.totalAmount;
        bucket.orders += 1;
      }
    });
    return Array.from(map.values()).sort((a, b) => a.sortKey - b.sortKey);
  }, [orders]);

  const statusBreakdown = useMemo(() => {
    const statuses: Array<{ label: string; count: number }> = [
      'Pending',
      'Confirmed',
      'Processing',
      'Shipped',
      'Delivered',
      'Cancelled',
    ].map((label) => ({
      label,
      count: orders.filter((o) => o.status === label).length,
    }));
    return statuses;
  }, [orders]);

  const recentOrders = useMemo(() => orders.slice(0, 5), [orders]);
  const latestProducts = useMemo(
    () => [...products].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 5),
    [products],
  );

  return (
    <div className="space-y-8">
      {/* Header + Quick Actions */}
      <div className="flex flex-col justify-between gap-4 border-b border-white/[0.08] pb-6 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-display text-3xl font-medium text-[#F5F2EB] sm:text-4xl">
            Store Overview
          </h1>
          <p className="mt-1 text-xs text-[#A19B90]">
            Live metrics calculated directly from LocalStorage catalog and order records.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => onNavigateSection('products', '/admin/products')}
            className="inline-flex h-9 items-center gap-1.5 whitespace-nowrap bg-[#C9A84C] px-3.5 text-xs font-semibold text-[#0A0A0B] transition-colors hover:bg-[#DFC26F]"
          >
            <Plus className="h-3.5 w-3.5" />
            Manage Products
          </button>
          <button
            type="button"
            onClick={() => onNavigateSection('orders', '/admin/orders')}
            className="inline-flex h-9 items-center gap-1.5 whitespace-nowrap border border-white/15 px-3.5 text-xs font-medium text-[#F5F2EB] transition-colors hover:border-[#C9A84C] hover:text-[#C9A84C]"
          >
            <ShoppingCart className="h-3.5 w-3.5" />
            View Orders
          </button>
          <button
            type="button"
            onClick={() => onNavigateSection('settings', '/admin/settings')}
            className="inline-flex h-9 items-center gap-1.5 whitespace-nowrap border border-white/15 px-3.5 text-xs font-medium text-[#F5F2EB] transition-colors hover:border-[#C9A84C] hover:text-[#C9A84C]"
          >
            <Settings className="h-3.5 w-3.5" />
            Settings
          </button>
        </div>
      </div>

      {/* Primary KPI Grid */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="border border-white/[0.08] bg-[#111114] p-5">
          <p className="text-xs text-[#A19B90]">Total Revenue</p>
          <p className="mt-2 font-mono text-2xl font-medium tabular-nums text-[#C9A84C]">
            {formatPrice(stats.revenue, settings)}
          </p>
          <p className="mt-1 text-[11px] tabular-nums text-[#A19B90]">
            Paid: {formatPrice(stats.paidRevenue, settings)}
          </p>
        </div>

        <div className="border border-white/[0.08] bg-[#111114] p-5">
          <p className="text-xs text-[#A19B90]">Total Orders</p>
          <p className="mt-2 font-mono text-2xl font-medium tabular-nums text-[#F5F2EB]">
            {stats.totalOrders}
          </p>
          <p className="mt-1 text-[11px] tabular-nums text-[#A19B90]">
            {stats.pendingOrders} pending · {stats.completedOrders} delivered
          </p>
        </div>

        <div className="border border-white/[0.08] bg-[#111114] p-5">
          <p className="text-xs text-[#A19B90]">Products & Categories</p>
          <p className="mt-2 font-mono text-2xl font-medium tabular-nums text-[#F5F2EB]">
            {stats.totalProducts}
          </p>
          <p className="mt-1 text-[11px] tabular-nums text-[#A19B90]">
            Across {stats.totalCategories} categories
          </p>
        </div>

        <div className="border border-white/[0.08] bg-[#111114] p-5">
          <p className="text-xs text-[#A19B90]">Total Customers</p>
          <p className="mt-2 font-mono text-2xl font-medium tabular-nums text-[#F5F2EB]">
            {stats.totalCustomers}
          </p>
          <p className="mt-1 text-[11px] text-[#A19B90]">Active local profiles</p>
        </div>
      </div>

      {/* Chart + Order Status Summary */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="border border-white/[0.08] bg-[#111114] p-6 lg:col-span-8">
          <div className="mb-5 flex items-baseline justify-between">
            <div>
              <h2 className="font-display text-2xl font-medium text-[#F5F2EB]">
                Monthly Revenue
              </h2>
              <p className="text-xs text-[#A19B90]">Non-cancelled order value over the last 6 months</p>
            </div>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlyData} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                <CartesianGrid stroke="rgba(255,255,255,0.06)" vertical={false} />
                <XAxis
                  dataKey="month"
                  stroke="#A19B90"
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis
                  stroke="#A19B90"
                  fontSize={11}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(v) => `${settings.currencySymbol}${Math.round(v / 1000)}k`}
                />
                <Tooltip
                  cursor={{ fill: 'rgba(201,168,76,0.08)' }}
                  contentStyle={{
                    backgroundColor: '#17171C',
                    border: '1px solid rgba(255,255,255,0.12)',
                    borderRadius: 6,
                    fontSize: 12,
                    color: '#F5F2EB',
                  }}
                  formatter={(value: unknown) => [
                    formatPrice(Number(value) || 0, settings),
                    'Revenue',
                  ]}
                />
                <Bar dataKey="revenue" fill="#C9A84C" radius={[3, 3, 0, 0]} maxBarSize={44} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="border border-white/[0.08] bg-[#111114] p-6 lg:col-span-4">
          <h2 className="font-display text-2xl font-medium text-[#F5F2EB]">
            Order Pipeline
          </h2>
          <p className="mt-0.5 text-xs text-[#A19B90]">Breakdown by current status</p>
          <div className="mt-6 space-y-4">
            {statusBreakdown.map((item) => {
              const pct = stats.totalOrders > 0 ? (item.count / stats.totalOrders) * 100 : 0;
              return (
                <div key={item.label} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-[#D5CFC2]">{item.label}</span>
                    <span className="font-mono tabular-nums text-[#F5F2EB]">{item.count}</span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden bg-white/[0.06]">
                    <div
                      className="h-full bg-[#C9A84C] transition-all duration-300"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Recent Orders + Latest Products */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="border border-white/[0.08] bg-[#111114] p-6 lg:col-span-7">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-display text-2xl font-medium text-[#F5F2EB]">Recent Orders</h2>
            <button
              type="button"
              onClick={() => onNavigateSection('orders', '/admin/orders')}
              className="inline-flex items-center gap-1 text-xs text-[#C9A84C] hover:text-[#DFC26F]"
            >
              All orders
              <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[480px] text-left text-xs">
              <thead>
                <tr className="border-b border-white/[0.08] text-[#A19B90]">
                  <th className="py-2.5 font-medium">Order</th>
                  <th className="py-2.5 font-medium">Customer</th>
                  <th className="py-2.5 font-medium">Status</th>
                  <th className="py-2.5 font-medium">Payment</th>
                  <th className="py-2.5 text-right font-medium">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.05]">
                {recentOrders.map((ord) => (
                  <tr key={ord.id} className="hover:bg-white/[0.02]">
                    <td className="py-3">
                      <p className="font-mono text-[#F5F2EB]">{ord.orderNumber}</p>
                      <p className="text-[11px] text-[#A19B90]">{formatDate(ord.createdAt)}</p>
                    </td>
                    <td className="py-3 text-[#D5CFC2]">{ord.customer.name}</td>
                    <td className="py-3 text-[#F5F2EB]">{ord.status}</td>
                    <td
                      className={`py-3 ${
                        ord.paymentStatus === 'Paid'
                          ? 'text-emerald-400'
                          : ord.paymentStatus === 'Refunded'
                            ? 'text-red-400'
                            : 'text-amber-400'
                      }`}
                    >
                      {ord.paymentStatus}
                    </td>
                    <td className="py-3 text-right font-mono tabular-nums text-[#F5F2EB]">
                      {formatPrice(ord.totalAmount, settings)}
                    </td>
                  </tr>
                ))}
                {recentOrders.length === 0 && (
                  <tr>
                    <td colSpan={5} className="py-8 text-center text-[#A19B90]">
                      No orders recorded yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="border border-white/[0.08] bg-[#111114] p-6 lg:col-span-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-display text-2xl font-medium text-[#F5F2EB]">Latest Products</h2>
            <button
              type="button"
              onClick={() => onNavigateSection('products', '/admin/products')}
              className="inline-flex items-center gap-1 text-xs text-[#C9A84C] hover:text-[#DFC26F]"
            >
              Manage
              <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
          </div>
          <div className="divide-y divide-white/[0.06]">
            {latestProducts.map((prod) => (
              <div key={prod.id} className="flex items-center gap-3 py-3">
                <div className="h-12 w-14 shrink-0 overflow-hidden border border-white/10 bg-[#17171C]">
                  <WatchImage src={prod.images[0] ?? ''} alt={prod.name} />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-medium text-[#F5F2EB]">{prod.name}</p>
                  <p className="mt-0.5 text-[11px] text-[#A19B90]">
                    {prod.sku} · {prod.stock} in stock
                  </p>
                </div>
                <p className="shrink-0 font-mono text-xs tabular-nums text-[#C9A84C]">
                  {formatPrice(getEffectivePrice(prod), settings)}
                </p>
              </div>
            ))}
            {latestProducts.length === 0 && (
              <div className="flex flex-col items-center py-8 text-center text-xs text-[#A19B90]">
                <Watch className="mb-2 h-6 w-6 opacity-40" />
                No products added yet.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
