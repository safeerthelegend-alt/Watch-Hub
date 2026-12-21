import React, { useState } from 'react';
import { Menu, ShoppingBag, X } from 'lucide-react';
import { useChronoStore } from '../../lib/hooks/useChronoStore.tsx';
import { WatchImage } from '../ui/WatchImage.tsx';

interface StoreHeaderProps {
  onOpenCart: () => void;
}

export const StoreHeader: React.FC<StoreHeaderProps> = ({ onOpenCart }) => {
  const { settings, homepage, pages, cartCount, currentPath, navigate } = useChronoStore();
  const [bannerDismissed, setBannerDismissed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const visibleNavLinks = pages.navLinks.filter((link) => link.visible).slice(0, 5);
  const showAnnouncement =
    !bannerDismissed &&
    (settings.announcementBarEnabled || homepage.showAnnouncementBar) &&
    Boolean(settings.announcementBarText || homepage.announcementText);

  const announcementMessage = settings.announcementBarText || homepage.announcementText;

  return (
    <div className="sticky top-0 z-40">
      {showAnnouncement && (
        <div className="flex h-9 items-center justify-between bg-[#1A1A1A] px-4 text-[11px] tracking-[0.06em] text-[#EDEAE2] sm:px-8">
          <span className="mx-auto truncate pr-4">{announcementMessage}</span>
          <button
            type="button"
            onClick={() => setBannerDismissed(true)}
            className="shrink-0 text-[#A8A298] transition-colors hover:text-[#FAF9F6]"
            aria-label="Dismiss announcement"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      <header className="border-b border-[#1A1A1A]/10 bg-[#FAF9F6]/95 backdrop-blur-md">
        <div className="mx-auto flex h-18 max-w-7xl items-center justify-between gap-8 px-4 sm:px-8">
          {/* Zone 1: Brand wordmark */}
          <button
            type="button"
            onClick={() => {
              navigate('/');
              setMobileMenuOpen(false);
            }}
            className="flex shrink-0 items-center gap-2.5 whitespace-nowrap text-left focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#9A7B3E]"
          >
            {settings.logoImage ? (
              <span className="h-7 w-7 overflow-hidden">
                <WatchImage
                  src={settings.logoImage}
                  alt={settings.siteName}
                  className="h-full w-full object-contain"
                />
              </span>
            ) : null}
            <span className="font-display text-2xl font-medium tracking-[0.18em] text-[#1A1A1A]">
              {settings.siteName}
            </span>
          </button>

          {/* Zone 2: Refined single-line links */}
          <nav className="hidden items-center gap-8 md:flex" aria-label="Main navigation">
            {visibleNavLinks.map((link) => {
              const isActive =
                currentPath === link.path ||
                (link.path === '/admin/login' && currentPath.startsWith('/admin'));
              return (
                <button
                  key={link.id}
                  type="button"
                  onClick={() => navigate(link.path)}
                  className={`shrink-0 whitespace-nowrap border-b py-1 text-xs font-medium tracking-[0.08em] transition-colors ${
                    isActive
                      ? 'border-[#9A7B3E] text-[#1A1A1A]'
                      : 'border-transparent text-[#6B665E] hover:text-[#1A1A1A]'
                  }`}
                >
                  {link.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Primary action */}
          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={onOpenCart}
              className="inline-flex h-10 shrink-0 items-center gap-2 whitespace-nowrap border border-[#1A1A1A]/20 bg-transparent px-4 text-xs font-medium tracking-[0.04em] text-[#1A1A1A] transition-colors hover:border-[#1A1A1A] hover:bg-[#1A1A1A] hover:text-[#FAF9F6]"
            >
              <ShoppingBag className="h-3.5 w-3.5" strokeWidth={1.6} />
              <span>Bag</span>
              <span className="tabular-nums opacity-75">({cartCount})</span>
            </button>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="inline-flex h-10 w-10 items-center justify-center border border-[#1A1A1A]/15 text-[#1A1A1A] md:hidden"
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <nav
            className="border-t border-[#1A1A1A]/10 bg-[#FAF9F6] px-4 py-4 md:hidden"
            aria-label="Mobile navigation"
          >
            <div className="flex flex-col gap-1">
              {visibleNavLinks.map((link) => (
                <button
                  key={link.id}
                  type="button"
                  onClick={() => {
                    navigate(link.path);
                    setMobileMenuOpen(false);
                  }}
                  className="px-3 py-2.5 text-left text-sm font-medium text-[#1A1A1A] transition-colors hover:bg-[#EDEAE2] hover:text-[#9A7B3E]"
                >
                  {link.label}
                </button>
              ))}
            </div>
          </nav>
        )}
      </header>
    </div>
  );
};
