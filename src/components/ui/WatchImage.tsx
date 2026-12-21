import React, { useEffect, useState } from 'react';
import { Watch } from 'lucide-react';
import {
  extractIndexedDbId,
  getImageBlobUrl,
  isIndexedDbRef,
} from '../../lib/storage/indexedDb.ts';

interface WatchImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
}

export const WatchImage: React.FC<WatchImageProps> = ({
  src,
  alt,
  className = 'h-full w-full object-cover',
  fallbackLabel,
}) => {
  const [resolvedUrl, setResolvedUrl] = useState<string>(() =>
    src && !isIndexedDbRef(src) ? src : '',
  );
  const [errored, setErrored] = useState(false);

  useEffect(() => {
    let active = true;
    setErrored(false);

    if (!src) {
      setResolvedUrl('');
      return;
    }

    if (isIndexedDbRef(src)) {
      const id = extractIndexedDbId(src);
      getImageBlobUrl(id).then((url) => {
        if (!active) return;
        if (url) {
          setResolvedUrl(url);
        } else {
          setErrored(true);
        }
      });
    } else {
      setResolvedUrl(src);
    }

    return () => {
      active = false;
    };
  }, [src]);

  if (!src || errored || !resolvedUrl) {
    return (
      <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-[#17171C] via-[#121215] to-[#0A0A0B] p-4 text-center">
        <Watch className="h-7 w-7 text-[#C9A84C]/60" strokeWidth={1.3} />
        {fallbackLabel && (
          <span className="max-w-[160px] truncate text-xs text-[#A19B90]">
            {fallbackLabel}
          </span>
        )}
      </div>
    );
  }

  return (
    <img
      src={resolvedUrl}
      alt={alt}
      referrerPolicy="no-referrer"
      className={className}
      onError={() => setErrored(true)}
    />
  );
};
