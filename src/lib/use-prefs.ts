"use client";

import * as React from "react";
import {
  PREFS_EVENT,
  PREFS_KEY,
  getPrefs,
  loadPrefs,
  resetPrefs,
  setPrefs,
  type DisplayPrefs,
} from "@/lib/prefs";

/**
 * Subscribe a client component to the display prefs (currency + locale).
 * Components that render money strings read prefs through the registry on every
 * render, so calling this hook is what makes them re-render when Settings change.
 */
export function usePrefs(): {
  prefs: DisplayPrefs;
  updatePrefs: (next: Partial<DisplayPrefs>) => void;
  resetPreferences: () => void;
} {
  const [prefs, setState] = React.useState<DisplayPrefs>(() => ({ ...getPrefs() }));

  React.useEffect(() => {
    setState({ ...loadPrefs() });
    const sync = () => setState({ ...getPrefs() });
    const onStorage = (e: StorageEvent) => {
      if (e.key === PREFS_KEY || e.key === null) {
        loadPrefs();
        setState({ ...getPrefs() });
      }
    };
    window.addEventListener(PREFS_EVENT, sync);
    window.addEventListener("storage", onStorage);
    return () => {
      window.removeEventListener(PREFS_EVENT, sync);
      window.removeEventListener("storage", onStorage);
    };
  }, []);

  const updatePrefs = React.useCallback((next: Partial<DisplayPrefs>) => {
    setState({ ...setPrefs(next) });
  }, []);

  const resetPreferences = React.useCallback(() => {
    setState({ ...resetPrefs() });
  }, []);

  return { prefs, updatePrefs, resetPreferences };
}
