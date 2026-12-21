import React, { useEffect, useState } from 'react';
import { AdminCategories } from './components/admin/AdminCategories.tsx';
import { AdminCoupons } from './components/admin/AdminCoupons.tsx';
import { AdminCustomers } from './components/admin/AdminCustomers.tsx';
import { AdminDashboard } from './components/admin/AdminDashboard.tsx';
import { AdminHomepage } from './components/admin/AdminHomepage.tsx';
import { AdminLayout } from './components/admin/AdminLayout.tsx';
import { AdminLoginView } from './components/admin/AdminLoginView.tsx';
import { AdminMedia } from './components/admin/AdminMedia.tsx';
import { AdminOrders } from './components/admin/AdminOrders.tsx';
import { AdminPages } from './components/admin/AdminPages.tsx';
import { AdminProducts } from './components/admin/AdminProducts.tsx';
import { AdminProfile } from './components/admin/AdminProfile.tsx';
import { AdminSettings } from './components/admin/AdminSettings.tsx';
import { StorefrontView } from './components/store/StorefrontView.tsx';
import { ToastContainer } from './components/ui/ToastContainer.tsx';
import { ChronoProvider, useChronoStore } from './lib/hooks/useChronoStore.tsx';
import type { AdminSection } from './types/chrono.ts';

function pathToSection(pathname: string): AdminSection {
  if (pathname.startsWith('/admin/products')) return 'products';
  if (pathname.startsWith('/admin/categories')) return 'categories';
  if (pathname.startsWith('/admin/orders')) return 'orders';
  if (pathname.startsWith('/admin/customers')) return 'customers';
  if (pathname.startsWith('/admin/homepage')) return 'homepage';
  if (pathname.startsWith('/admin/pages')) return 'pages';
  if (pathname.startsWith('/admin/coupons')) return 'coupons';
  if (pathname.startsWith('/admin/media')) return 'media';
  if (pathname.startsWith('/admin/settings')) return 'settings';
  if (pathname.startsWith('/admin/profile')) return 'profile';
  return 'dashboard';
}

const AppRouter: React.FC = () => {
  const { ready, currentPath, adminSession, navigate } = useChronoStore();
  const [section, setSection] = useState<AdminSection>(() => pathToSection(currentPath));

  const normalized = currentPath.split('?')[0];
  const isAdminRoute = normalized.startsWith('/admin');
  const isLoginRoute = normalized === '/admin/login';

  useEffect(() => {
    if (isAdminRoute && !isLoginRoute) {
      setSection(pathToSection(normalized));
    }
  }, [normalized, isAdminRoute, isLoginRoute]);

  useEffect(() => {
    if (ready && isAdminRoute && !isLoginRoute && !adminSession?.authenticated) {
      navigate('/admin/login');
    }
  }, [ready, isAdminRoute, isLoginRoute, adminSession, navigate]);

  if (!ready) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F6F4EF] text-[#1A1A1A]">
        <span className="font-display text-2xl font-medium tracking-[0.2em]">CHRONO LUXE</span>
      </div>
    );
  }

  if (isLoginRoute) {
    return (
      <>
        <AdminLoginView />
        <ToastContainer />
      </>
    );
  }

  if (isAdminRoute) {
    if (!adminSession?.authenticated) {
      return (
        <>
          <AdminLoginView />
          <ToastContainer />
        </>
      );
    }

    const renderSection = () => {
      switch (section) {
        case 'products':
          return <AdminProducts />;
        case 'categories':
          return <AdminCategories />;
        case 'orders':
          return <AdminOrders />;
        case 'customers':
          return <AdminCustomers />;
        case 'homepage':
          return <AdminHomepage />;
        case 'pages':
          return <AdminPages />;
        case 'coupons':
          return <AdminCoupons />;
        case 'media':
          return <AdminMedia />;
        case 'settings':
          return <AdminSettings />;
        case 'profile':
          return <AdminProfile />;
        case 'dashboard':
        default:
          return (
            <AdminDashboard
              onNavigateSection={(sec, path) => {
                setSection(sec);
                navigate(path);
              }}
            />
          );
      }
    };

    return (
      <>
        <AdminLayout activeSection={section} onSelectSection={setSection}>
          {renderSection()}
        </AdminLayout>
        <ToastContainer />
      </>
    );
  }

  return (
    <>
      <StorefrontView />
      <ToastContainer />
    </>
  );
};

export default function App() {
  return (
    <ChronoProvider>
      <AppRouter />
    </ChronoProvider>
  );
}
