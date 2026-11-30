import { toggleTheme, useTheme } from '../lib/theme';
import './ThemeToggle.css';

export function ThemeToggle() {
  const theme = useTheme();
  const next = theme === 'dark' ? 'light' : 'dark';
  return (
    <button
      type="button"
      className="theme-toggle"
      aria-label={`Switch to ${next} theme`}
      title={`Switch to ${next} theme`}
      data-magnetic="0.4"
      onClick={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        toggleTheme({ x: r.left + r.width / 2, y: r.top + r.height / 2 });
      }}
    >
      <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
        <mask id="tt-mask">
          <rect width="24" height="24" fill="#fff" />
          <circle className="tt-moon" cx="17.5" cy="6.5" r="6" fill="#000" />
        </mask>
        <circle className="tt-sun" cx="12" cy="12" r="5" fill="currentColor" mask="url(#tt-mask)" />
        <g className="tt-rays" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
          <path d="M12 1.5v2M12 20.5v2M1.5 12h2M20.5 12h2M4.6 4.6l1.4 1.4M18 18l1.4 1.4M4.6 19.4 6 18M18 6l1.4-1.4" />
        </g>
      </svg>
    </button>
  );
}
