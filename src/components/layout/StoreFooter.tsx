import React from 'react';
import { useChronoStore } from '../../lib/hooks/useChronoStore.tsx';
import { formatWhatsAppPhone, sanitizeExternalUrl } from '../../lib/utils/format.ts';

export const StoreFooter: React.FC = () => {
  const { settings, pages, categories, navigate } = useChronoStore();
  const visibleCategories = categories.filter((c) => c.visible).slice(0, 5);
  const waHref = `https://wa.me/${formatWhatsAppPhone(settings.whatsappNumber)}`;

  return (
    <footer className="border-t border-[#1A1A1A]/10 bg-[#EDEAE2] text-[#6B665E]">
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-12 px-4 py-16 sm:grid-cols-2 sm:px-8 lg:grid-cols-4">
        <div className="space-y-4">
          <button
            type="button"
            onClick={() => navigate('/')}
            className="font-display text-2xl font-medium tracking-[0.18em] text-[#1A1A1A]"
          >
            {settings.siteName}
          </button>
          <p className="max-w-xs text-sm leading-relaxed text-[#57534C]">
            {pages.footerTagline}
          </p>
          <div className="pt-1 text-xs">
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              className="border-b border-[#9A7B3E]/50 pb-0.5 font-medium text-[#7E632E] transition-colors hover:border-[#1A1A1A] hover:text-[#1A1A1A]"
            >
              WhatsApp Concierge · {settings.whatsappNumber}
            </a>
          </div>
        </div>

        <div className="space-y-3">
          <h3 className="text-xs font-semibold tracking-[0.1em] text-[#1A1A1A]">
            Collections
          </h3>
          <ul className="space-y-2.5 text-sm">
            <li>
              <button
                type="button"
                onClick={() => navigate('/shop')}
                className="transition-colors hover:text-[#1A1A1A]"
              >
                All Timepieces
              </button>
            </li>
            {visibleCategories.map((cat) => (
              <li key={cat.id}>
                <button
                  type="button"
                  onClick={() => navigate(`/shop?category=${encodeURIComponent(cat.slug)}`)}
                  className="transition-colors hover:text-[#1A1A1A]"
                >
                  {cat.name}
                </button>
              </li>
            ))}
          </ul>
        </div>

        <div className="space-y-3">
          <h3 className="text-xs font-semibold tracking-[0.1em] text-[#1A1A1A]">
            The Maison
          </h3>
          <ul className="space-y-2.5 text-sm">
            <li>
              <button
                type="button"
                onClick={() => navigate('/pages/about')}
                className="transition-colors hover:text-[#1A1A1A]"
              >
                About Us
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => navigate('/pages/contact')}
                className="transition-colors hover:text-[#1A1A1A]"
              >
                Contact Concierge
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => navigate('/pages/faq')}
                className="transition-colors hover:text-[#1A1A1A]"
              >
                Frequently Asked Questions
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => navigate('/pages/privacy')}
                className="transition-colors hover:text-[#1A1A1A]"
              >
                Privacy Policy
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => navigate('/pages/terms')}
                className="transition-colors hover:text-[#1A1A1A]"
              >
                Terms & Conditions
              </button>
            </li>
          </ul>
        </div>

        <div className="space-y-3">
          <h3 className="text-xs font-semibold tracking-[0.1em] text-[#1A1A1A]">
            Concierge
          </h3>
          <div className="space-y-1.5 text-sm text-[#57534C]">
            <p>{settings.contactEmail}</p>
            <p className="tabular-nums">{settings.contactPhone}</p>
            <p className="pt-2 text-xs leading-relaxed text-[#6B665E]">
              {settings.shippingInfo}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-4 pt-2 text-xs font-medium text-[#1A1A1A]">
            {settings.socialLinks.instagram && (
              <a
                href={sanitizeExternalUrl(settings.socialLinks.instagram)}
                target="_blank"
                rel="noopener noreferrer"
                className="transition-colors hover:text-[#9A7B3E]"
              >
                Instagram
              </a>
            )}
            {settings.socialLinks.facebook && (
              <a
                href={sanitizeExternalUrl(settings.socialLinks.facebook)}
                target="_blank"
                rel="noopener noreferrer"
                className="transition-colors hover:text-[#9A7B3E]"
              >
                Facebook
              </a>
            )}
            {settings.socialLinks.twitter && (
              <a
                href={sanitizeExternalUrl(settings.socialLinks.twitter)}
                target="_blank"
                rel="noopener noreferrer"
                className="transition-colors hover:text-[#9A7B3E]"
              >
                X
              </a>
            )}
            {settings.socialLinks.youtube && (
              <a
                href={sanitizeExternalUrl(settings.socialLinks.youtube)}
                target="_blank"
                rel="noopener noreferrer"
                className="transition-colors hover:text-[#9A7B3E]"
              >
                YouTube
              </a>
            )}
          </div>
        </div>
      </div>

      <div className="border-t border-[#1A1A1A]/10">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-4 py-6 text-xs sm:flex-row sm:px-8">
          <p>{pages.footerCopyright}</p>
          <button
            type="button"
            onClick={() => navigate('/admin/login')}
            className="text-[#6B665E] transition-colors hover:text-[#1A1A1A]"
          >
            Admin Console
          </button>
        </div>
      </div>
    </footer>
  );
};
