import { useCallback, useSyncExternalStore } from 'react';

const DEFAULT_STORAGE_KEY = 'kakeibo_dismissed_banners';
const listeners = new Set<() => void>();

function readDismissedIds(storageKey: string): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(storageKey);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.filter((item): item is string => typeof item === 'string')
      : [];
  } catch {
    return [];
  }
}

function writeDismissedIds(storageKey: string, ids: string[]): void {
  if (typeof window === 'undefined') return;
  try {
    if (ids.length === 0) {
      window.localStorage.removeItem(storageKey);
    } else {
      window.localStorage.setItem(storageKey, JSON.stringify(ids));
    }
  } catch {
    // Ignore storage write errors (e.g. private mode or quota exceeded)
  }
  listeners.forEach((listener) => listener());
}

export interface UseDismissedBannerResult {
  isDismissed: boolean;
  dismiss: () => void;
  reset: () => void;
}

export function useDismissedBanner(
  bannerId: string | null | undefined,
  storageKey = DEFAULT_STORAGE_KEY
): UseDismissedBannerResult {
  const subscribe = useCallback(
    (onStoreChange: () => void) => {
      listeners.add(onStoreChange);
      if (typeof window === 'undefined') {
        return () => {
          listeners.delete(onStoreChange);
        };
      }

      const handleStorage = (event: StorageEvent) => {
        if (event.key === null || event.key === storageKey) {
          onStoreChange();
        }
      };

      window.addEventListener('storage', handleStorage);
      return () => {
        listeners.delete(onStoreChange);
        window.removeEventListener('storage', handleStorage);
      };
    },
    [storageKey]
  );

  const getSnapshot = useCallback(() => {
    if (!bannerId) return false;
    return readDismissedIds(storageKey).includes(bannerId);
  }, [bannerId, storageKey]);

  const isDismissed = useSyncExternalStore(subscribe, getSnapshot, () => false);

  const dismiss = useCallback(() => {
    if (!bannerId) return;
    const current = readDismissedIds(storageKey);
    if (current.includes(bannerId)) return;
    writeDismissedIds(storageKey, [...current, bannerId]);
  }, [bannerId, storageKey]);

  const reset = useCallback(() => {
    if (!bannerId) return;
    const current = readDismissedIds(storageKey);
    if (!current.includes(bannerId)) return;
    writeDismissedIds(
      storageKey,
      current.filter((id) => id !== bannerId)
    );
  }, [bannerId, storageKey]);

  return { isDismissed, dismiss, reset };
}
