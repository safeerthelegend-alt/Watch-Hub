import React, { useRef, useState } from 'react';
import { Upload, Check, X, Image as ImageIcon } from 'lucide-react';
import { useChronoStore } from '../../lib/hooks/useChronoStore.tsx';
import type { MediaItem } from '../../types/chrono.ts';
import { WatchImage } from './WatchImage.tsx';

interface ImagePickerProps {
  label?: string;
  value: string;
  onChange: (url: string) => void;
  folder?: MediaItem['folder'];
}

export const ImagePicker: React.FC<ImagePickerProps> = ({
  label = 'Image',
  value,
  onChange,
  folder = 'General',
}) => {
  const { media, uploadMediaFile, pushToast } = useChronoStore();
  const [showLibrary, setShowLibrary] = useState(false);
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const item = await uploadMediaFile(file, folder);
      onChange(item.url);
    } catch (err) {
      pushToast(err instanceof Error ? err.message : 'Upload failed', 'error');
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  return (
    <div className="space-y-2">
      <label className="block text-xs font-medium text-[#A19B90]">{label}</label>
      <div className="flex flex-col gap-3 rounded-lg border border-white/10 bg-[#0E0E11] p-3 sm:flex-row sm:items-center">
        <div className="h-20 w-24 shrink-0 overflow-hidden rounded-md border border-white/10 bg-[#17171C]">
          <WatchImage src={value} alt={label} fallbackLabel="No image" />
        </div>
        <div className="flex flex-1 flex-wrap items-center gap-2">
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            disabled={uploading}
            className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg bg-[#C9A84C] px-3 py-2 text-xs font-semibold text-[#0A0A0B] transition-colors hover:bg-[#DFC26F] disabled:opacity-60"
          >
            <Upload className="h-3.5 w-3.5" />
            {uploading ? 'Uploading...' : 'Upload Image'}
          </button>
          <button
            type="button"
            onClick={() => setShowLibrary((v) => !v)}
            className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-white/10 px-3 py-2 text-xs font-medium text-[#F5F2EB] transition-colors hover:bg-white/5"
          >
            <ImageIcon className="h-3.5 w-3.5" />
            {showLibrary ? 'Hide Library' : 'Choose from Library'}
          </button>
          {value && (
            <button
              type="button"
              onClick={() => onChange('')}
              className="inline-flex items-center gap-1 whitespace-nowrap rounded-lg px-2.5 py-2 text-xs text-[#A19B90] transition-colors hover:text-red-400"
            >
              <X className="h-3.5 w-3.5" />
              Clear
            </button>
          )}
        </div>
      </div>

      {showLibrary && (
        <div className="grid max-h-56 grid-cols-3 gap-2 overflow-y-auto rounded-lg border border-white/10 bg-[#121215] p-3 sm:grid-cols-4 md:grid-cols-5">
          {media.map((item) => {
            const selected = value === item.url;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onChange(item.url);
                  setShowLibrary(false);
                }}
                className={`group relative aspect-[4/3] overflow-hidden rounded-md border transition-colors ${
                  selected
                    ? 'border-[#C9A84C] ring-1 ring-[#C9A84C]'
                    : 'border-white/10 hover:border-white/30'
                }`}
              >
                <WatchImage src={item.url} alt={item.name} />
                {selected && (
                  <span className="absolute right-1 top-1 flex h-5 w-5 items-center justify-center rounded-full bg-[#C9A84C] text-[#0A0A0B]">
                    <Check className="h-3 w-3" />
                  </span>
                )}
              </button>
            );
          })}
          {media.length === 0 && (
            <p className="col-span-full py-4 text-center text-xs text-[#A19B90]">
              No images uploaded yet.
            </p>
          )}
        </div>
      )}
    </div>
  );
};
