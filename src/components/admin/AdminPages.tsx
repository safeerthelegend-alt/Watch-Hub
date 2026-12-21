import React, { useEffect, useState } from 'react';
import { Plus, Save, Trash2 } from 'lucide-react';
import { useChronoStore } from '../../lib/hooks/useChronoStore.tsx';
import { generateId } from '../../lib/utils/format.ts';

type Tab = 'about' | 'contact' | 'faq' | 'legal' | 'navigation';

export const AdminPages: React.FC = () => {
  const { pages, updatePages } = useChronoStore();
  const [tab, setTab] = useState<Tab>('about');
  const [draft, setDraft] = useState(pages);

  useEffect(() => {
    setDraft(pages);
  }, [pages]);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updatePages(draft);
  };

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <div className="flex flex-col justify-between gap-4 border-b border-white/[0.08] pb-5 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-display text-3xl font-medium text-[#F5F2EB] sm:text-4xl">
            Website Pages & Content
          </h1>
          <p className="mt-1 text-xs text-[#A19B90]">
            Edit About, Contact, FAQ, Legal pages, Navigation Menu, and Footer copy.
          </p>
        </div>
        <button
          type="submit"
          className="inline-flex h-10 items-center gap-2 whitespace-nowrap bg-[#C9A84C] px-5 text-xs font-semibold text-[#0A0A0B] hover:bg-[#DFC26F]"
        >
          <Save className="h-3.5 w-3.5" />
          Save Content
        </button>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-1 border-b border-white/[0.08] pb-2">
        {[
          { id: 'about' as Tab, label: 'About Us' },
          { id: 'contact' as Tab, label: 'Contact' },
          { id: 'faq' as Tab, label: 'FAQ' },
          { id: 'legal' as Tab, label: 'Privacy & Terms' },
          { id: 'navigation' as Tab, label: 'Navigation & Footer' },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`whitespace-nowrap px-4 py-2 text-xs font-medium transition-colors ${
              tab === t.id
                ? 'bg-[#C9A84C] text-[#0A0A0B]'
                : 'text-[#A19B90] hover:bg-white/5 hover:text-[#F5F2EB]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="border border-white/[0.08] bg-[#111114] p-6">
        {tab === 'about' && (
          <div className="space-y-4">
            <div>
              <label className="mb-1 block text-xs text-[#A19B90]">Page Title</label>
              <input
                type="text"
                value={draft.aboutTitle}
                onChange={(e) => setDraft({ ...draft, aboutTitle: e.target.value })}
                className="h-10 w-full border border-white/15 bg-[#0A0A0B] px-3 text-sm text-[#F5F2EB]"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-[#A19B90]">Subtitle</label>
              <input
                type="text"
                value={draft.aboutSubtitle}
                onChange={(e) => setDraft({ ...draft, aboutSubtitle: e.target.value })}
                className="h-10 w-full border border-white/15 bg-[#0A0A0B] px-3 text-sm text-[#F5F2EB]"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-[#A19B90]">Body Content</label>
              <textarea
                rows={7}
                value={draft.aboutBody}
                onChange={(e) => setDraft({ ...draft, aboutBody: e.target.value })}
                className="w-full border border-white/15 bg-[#0A0A0B] px-3 py-2 text-sm text-[#F5F2EB]"
              />
            </div>
          </div>
        )}

        {tab === 'contact' && (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs text-[#A19B90]">Heading</label>
              <input
                type="text"
                value={draft.contactTitle}
                onChange={(e) => setDraft({ ...draft, contactTitle: e.target.value })}
                className="h-10 w-full border border-white/15 bg-[#0A0A0B] px-3 text-sm text-[#F5F2EB]"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs text-[#A19B90]">Subtitle</label>
              <textarea
                rows={2}
                value={draft.contactSubtitle}
                onChange={(e) => setDraft({ ...draft, contactSubtitle: e.target.value })}
                className="w-full border border-white/15 bg-[#0A0A0B] px-3 py-2 text-sm text-[#F5F2EB]"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-[#A19B90]">Salon Address</label>
              <input
                type="text"
                value={draft.contactAddress}
                onChange={(e) => setDraft({ ...draft, contactAddress: e.target.value })}
                className="h-10 w-full border border-white/15 bg-[#0A0A0B] px-3 text-sm text-[#F5F2EB]"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-[#A19B90]">Opening Hours</label>
              <input
                type="text"
                value={draft.contactHours}
                onChange={(e) => setDraft({ ...draft, contactHours: e.target.value })}
                className="h-10 w-full border border-white/15 bg-[#0A0A0B] px-3 text-sm text-[#F5F2EB]"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-[#A19B90]">Contact Email</label>
              <input
                type="email"
                value={draft.contactEmail}
                onChange={(e) => setDraft({ ...draft, contactEmail: e.target.value })}
                className="h-10 w-full border border-white/15 bg-[#0A0A0B] px-3 text-sm text-[#F5F2EB]"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-[#A19B90]">Contact Phone</label>
              <input
                type="text"
                value={draft.contactPhone}
                onChange={(e) => setDraft({ ...draft, contactPhone: e.target.value })}
                className="h-10 w-full border border-white/15 bg-[#0A0A0B] px-3 text-sm text-[#F5F2EB]"
              />
            </div>
          </div>
        )}

        {tab === 'faq' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <label className="text-xs font-medium text-[#F5F2EB]">FAQ Entries</label>
              <button
                type="button"
                onClick={() =>
                  setDraft({
                    ...draft,
                    faqItems: [
                      ...draft.faqItems,
                      { id: generateId('faq'), question: 'New question', answer: '' },
                    ],
                  })
                }
                className="inline-flex items-center gap-1 text-xs text-[#C9A84C]"
              >
                <Plus className="h-3.5 w-3.5" />
                Add Question
              </button>
            </div>
            {draft.faqItems.map((item, idx) => (
              <div
                key={item.id}
                className="space-y-2 border border-white/[0.08] bg-[#0A0A0B] p-4"
              >
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={item.question}
                    onChange={(e) => {
                      const next = [...draft.faqItems];
                      next[idx] = { ...next[idx], question: e.target.value };
                      setDraft({ ...draft, faqItems: next });
                    }}
                    className="h-9 flex-1 border border-white/15 bg-[#111114] px-3 text-xs text-[#F5F2EB]"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setDraft({
                        ...draft,
                        faqItems: draft.faqItems.filter((f) => f.id !== item.id),
                      })
                    }
                    className="p-2 text-[#A19B90] hover:text-red-400"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
                <textarea
                  rows={2}
                  value={item.answer}
                  onChange={(e) => {
                    const next = [...draft.faqItems];
                    next[idx] = { ...next[idx], answer: e.target.value };
                    setDraft({ ...draft, faqItems: next });
                  }}
                  className="w-full border border-white/15 bg-[#111114] px-3 py-2 text-xs text-[#F5F2EB]"
                />
              </div>
            ))}
          </div>
        )}

        {tab === 'legal' && (
          <div className="space-y-6">
            <div className="space-y-3">
              <label className="block text-xs font-medium text-[#F5F2EB]">Privacy Policy</label>
              <input
                type="text"
                value={draft.privacyTitle}
                onChange={(e) => setDraft({ ...draft, privacyTitle: e.target.value })}
                className="h-10 w-full border border-white/15 bg-[#0A0A0B] px-3 text-sm text-[#F5F2EB]"
              />
              <textarea
                rows={5}
                value={draft.privacyBody}
                onChange={(e) => setDraft({ ...draft, privacyBody: e.target.value })}
                className="w-full border border-white/15 bg-[#0A0A0B] px-3 py-2 text-sm text-[#F5F2EB]"
              />
            </div>
            <div className="space-y-3 border-t border-white/[0.08] pt-6">
              <label className="block text-xs font-medium text-[#F5F2EB]">
                Terms & Conditions
              </label>
              <input
                type="text"
                value={draft.termsTitle}
                onChange={(e) => setDraft({ ...draft, termsTitle: e.target.value })}
                className="h-10 w-full border border-white/15 bg-[#0A0A0B] px-3 text-sm text-[#F5F2EB]"
              />
              <textarea
                rows={5}
                value={draft.termsBody}
                onChange={(e) => setDraft({ ...draft, termsBody: e.target.value })}
                className="w-full border border-white/15 bg-[#0A0A0B] px-3 py-2 text-sm text-[#F5F2EB]"
              />
            </div>
          </div>
        )}

        {tab === 'navigation' && (
          <div className="space-y-6">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <label className="text-xs font-medium text-[#F5F2EB]">
                  Header Navigation Links
                </label>
                <button
                  type="button"
                  onClick={() =>
                    setDraft({
                      ...draft,
                      navLinks: [
                        ...draft.navLinks,
                        { id: generateId('nav'), label: 'New Link', path: '/shop', visible: true },
                      ],
                    })
                  }
                  className="inline-flex items-center gap-1 text-xs text-[#C9A84C]"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add Link
                </button>
              </div>
              {draft.navLinks.map((link, idx) => (
                <div key={link.id} className="flex flex-wrap items-center gap-2">
                  <input
                    type="text"
                    value={link.label}
                    onChange={(e) => {
                      const next = [...draft.navLinks];
                      next[idx] = { ...next[idx], label: e.target.value };
                      setDraft({ ...draft, navLinks: next });
                    }}
                    className="h-9 w-40 border border-white/15 bg-[#0A0A0B] px-3 text-xs text-[#F5F2EB]"
                  />
                  <input
                    type="text"
                    value={link.path}
                    onChange={(e) => {
                      const next = [...draft.navLinks];
                      next[idx] = { ...next[idx], path: e.target.value };
                      setDraft({ ...draft, navLinks: next });
                    }}
                    className="h-9 flex-1 border border-white/15 bg-[#0A0A0B] px-3 font-mono text-xs text-[#F5F2EB]"
                  />
                  <label className="inline-flex items-center gap-1.5 px-2 text-xs text-[#A19B90]">
                    <input
                      type="checkbox"
                      checked={link.visible}
                      onChange={(e) => {
                        const next = [...draft.navLinks];
                        next[idx] = { ...next[idx], visible: e.target.checked };
                        setDraft({ ...draft, navLinks: next });
                      }}
                      className="accent-[#C9A84C]"
                    />
                    Show
                  </label>
                  <button
                    type="button"
                    onClick={() =>
                      setDraft({
                        ...draft,
                        navLinks: draft.navLinks.filter((l) => l.id !== link.id),
                      })
                    }
                    className="p-2 text-[#A19B90] hover:text-red-400"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>

            <div className="space-y-3 border-t border-white/[0.08] pt-6">
              <label className="block text-xs font-medium text-[#F5F2EB]">Footer Copy</label>
              <input
                type="text"
                placeholder="Tagline"
                value={draft.footerTagline}
                onChange={(e) => setDraft({ ...draft, footerTagline: e.target.value })}
                className="h-10 w-full border border-white/15 bg-[#0A0A0B] px-3 text-sm text-[#F5F2EB]"
              />
              <input
                type="text"
                placeholder="Copyright line"
                value={draft.footerCopyright}
                onChange={(e) => setDraft({ ...draft, footerCopyright: e.target.value })}
                className="h-10 w-full border border-white/15 bg-[#0A0A0B] px-3 text-sm text-[#F5F2EB]"
              />
            </div>
          </div>
        )}
      </div>
    </form>
  );
};
