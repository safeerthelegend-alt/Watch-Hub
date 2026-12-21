import { STORAGE_KEYS } from './storageKeys.ts';

export const CURRENT_STORAGE_VERSION = 1;

export function runStorageMigrations(): void {
  if (typeof window === 'undefined') return;
  try {
    const rawVersion = window.localStorage.getItem(STORAGE_KEYS.STORAGE_VERSION);
    const installedVersion = rawVersion ? Number.parseInt(rawVersion, 10) : 0;

    if (Number.isNaN(installedVersion) || installedVersion < CURRENT_STORAGE_VERSION) {
      // Future migrations go here sequentially (v1 -> v2 -> ...).
      window.localStorage.setItem(
        STORAGE_KEYS.STORAGE_VERSION,
        String(CURRENT_STORAGE_VERSION),
      );
    }
  } catch (error) {
    console.warn('Storage migration check skipped:', error);
  }
}
