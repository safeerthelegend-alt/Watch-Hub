import React, { useEffect, useState } from 'react';
import { Save } from 'lucide-react';
import { useChronoStore } from '../../lib/hooks/useChronoStore.tsx';
import { ImagePicker } from '../ui/ImagePicker.tsx';
import { WatchImage } from '../ui/WatchImage.tsx';

export const AdminHomepage: React.FC = () => {
  const { homepage, products, updateHomepage, updateProduct, updateSettings } =
    useChronoStore();
  const [draft, setDraft] = useState(homepage);

  useEffect(() => {
    setDraft(homepage);
  }, [homepage]);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateHomepage(draft);
    updateSettings({
      announcementBarEnabled: draft.showAnnouncementBar,
      announcementBarText: draft.announcementText,
    });
  };

  return (
    <form onSubmit={handleSave} className="space-y-8">
      <div className="flex flex-col justify-between gap-4 border-b border-white/[0.08] pb-5 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-display text-3xl font-medium text-[#F5F2EB] sm:text-4xl">
            Homepage Editor
          </h1>
          <p className="mt-1 text-xs text-[#A19B90]">
            Update hero messaging, banners, sections, and curated watch placements without editing code.
          </p>
        </div>
        <button
          type="submit"
          className="inline-flex h-10 items-center gap-2 whitespace-nowrap bg-[#C9A84C] px-5 text-xs font-semibold text-[#0A0A0B] hover:bg-[#DFC26F]"
        >
          <Save className="h-3.5 w-3.5" />
          Save Homepage
        </button>
      </div>

      {/* Hero Section */}
      <div className="space-y-4 border border-white/[0.08] bg-[#111114] p-6">
        <h2 className="font-display text-2xl text-[#F5F2EB]">Hero Section</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs text-[#A19B90]">Kicker Line</label>
            <input
              type="text"
              value={draft.heroKicker}
              onChange={(e) => setDraft({ ...draft, heroKicker: e.target.value })}
              className="h-10 w-full border border-white/15 bg-[#0A0A0B] px-3 text-sm text-[#F5F2EB]"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs text-[#A19B90]">Hero Heading</label>
            <input
              type="text"
              value={draft.heroTitle}
              onChange={(e) => setDraft({ ...draft, heroTitle: e.target.value })}
              className="h-10 w-full border border-white/15 bg-[#0A0A0B] px-3 text-sm text-[#F5F2EB]"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs text-[#A19B90]">Hero Subtitle</label>
            <textarea
              rows={2}
              value={draft.heroSubtitle}
              onChange={(e) => setDraft({ ...draft, heroSubtitle: e.target.value })}
              className="w-full border border-white/15 bg-[#0A0A0B] px-3 py-2 text-sm text-[#F5F2EB]"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs text-[#A19B90]">Primary Button Label</label>
            <input
              type="text"
              value={draft.heroPrimaryCtaLabel}
              onChange={(e) => setDraft({ ...draft, heroPrimaryCtaLabel: e.target.value })}
              className="h-10 w-full border border-white/15 bg-[#0A0A0B] px-3 text-sm text-[#F5F2EB]"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs text-[#A19B90]">Primary Button Link</label>
            <input
              type="text"
              value={draft.heroPrimaryCtaLink}
              onChange={(e) => setDraft({ ...draft, heroPrimaryCtaLink: e.target.value })}
              className="h-10 w-full border border-white/15 bg-[#0A0A0B] px-3 text-sm text-[#F5F2EB]"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs text-[#A19B90]">Secondary Button Label</label>
            <input
              type="text"
              value={draft.heroSecondaryCtaLabel}
              onChange={(e) => setDraft({ ...draft, heroSecondaryCtaLabel: e.target.value })}
              className="h-10 w-full border border-white/15 bg-[#0A0A0B] px-3 text-sm text-[#F5F2EB]"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs text-[#A19B90]">Secondary Button Link</label>
            <input
              type="text"
              value={draft.heroSecondaryCtaLink}
              onChange={(e) => setDraft({ ...draft, heroSecondaryCtaLink: e.target.value })}
              className="h-10 w-full border border-white/15 bg-[#0A0A0B] px-3 text-sm text-[#F5F2EB]"
            />
          </div>
        </div>
        <ImagePicker
          label="Hero Background Image"
          value={draft.heroImage}
          folder="Homepage"
          onChange={(url) => setDraft({ ...draft, heroImage: url })}
        />
      </div>

      {/* Announcement Bar */}
      <div className="space-y-4 border border-white/[0.08] bg-[#111114] p-6">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-2xl text-[#F5F2EB]">Announcement Bar</h2>
          <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-[#D5CFC2]">
            <input
              type="checkbox"
              checked={draft.showAnnouncementBar}
              onChange={(e) =>
                setDraft({ ...draft, showAnnouncementBar: e.target.checked })
              }
              className="h-4 w-4 accent-[#C9A84C]"
            />
            Visible
          </label>
        </div>
        <input
          type="text"
          value={draft.announcementText}
          onChange={(e) => setDraft({ ...draft, announcementText: e.target.value })}
          className="h-10 w-full border border-white/15 bg-[#0A0A0B] px-3 text-sm text-[#F5F2EB]"
        />
      </div>

      {/* Promotional Banner */}
      <div className="space-y-4 border border-white/[0.08] bg-[#111114] p-6">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-2xl text-[#F5F2EB]">Promotional Banner</h2>
          <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-[#D5CFC2]">
            <input
              type="checkbox"
              checked={draft.showPromoBanner && draft.promoBanner.active}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  showPromoBanner: e.target.checked,
                  promoBanner: { ...draft.promoBanner, active: e.target.checked },
                })
              }
              className="h-4 w-4 accent-[#C9A84C]"
            />
            Active
          </label>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs text-[#A19B90]">Banner Title</label>
            <input
              type="text"
              value={draft.promoBanner.title}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  promoBanner: { ...draft.promoBanner, title: e.target.value },
                })
              }
              className="h-10 w-full border border-white/15 bg-[#0A0A0B] px-3 text-sm text-[#F5F2EB]"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs text-[#A19B90]">Banner Subtitle</label>
            <textarea
              rows={2}
              value={draft.promoBanner.subtitle}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  promoBanner: { ...draft.promoBanner, subtitle: e.target.value },
                })
              }
              className="w-full border border-white/15 bg-[#0A0A0B] px-3 py-2 text-sm text-[#F5F2EB]"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs text-[#A19B90]">CTA Label</label>
            <input
              type="text"
              value={draft.promoBanner.ctaLabel}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  promoBanner: { ...draft.promoBanner, ctaLabel: e.target.value },
                })
              }
              className="h-10 w-full border border-white/15 bg-[#0A0A0B] px-3 text-sm text-[#F5F2EB]"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs text-[#A19B90]">CTA Link</label>
            <input
              type="text"
              value={draft.promoBanner.ctaLink}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  promoBanner: { ...draft.promoBanner, ctaLink: e.target.value },
                })
              }
              className="h-10 w-full border border-white/15 bg-[#0A0A0B] px-3 text-sm text-[#F5F2EB]"
            />
          </div>
        </div>
        <ImagePicker
          label="Banner Image"
          value={draft.promoBanner.image}
          folder="Homepage"
          onChange={(url) =>
            setDraft({ ...draft, promoBanner: { ...draft.promoBanner, image: url } })
          }
        />
      </div>

      {/* Section Toggles & Craftsmanship */}
      <div className="space-y-4 border border-white/[0.08] bg-[#111114] p-6">
        <h2 className="font-display text-2xl text-[#F5F2EB]">Homepage Sections</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {[
            {
              flag: 'showFeaturedSection' as const,
              titleKey: 'featuredTitle' as const,
              label: 'Featured Timepieces',
            },
            {
              flag: 'showNewArrivalsSection' as const,
              titleKey: 'newArrivalsTitle' as const,
              label: 'New Arrivals',
            },
            {
              flag: 'showBestSellersSection' as const,
              titleKey: 'bestSellersTitle' as const,
              label: 'Best Sellers',
            },
            {
              flag: 'showCraftsmanshipSection' as const,
              titleKey: 'craftsmanshipTitle' as const,
              label: 'Craftsmanship Story',
            },
          ].map((sec) => (
            <div key={sec.flag} className="space-y-2 border border-white/[0.06] bg-[#0A0A0B] p-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-[#F5F2EB]">{sec.label}</span>
                <input
                  type="checkbox"
                  checked={draft[sec.flag]}
                  onChange={(e) => setDraft({ ...draft, [sec.flag]: e.target.checked })}
                  className="h-4 w-4 accent-[#C9A84C]"
                />
              </div>
              <input
                type="text"
                value={draft[sec.titleKey]}
                onChange={(e) => setDraft({ ...draft, [sec.titleKey]: e.target.value })}
                className="h-9 w-full border border-white/15 bg-[#111114] px-2.5 text-xs text-[#F5F2EB]"
              />
            </div>
          ))}
        </div>
        <div>
          <label className="mb-1 block text-xs text-[#A19B90]">Craftsmanship Body Text</label>
          <textarea
            rows={3}
            value={draft.craftsmanshipBody}
            onChange={(e) => setDraft({ ...draft, craftsmanshipBody: e.target.value })}
            className="w-full border border-white/15 bg-[#0A0A0B] px-3 py-2 text-sm text-[#F5F2EB]"
          />
        </div>
        <ImagePicker
          label="Craftsmanship Image"
          value={draft.craftsmanshipImage}
          folder="Homepage"
          onChange={(url) => setDraft({ ...draft, craftsmanshipImage: url })}
        />
      </div>

      {/* Curate Products Live */}
      <div className="space-y-4 border border-white/[0.08] bg-[#111114] p-6">
        <div>
          <h2 className="font-display text-2xl text-[#F5F2EB]">Curated Homepage Products</h2>
          <p className="text-xs text-[#A19B90]">
            Toggle placement badges live across Featured, New Arrivals, and Best Sellers.
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[560px] text-left text-xs">
            <thead>
              <tr className="border-b border-white/[0.08] text-[#A19B90]">
                <th className="py-2 font-medium">Product</th>
                <th className="py-2 text-center font-medium">Featured</th>
                <th className="py-2 text-center font-medium">New Arrival</th>
                <th className="py-2 text-center font-medium">Best Seller</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.05]">
              {products.map((prod) => (
                <tr key={prod.id}>
                  <td className="py-2.5">
                    <div className="flex items-center gap-3">
                      <div className="h-9 w-11 shrink-0 overflow-hidden border border-white/10">
                        <WatchImage src={prod.images[0] ?? ''} alt={prod.name} />
                      </div>
                      <span className="text-[#F5F2EB]">{prod.name}</span>
                    </div>
                  </td>
                  <td className="py-2.5 text-center">
                    <input
                      type="checkbox"
                      checked={prod.featured}
                      onChange={(e) =>
                        updateProduct(prod.id, { featured: e.target.checked })
                      }
                      className="h-4 w-4 accent-[#C9A84C]"
                    />
                  </td>
                  <td className="py-2.5 text-center">
                    <input
                      type="checkbox"
                      checked={prod.isNewArrival}
                      onChange={(e) =>
                        updateProduct(prod.id, { isNewArrival: e.target.checked })
                      }
                      className="h-4 w-4 accent-[#C9A84C]"
                    />
                  </td>
                  <td className="py-2.5 text-center">
                    <input
                      type="checkbox"
                      checked={prod.isBestSeller}
                      onChange={(e) =>
                        updateProduct(prod.id, { isBestSeller: e.target.checked })
                      }
                      className="h-4 w-4 accent-[#C9A84C]"
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </form>
  );
};
