import React, { useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  FileText,
  FolderTree,
  Home,
  Image as ImageIcon,
  LayoutDashboard,
  LogOut,
  Menu,
  Settings,
  ShoppingCart,
  Ticket,
  UserCircle,
  Users,
  Watch,
  X,
} from 'lucide-react';
import { useChronoStore } from '../../lib/hooks/useChronoStore.tsx';
import type { AdminSection } from '../../types/chrono.ts';

interface AdminLayoutProps {
  activeSection: AdminSection;
  onSelectSection: (section: AdminSection) => void;
  children: React.ReactNode;
}

const NAV_ITEMS: Array<{
  id: AdminSection;
  label: string;
  path: string;
  icon: React.FC<{ className?: string }>;
}> = [
  { id: 'dashboard', label: 'Dashboard', path: '/admin/dashboard', icon: LayoutDashboard },
  { id: 'products', label: 'Products', path: '/admin/products', icon: Watch },
  { id: 'categories', label: 'Categories', path: '/admin/categories', icon: FolderTree },
  { id: 'orders', label: 'Orders', path: '/admin/orders', icon: ShoppingCart },
  { id: 'customers', label: 'Customers', path: '/admin/customers', icon: Users },
  { id: 'homepage', label: 'Homepage Editor', path: '/admin/homepage', icon: Home },
  { id: 'pages', label: 'Website Pages', path: '/admin/pages', icon: FileText },
  { id: 'coupons', label: 'Coupons', path: '/admin/coupons', icon: Ticket },
  { id: 'media', label: 'Media Library', path: '/admin/media', icon: ImageIcon },
  { id: 'settings', label: 'Website Settings', path: '/admin/settings', icon: Settings },
  { id: 'profile', label: 'Admin Profile', path: '/admin/profile', icon: UserCircle },
];

export const AdminLayout: React.FC<AdminLayoutProps> = ({
  activeSection,
  onSelectSection,
  children,
}) => {
  const { settings, adminSession, orders, logoutAdmin, navigate } = useChronoStore();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const pendingCount = orders.filter((o) => o.status === 'Pending').length;
  const activeLabel = NAV_ITEMS.find((n) => n.id === activeSection)?.label ?? 'Dashboard';

  const handleNavClick = (section: AdminSection, path: string) => {
    onSelectSection(section);
    navigate(path);
    setMobileOpen(false);
  };

  const renderSidebarContent = (isMobile = false) => (
    <div className="flex h-full flex-col bg-[#0D0D10]">
      <div className="flex h-16 items-center justify-between border-b border-white/[0.08] px-4">
        {(!collapsed || isMobile) && (
          <button
            type="button"
            onClick={() => handleNavClick('dashboard', '/admin/dashboard')}
            className="truncate font-display text-xl font-semibold tracking-[0.12em] text-[#C9A84C]"
          >
            {settings.siteName}
          </button>
        )}
        {!isMobile && (
          <button
            type="button"
            onClick={() => setCollapsed((v) => !v)}
            className="mx-auto rounded-md p-1.5 text-[#A19B90] transition-colors hover:bg-white/5 hover:text-[#F5F2EB]"
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
          </button>
        )}
        {isMobile && (
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="rounded-md p-1.5 text-[#A19B90] hover:text-[#F5F2EB]"
            aria-label="Close sidebar"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      <nav className="flex-1 space-y-0.5 overflow-y-auto px-2 py-4" aria-label="Admin navigation">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = activeSection === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleNavClick(item.id, item.path)}
              title={collapsed && !isMobile ? item.label : undefined}
              className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-xs font-medium transition-colors ${
                active
                  ? 'bg-[#C9A84C]/12 text-[#C9A84C]'
                  : 'text-[#A19B90] hover:bg-white/[0.04] hover:text-[#F5F2EB]'
              } ${collapsed && !isMobile ? 'justify-center px-0' : ''}`}
            >
              <Icon className="h-4 w-4 shrink-0" />
              {(!collapsed || isMobile) && (
                <>
                  <span className="flex-1 truncate text-left whitespace-nowrap">{item.label}</span>
                  {item.id === 'orders' && pendingCount > 0 && (
                    <span className="font-mono text-[11px] tabular-nums text-[#C9A84C]">
                      {pendingCount}
                    </span>
                  )}
                </>
              )}
            </button>
          );
        })}
      </nav>

      <div className="border-t border-white/[0.08] p-2">
        <button
          type="button"
          onClick={logoutAdmin}
          title={collapsed && !isMobile ? 'Logout' : undefined}
          className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-xs font-medium text-[#A19B90] transition-colors hover:bg-red-500/10 hover:text-red-300 ${
            collapsed && !isMobile ? 'justify-center px-0' : ''
          }`}
        >
          <LogOut className="h-4 w-4 shrink-0" />
          {(!collapsed || isMobile) && <span>Logout</span>}
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[#08080A] text-[#F5F2EB]">
      {/* Desktop Sidebar */}
      <aside
        className={`hidden shrink-0 border-r border-white/[0.08] transition-all duration-200 lg:block ${
          collapsed ? 'w-[68px]' : 'w-60'
        }`}
      >
        <div className="sticky top-0 h-screen">{renderSidebarContent(false)}</div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="w-64 border-r border-white/10 shadow-2xl">
            {renderSidebarContent(true)}
          </div>
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="flex-1 bg-black/70"
            aria-label="Close navigation backdrop"
          />
        </div>
      )}

      {/* Main Column */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-white/[0.08] bg-[#08080A]/95 px-4 backdrop-blur-md sm:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="rounded-lg border border-white/10 p-2 text-[#F5F2EB] lg:hidden"
              aria-label="Open menu"
            >
              <Menu className="h-4 w-4" />
            </button>
            <div className="truncate text-xs text-[#A19B90]">
              <span>Admin</span>
              <span aria-hidden="true" className="mx-2">/</span>
              <span className="font-medium text-[#F5F2EB]">{activeLabel}</span>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => navigate('/')}
              className="inline-flex h-9 items-center gap-1.5 whitespace-nowrap rounded-lg border border-white/15 px-3 text-xs font-medium text-[#F5F2EB] transition-colors hover:border-[#C9A84C] hover:text-[#C9A84C]"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">View Storefront</span>
            </button>
            <button
              type="button"
              onClick={() => handleNavClick('profile', '/admin/profile')}
              className="hidden text-right sm:block"
            >
              <p className="text-xs font-medium leading-none text-[#F5F2EB]">
                {adminSession?.name ?? 'Admin'}
              </p>
              <p className="mt-1 text-[11px] leading-none text-[#A19B90]">
                {adminSession?.email}
              </p>
            </button>
          </div>
        </header>

        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-8">
          {children}
        </main>
      </div>
    </div>
  );
};
