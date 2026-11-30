/** Environment checks shared by every component. Safe to call during render. */
export const prefersReducedMotion = (): boolean =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** True on mouse/trackpad devices (custom cursor, magnetic hovers, hover-only effects). */
export const hasFinePointer = (): boolean =>
  typeof window !== 'undefined' && window.matchMedia('(hover: hover) and (pointer: fine)').matches;

/** gsap.matchMedia() conditions used across sections. */
export const MQ = {
  desktop: '(min-width: 900px)',
  mobile: '(max-width: 899px)',
  motion: '(prefers-reduced-motion: no-preference)',
  reduced: '(prefers-reduced-motion: reduce)',
} as const;
