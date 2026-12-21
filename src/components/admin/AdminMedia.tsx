import React, { useRef, useState } from 'react';
import { RefreshCw, Trash2, Upload, X } from 'lucide-react';
import { useChronoStore } from '../../lib/hooks/useChronoStore.tsx';
import { formatBytes, formatDate } from '../../lib/utils/format.ts';
import type { MediaItem } from '../../types/chrono.ts';
import { ConfirmDialog } from '../ui/ConfirmDialog.tsx';
import { WatchImage } from '../ui/WatchImage.tsx';

export const AdminMedia: React.FC = () => {
  const {
    media,
    products,
    categories,
    homepage,
    uploadMediaFile,
    replaceMediaFile,
    deleteMediaItem,
    pushToast,
  } = useChronoStore();

  const [folder, setFolder] = useState<MediaItem['folder']>('Products');
  const [preview, setPreview] = useState<MediaItem | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<MediaItem | null>(null);
  const [replaceId, setReplaceId] = useState<string | null>(null);
  const uploadRef = useRef<HTMLInputElement>(null);
  const replaceRef = useRef<HTMLInputElement>(null);

  const isInUse = (url: string) =>
    products.some((p) => p.images.includes(url)) ||
    categories.some((c) => c.image === url) ||
    homepage.heroImage === url ||
    homepage.promoBanner.image === url ||
    homepage.craftsmanshipImage === url;

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    for (const file of files) {
      try {
        await uploadMediaFile(file, folder);
      } catch (err) {
        pushToast(err instanceof Error ? err.message : 'Upload failed', 'error');
      }
    }
    if (uploadRef.current) uploadRef.current.value = '';
  };

  const handleReplace = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !replaceId) return;
    try {
      await replaceMediaFile(replaceId, file);
    } catch (err) {
      pushToast(err instanceof Error ? err.message : 'Replace failed', 'error');
    }
    setReplaceId(null);
    if (replaceRef.current) replaceRef.current.value = '';
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 border-b border-white/[0.08] pb-5 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-display text-3xl font-medium text-[#F5F2EB] sm:text-4xl">
            Media Library
          </h1>
          <p className="mt-1 text-xs text-[#A19B90]">
            Uploaded images are stored as Blobs inside browser IndexedDB; metadata stays lightweight in LocalStorage.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <select
            value={folder}
            onChange={(e) => setFolder(e.target.value as MediaItem['folder'])}
            className="h-10 border border-white/15 bg-[#111114] px-3 text-xs text-[#F5F2EB]"
          >
            <option value="Products">Products</option>
            <option value="Categories">Categories</option>
            <option value="Homepage">Homepage</option>
            <option value="Branding">Branding</option>
            <option value="General">General</option>
          </select>
          <input
            ref={uploadRef}
            type="file"
            accept="image/*"
            multiple
            onChange={handleUpload}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => uploadRef.current?.click()}
            className="inline-flex h-10 items-center gap-2 whitespace-nowrap bg-[#C9A84C] px-4 text-xs font-semibold text-[#0A0A0B] hover:bg-[#DFC26F]"
          >
            <Upload className="h-4 w-4" />
            Upload Images
          </button>
        </div>
      </div>

      <input
        ref={replaceRef}
        type="file"
        accept="image/*"
        onChange={handleReplace}
        className="hidden"
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
        {media.map((item) => {
          const used = isInUse(item.url);
          return (
            <div
              key={item.id}
              className="flex flex-col overflow-hidden border border-white/[0.08] bg-[#111114]"
            >
              <button
                type="button"
                onClick={() => setPreview(item)}
                className="aspect-[4/3] w-full overflow-hidden bg-[#0A0A0B]"
              >
                <WatchImage src={item.url} alt={item.name} />
              </button>
              <div className="flex flex-1 flex-col p-3">
                <p className="truncate text-xs font-medium text-[#F5F2EB]">{item.name}</p>
                <p className="mt-0.5 text-[11px] text-[#A19B90]">
                  {item.folder} · {formatBytes(item.size)} · {used ? 'In use' : 'Unused'}
                </p>
                <div className="mt-3 flex items-center justify-end gap-1 border-t border-white/[0.06] pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      setReplaceId(item.id);
                      replaceRef.current?.click();
                    }}
                    className="rounded p-1.5 text-[#A19B90] hover:text-[#C9A84C]"
                    title="Replace image"
                  >
                    <RefreshCw className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(item)}
                    className="rounded p-1.5 text-[#A19B90] hover:text-red-400"
                    title="Delete image"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {preview && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
        >
          <div className="relative w-full max-w-2xl border border-white/10 bg-[#111114] p-4 shadow-2xl">
            <div className="mb-3 flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-[#F5F2EB]">{preview.name}</p>
                <p className="text-[11px] text-[#A19B90]">
                  {preview.folder} · {preview.source} · {formatDate(preview.createdAt)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPreview(null)}
                className="p-1.5 text-[#A19B90] hover:text-[#F5F2EB]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="aspect-[16/10] w-full overflow-hidden bg-[#0A0A0B]">
              <WatchImage src={preview.url} alt={preview.name} className="h-full w-full object-contain" />
            </div>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={deleteTarget !== null}
        title="Delete Media File"
        description={`Remove "${deleteTarget?.name}" from the Media Library?`}
        confirmLabel="Delete"
        onCancel={() => setDeleteTarget(null)}
        onConfirm={async () => {
          if (deleteTarget) await deleteMediaItem(deleteTarget.id);
          setDeleteTarget(null);
        }}
      />
    </div>
  );
};
