import { INDEXED_DB_CONFIG } from './storageKeys.ts';

const objectUrlCache = new Map<string, string>();

function openMediaDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof window === 'undefined' || !window.indexedDB) {
      reject(new Error('IndexedDB is unavailable in this browser.'));
      return;
    }

    const request = window.indexedDB.open(
      INDEXED_DB_CONFIG.DB_NAME,
      INDEXED_DB_CONFIG.DB_VERSION,
    );

    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(INDEXED_DB_CONFIG.STORE_NAME)) {
        db.createObjectStore(INDEXED_DB_CONFIG.STORE_NAME, { keyPath: 'id' });
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error('Failed to open media store.'));
  });
}

export async function saveImageBlob(id: string, blob: Blob): Promise<void> {
  const db = await openMediaDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(INDEXED_DB_CONFIG.STORE_NAME, 'readwrite');
    const store = tx.objectStore(INDEXED_DB_CONFIG.STORE_NAME);
    store.put({ id, blob, updatedAt: new Date().toISOString() });

    tx.oncomplete = () => {
      const existing = objectUrlCache.get(id);
      if (existing) {
        URL.revokeObjectURL(existing);
      }
      objectUrlCache.set(id, URL.createObjectURL(blob));
      db.close();
      resolve();
    };
    tx.onerror = () => {
      db.close();
      reject(tx.error ?? new Error('Failed to store image blob.'));
    };
  });
}

export async function getImageBlobUrl(id: string): Promise<string | null> {
  const cached = objectUrlCache.get(id);
  if (cached) return cached;

  try {
    const db = await openMediaDb();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(INDEXED_DB_CONFIG.STORE_NAME, 'readonly');
      const store = tx.objectStore(INDEXED_DB_CONFIG.STORE_NAME);
      const req = store.get(id);

      req.onsuccess = () => {
        db.close();
        const record = req.result as { id: string; blob: Blob } | undefined;
        if (!record?.blob) {
          resolve(null);
          return;
        }
        const url = URL.createObjectURL(record.blob);
        objectUrlCache.set(id, url);
        resolve(url);
      };
      req.onerror = () => {
        db.close();
        reject(req.error);
      };
    });
  } catch (error) {
    console.warn('Unable to read image from IndexedDB:', error);
    return null;
  }
}

export async function deleteImageBlob(id: string): Promise<void> {
  const cached = objectUrlCache.get(id);
  if (cached) {
    URL.revokeObjectURL(cached);
    objectUrlCache.delete(id);
  }

  const db = await openMediaDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(INDEXED_DB_CONFIG.STORE_NAME, 'readwrite');
    const store = tx.objectStore(INDEXED_DB_CONFIG.STORE_NAME);
    store.delete(id);
    tx.oncomplete = () => {
      db.close();
      resolve();
    };
    tx.onerror = () => {
      db.close();
      reject(tx.error ?? new Error('Failed to delete image blob.'));
    };
  });
}

export function isIndexedDbRef(url: string): boolean {
  return url.startsWith('idb://');
}

export function extractIndexedDbId(url: string): string {
  return url.replace(/^idb:\/\//, '');
}
