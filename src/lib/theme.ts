import { useSyncExternalStore } from 'react';
import { prefersReducedMotion } from './env';

export type Theme = 'dark' | 'light';
const KEY = 'am-theme';
const listeners = new Set<() => void>();

export const getTheme = (): Theme =>
  (document.documentElement.dataset.theme as Theme) === 'light' ? 'light' : 'dark';

function apply(next: Theme) {
  document.documentElement.dataset.theme = next;
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', next === 'dark' ? '#07080a' : '#f2f1ec');
  try { localStorage.setItem(KEY, next); } catch { /* private mode */ }
  listeners.forEach((l) => l());
}

/**
 * Toggle theme. With an origin point, the new theme grows out of that point
 * as an expanding circle (View Transitions API), falling back to an instant swap.
 */
export function toggleTheme(origin?: { x: number; y: number }) {
  const next: Theme = getTheme() === 'dark' ? 'light' : 'dark';
  const doc = document as Document & { startViewTransition?: (cb: () => void) => { ready: Promise<void> } };
  if (!doc.startViewTransition || prefersReducedMotion()) return apply(next);
  const x = origin?.x ?? window.innerWidth - 40;
  const y = origin?.y ?? 28;
  const r = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
  const vt = doc.startViewTransition(() => apply(next));
  vt.ready.then(() => {
    document.documentElement.animate(
      { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`] },
      { duration: 750, easing: 'cubic-bezier(.76,0,.24,1)', pseudoElement: '::view-transition-new(root)' },
    );
  }).catch(() => {});
}

export function useTheme(): Theme {
  return useSyncExternalStore(
    (cb) => { listeners.add(cb); return () => listeners.delete(cb); },
    getTheme,
    () => 'dark',
  );
}
