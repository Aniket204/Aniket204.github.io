const PATHS = {
  ne: 'M5 15 15 5M7 5h8v8',
  right: 'M3 10h14M11 4l6 6-6 6',
  down: 'M10 3v14M4 11l6 6 6-6',
  up: 'M10 17V3M4 9l6-6 6 6',
} as const;

export function Arrow({ dir = 'ne', size = 14 }: { dir?: keyof typeof PATHS; size?: number }) {
  return (
    <svg viewBox="0 0 20 20" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={PATHS[dir]} />
    </svg>
  );
}
