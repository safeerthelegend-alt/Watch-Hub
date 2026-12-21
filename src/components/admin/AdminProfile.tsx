import React, { useState } from 'react';
import { LogOut, Save } from 'lucide-react';
import { useChronoStore } from '../../lib/hooks/useChronoStore.tsx';
import { chronoStorage } from '../../lib/storage/localStorage.ts';
import { formatBytes, formatDate } from '../../lib/utils/format.ts';

export const AdminProfile: React.FC = () => {
  const { adminProfileMeta, updateAdminProfile, logoutAdmin, media } = useChronoStore();
  const [name, setName] = useState(adminProfileMeta?.name ?? 'Store Administrator');
  const [email, setEmail] = useState(adminProfileMeta?.email ?? 'admin@chronoluxe.com');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [error, setError] = useState<string | null>(null);

  const storageBytes = chronoStorage.getStorageUsageBytes();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (newPassword && newPassword.length < 6) {
      setError('New password must be at least 6 characters.');
      return;
    }
    const res = await updateAdminProfile({
      name,
      email,
      currentPassword: currentPassword || undefined,
      newPassword: newPassword || undefined,
    });
    if (!res.ok) {
      setError(res.error ?? 'Unable to update profile.');
      return;
    }
    setCurrentPassword('');
    setNewPassword('');
  };

  return (
    <div className="max-w-2xl space-y-6">
      <div className="border-b border-white/[0.08] pb-5">
        <h1 className="font-display text-3xl font-medium text-[#F5F2EB] sm:text-4xl">
          Admin Profile
        </h1>
        <p className="mt-1 text-xs text-[#A19B90]">
          Local-only demonstration administrator account saved in this browser.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4 border border-white/[0.08] bg-[#111114] p-6">
        {error && (
          <div className="rounded-md border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-300">
            {error}
          </div>
        )}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs text-[#A19B90]">Display Name</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="h-10 w-full border border-white/15 bg-[#0A0A0B] px-3 text-sm text-[#F5F2EB]"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs text-[#A19B90]">Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="h-10 w-full border border-white/15 bg-[#0A0A0B] px-3 text-sm text-[#F5F2EB]"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs text-[#A19B90]">
              Current Password (to change password)
            </label>
            <input
              type="password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className="h-10 w-full border border-white/15 bg-[#0A0A0B] px-3 text-sm text-[#F5F2EB]"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs text-[#A19B90]">New Password (optional)</label>
            <input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="h-10 w-full border border-white/15 bg-[#0A0A0B] px-3 text-sm text-[#F5F2EB]"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.08] pt-4">
          <button
            type="button"
            onClick={logoutAdmin}
            className="inline-flex h-10 items-center gap-2 border border-white/15 px-4 text-xs text-[#A19B90] hover:border-red-500/40 hover:text-red-300"
          >
            <LogOut className="h-3.5 w-3.5" />
            Sign Out
          </button>
          <button
            type="submit"
            className="inline-flex h-10 items-center gap-2 bg-[#C9A84C] px-5 text-xs font-semibold text-[#0A0A0B] hover:bg-[#DFC26F]"
          >
            <Save className="h-3.5 w-3.5" />
            Update Profile
          </button>
        </div>
      </form>

      <div className="grid grid-cols-1 gap-4 border border-white/[0.08] bg-[#111114] p-6 sm:grid-cols-3">
        <div>
          <p className="text-xs text-[#A19B90]">LocalStorage Used</p>
          <p className="mt-1 font-mono text-lg tabular-nums text-[#F5F2EB]">
            {formatBytes(storageBytes)}
          </p>
        </div>
        <div>
          <p className="text-xs text-[#A19B90]">Media Entries</p>
          <p className="mt-1 font-mono text-lg tabular-nums text-[#F5F2EB]">
            {media.length}
          </p>
        </div>
        <div>
          <p className="text-xs text-[#A19B90]">Last Updated</p>
          <p className="mt-1 text-sm text-[#F5F2EB]">
            {adminProfileMeta?.updatedAt ? formatDate(adminProfileMeta.updatedAt) : '—'}
          </p>
        </div>
      </div>
    </div>
  );
};
