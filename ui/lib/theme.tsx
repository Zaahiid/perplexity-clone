'use client';

import { useCallback, useSyncExternalStore } from 'react';
import { THEME_STORAGE_KEY } from './themeScript';

type Theme = 'light' | 'dark';

/**
 * The `<html data-theme>` attribute is the single source of truth — the boot
 * script sets it before first paint, and this store reads it back. Modelling
 * it as an external store (rather than mirroring it into React state on mount)
 * keeps hydration honest and avoids a cascading render.
 */
const listeners = new Set<() => void>();

function subscribe(onChange: () => void) {
  listeners.add(onChange);
  return () => {
    listeners.delete(onChange);
  };
}

function getSnapshot(): Theme {
  return document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
}

/** The server cannot know the viewer's stored preference; the boot script corrects it. */
function getServerSnapshot(): Theme {
  return 'light';
}

function apply(next: Theme) {
  document.documentElement.setAttribute('data-theme', next);
  try {
    localStorage.setItem(THEME_STORAGE_KEY, next);
  } catch {
    /* private mode — the theme just will not persist */
  }
  listeners.forEach((notify) => notify());
}

export function useTheme() {
  const theme = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const toggle = useCallback(() => apply(getSnapshot() === 'dark' ? 'light' : 'dark'), []);
  return { theme, toggle };
}
