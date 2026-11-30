import { icons } from '../lib/icons';

interface Props {
  name: string;
  size?: number;
  className?: string;
  /** Stroke width for line icons (viewBox units). */
  strokeWidth?: number;
}

/** Renders an icon from the registry in currentColor. Decorative (aria-hidden). */
export function Icon({ name, size = 20, className, strokeWidth = 1.6 }: Props) {
  const def = icons[name];
  if (!def) return null;
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      aria-hidden="true"
      focusable="false"
      {...(def.kind === 'fill'
        ? { fill: 'currentColor' }
        : { fill: 'none', stroke: 'currentColor', strokeWidth, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const })}
    >
      <path d={def.path} />
    </svg>
  );
}
