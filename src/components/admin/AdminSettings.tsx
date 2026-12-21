import React, { useEffect, useState } from 'react';
import { Download, RotateCcw, Save } from 'lucide-react';
import { useChronoStore } from '../../lib/hooks/useChronoStore.tsx';
import { chronoStorage } from '../../lib/storage/localStorage.ts';
import type { WebsiteSettings } from '../../types/chrono.ts';
import { ConfirmDialog } from '../ui/ConfirmDialog.tsx';
import { ImagePicker } from '../ui/ImagePicker.tsx';

export const AdminSettings: React.FC = () => {
  const { settings, updateSettings, resetAllToDefaults, pushToast } = useChronoStore();
  const [draft, setDraft] = useState(settings);
  const [confirmReset, setConfirmReset] = useState(false);

  useEffect(() => {
    setDraft(settings);
  }, [settings]);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateSettings(draft);
  };

  const handleExport = () => {
    const json = chronoStorage.exportBackupJson();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `chrono-luxe-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    pushToast('Exported LocalStorage JSON backup');
  };

  return (
    <form onSubmit={handleSave} className="space-y-8">
      <div className="flex flex-col justify-between gap-4 border-b border-white/[0.08] pb-5 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-display text-3xl font-medium text-[#F5F2EB] sm:text-4xl">
            Website Settings
          </h1>
          <p className="mt-1 text-xs text-[#A19B90]">
            Manage store branding, WhatsApp checkout number, currency, shipping, and social links.
          </p>
        </div>
        <button
          type="submit"
          className="inline-flex h-10 items-center gap-2 whitespace-nowrap bg-[#C9A84C] px-5 text-xs font-semibold text-[#0A0A0B] hover:bg-[#DFC26F]"
        >
          <Save className="h-3.5 w-3.5" />
          Save Settings
        </button>
      </div>

      <div className="space-y-5 border border-white/[0.08] bg-[#111114] p-6">
        <h2 className="font-display text-2xl text-[#F5F2EB]">Branding & Contact</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs text-[#A19B90]">Website Name</label>
            <input
              type="text"
              value={draft.siteName}
              onChange={(e) => setDraft({ ...draft, siteName: e.target.value })}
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
            <label className="mb-1 block text-xs text-[#A19B90]">WhatsApp Order Number</label>
            <input
              type="text"
              value={draft.whatsappNumber}
              onChange={(e) => setDraft({ ...draft, whatsappNumber: e.target.value })}
              className="h-10 w-full border border-white/15 bg-[#0A0A0B] px-3 font-mono text-sm text-[#F5F2EB]"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs text-[#A19B90]">Contact Phone</label>
            <input
              type="text"
              value={draft.contactPhone}
              onChange={(e) => setDraft({ ...draft, contactPhone: e.target.value })}
              className="h-10 w-full border border-white/15 bg-[#0A0A0B] px-3 font-mono text-sm text-[#F5F2EB]"
            />
          </div>
        </div>
        <ImagePicker
          label="Website Logo (optional)"
          value={draft.logoImage}
          folder="Branding"
          onChange={(url) => setDraft({ ...draft, logoImage: url })}
        />
      </div>

      <div className="space-y-5 border border-white/[0.08] bg-[#111114] p-6">
        <h2 className="font-display text-2xl text-[#F5F2EB]">Currency & Shipping</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label className="mb-1 block text-xs text-[#A19B90]">Currency</label>
            <select
              value={draft.currency}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  currency: e.target.value as WebsiteSettings['currency'],
                })
              }
              className="h-10 w-full border border-white/15 bg-[#0A0A0B] px-3 text-sm text-[#F5F2EB]"
            >
              <option value="USD">USD ($)</option>
              <option value="PKR">PKR (Rs )</option>
              <option value="EUR">EUR (€)</option>
              <option value="GBP">GBP (£)</option>
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs text-[#A19B90]">Shipping Fee</label>
            <input
              type="number"
              min={0}
              value={draft.shippingFee}
              onChange={(e) => setDraft({ ...draft, shippingFee: Number(e.target.value) })}
              className="h-10 w-full border border-white/15 bg-[#0A0A0B] px-3 font-mono text-sm text-[#F5F2EB]"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs text-[#A19B90]">Free Shipping Threshold</label>
            <input
              type="number"
              min={0}
              value={draft.freeShippingThreshold}
              onChange={(e) =>
                setDraft({ ...draft, freeShippingThreshold: Number(e.target.value) })
              }
              className="h-10 w-full border border-white/15 bg-[#0A0A0B] px-3 font-mono text-sm text-[#F5F2EB]"
            />
          </div>
        </div>
        <div>
          <label className="mb-1 block text-xs text-[#A19B90]">Shipping Information</label>
          <textarea
            rows={2}
            value={draft.shippingInfo}
            onChange={(e) => setDraft({ ...draft, shippingInfo: e.target.value })}
            className="w-full border border-white/15 bg-[#0A0A0B] px-3 py-2 text-sm text-[#F5F2EB]"
          />
        </div>
      </div>

      <div className="space-y-4 border border-white/[0.08] bg-[#111114] p-6">
        <h2 className="font-display text-2xl text-[#F5F2EB]">Social Media Links</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {(['instagram', 'facebook', 'twitter', 'youtube'] as const).map((key) => (
            <div key={key}>
              <label className="mb-1 block text-xs capitalize text-[#A19B90]">{key}</label>
              <input
                type="url"
                value={draft.socialLinks[key]}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    socialLinks: { ...draft.socialLinks, [key]: e.target.value },
                  })
                }
                className="h-10 w-full border border-white/15 bg-[#0A0A0B] px-3 text-sm text-[#F5F2EB]"
              />
            </div>
          ))}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 border border-white/[0.08] bg-[#111114] p-6">
        <div>
          <h2 className="font-display text-2xl text-[#F5F2EB]">Local Data Backup</h2>
          <p className="mt-1 text-xs text-[#A19B90]">
            Export a JSON snapshot of your store or restore the initial default catalog.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleExport}
            className="inline-flex h-9 items-center gap-1.5 border border-white/15 px-3.5 text-xs text-[#F5F2EB] hover:border-[#C9A84C] hover:text-[#C9A84C]"
          >
            <Download className="h-3.5 w-3.5" />
            Export Backup JSON
          </button>
          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="inline-flex h-9 items-center gap-1.5 border border-red-500/30 px-3.5 text-xs text-red-300 hover:bg-red-500/10"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset Demo Data
          </button>
        </div>
      </div>

      <ConfirmDialog
        open={confirmReset}
        title="Reset Store Data"
        description="Restore all products, categories, orders, customers, coupons, homepage content, and settings back to the default CHRONO LUXE demo records?"
        confirmLabel="Reset Data"
        onCancel={() => setConfirmReset(false)}
        onConfirm={() => {
          resetAllToDefaults();
          setConfirmReset(false);
        }}
      />
    </form>
  );
};
