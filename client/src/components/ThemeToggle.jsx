import { useTheme } from '../hooks/useTheme.js';

/**
 * Light/dark switch.
 *
 * The knob travels the full width of the track on toggle — the `0—— / ——0`
 * motion — on a spring-like easing, while the sun and moon cross-fade and
 * counter-rotate. Transform and opacity only, so the browser composites it on
 * the GPU and the page-wide colour cross-fade underneath stays smooth.
 *
 * Implemented as a real `role="switch"` button so it is keyboard operable and
 * announces its state to screen readers.
 */
export function ThemeToggle({ className = '' }) {
  const { isLight, toggleTheme } = useTheme();

  return (
    <button
      type="button"
      onClick={toggleTheme}
      role="switch"
      aria-checked={isLight}
      aria-label={`Switch to ${isLight ? 'dark' : 'light'} mode`}
      title={`Switch to ${isLight ? 'dark' : 'light'} mode`}
      className={`group relative inline-flex h-8 w-15 shrink-0 items-center rounded-full border border-line bg-[var(--field-bg)] p-1 transition-colors duration-300 hover:border-line-strong ${className}`}
    >
      {/* Track icons — the knob passes over them. */}
      <span className="pointer-events-none absolute inset-0 flex items-center justify-between px-2">
        <SunIcon
          className={`h-3.5 w-3.5 transition-opacity duration-300 ${
            isLight ? 'opacity-0' : 'opacity-45'
          }`}
        />
        <MoonIcon
          className={`h-3.5 w-3.5 transition-opacity duration-300 ${
            isLight ? 'opacity-45' : 'opacity-0'
          }`}
        />
      </span>

      {/* The travelling knob. */}
      <span
        className="relative grid h-6 w-6 place-items-center rounded-full bg-gradient-to-br from-brand-500 to-brand-700 shadow-lg shadow-brand-600/30 transition-transform duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)]"
        style={{ transform: `translateX(${isLight ? '1.75rem' : '0rem'})` }}
      >
        <SunIcon
          className={`absolute h-3.5 w-3.5 text-white transition-all duration-500 ${
            isLight ? 'rotate-0 scale-100 opacity-100' : '-rotate-90 scale-50 opacity-0'
          }`}
        />
        <MoonIcon
          className={`absolute h-3.5 w-3.5 text-white transition-all duration-500 ${
            isLight ? 'rotate-90 scale-50 opacity-0' : 'rotate-0 scale-100 opacity-100'
          }`}
        />
      </span>
    </button>
  );
}

function SunIcon({ className }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      className={className}
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
    </svg>
  );
}

function MoonIcon({ className }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" />
    </svg>
  );
}
