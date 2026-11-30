import type { Theme } from '../../lib/theme';

/** Page backgrounds per theme (mirrors --bg in tokens.css). */
const BG: Record<Theme, string> = { dark: '#07080a', light: '#f2f1ec' };

function luminance(hex: string): number {
  const n = parseInt(hex.replace('#', ''), 16);
  const ch = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * ch[0] + 0.7152 * ch[1] + 0.0722 * ch[2];
}

/** Brand colour if it reads against the current theme (≥3:1), otherwise null → use the accent. */
export function readableBrand(hex: string | undefined, theme: Theme): string | null {
  if (!hex || !/^#[0-9a-f]{6}$/i.test(hex)) return null;
  const a = luminance(hex);
  const b = luminance(BG[theme]);
  const ratio = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
  return ratio >= 3 ? hex : null;
}

/** Resolve a CSS custom property on <html> to its current value. */
export const cssVar = (name: string): string =>
  getComputedStyle(document.documentElement).getPropertyValue(name).trim();
