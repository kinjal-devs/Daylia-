import { useEffect, useState } from "react";

/**
 * Small, dependency-free persistence for this browser.
 * Values are JSON-encoded in localStorage and survive refreshes/reopens
 * on the same browser profile. This is not cross-device cloud sync.
 */
export function usePersistentState<T>(key: string, initialValue: T | (() => T)) {
  const [value, setValue] = useState<T>(() => {
    const fallback = typeof initialValue === "function"
      ? (initialValue as () => T)()
      : initialValue;

    if (typeof window === "undefined") return fallback;
    try {
      const stored = window.localStorage.getItem(key);
      return stored === null ? fallback : (JSON.parse(stored) as T);
    } catch {
      return fallback;
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Persistence is best-effort; keep the in-memory app usable when storage is unavailable/full.
      if (typeof window !== "undefined") window.dispatchEvent(new CustomEvent("daylia:storage-error", { detail: { key } }));
    }
  }, [key, value]);

  return [value, setValue] as const;
}
