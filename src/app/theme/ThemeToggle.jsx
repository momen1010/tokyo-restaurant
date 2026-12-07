import { useTheme } from '@/app/theme/ThemeProvider.jsx'

const Sun = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" aria-hidden>
    <circle cx="12" cy="12" r="4.2" />
    <path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.2 5.2l1.6 1.6M17.2 17.2l1.6 1.6M18.8 5.2l-1.6 1.6M6.8 17.2l-1.6 1.6" />
  </svg>
)

const Moon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d="M20.5 14.2A8.5 8.5 0 1 1 9.8 3.5 6.8 6.8 0 0 0 20.5 14.2z" />
  </svg>
)

/**
 * ThemeToggle — one control, two states.
 * Shows the theme you would switch TO, and says so to screen readers.
 */
export default function ThemeToggle({ className = '', withLabel = false }) {
  const { theme, toggle } = useTheme()
  const next = theme === 'light' ? 'الوضع الغامق' : 'الوضع الفاتح'
  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={next}
      title={next}
      aria-pressed={theme === 'light'}
      className={`inline-grid h-10 place-items-center rounded-pill text-paper-dim transition-colors duration-1 hover:bg-coal-soft hover:text-paper ${
        withLabel ? 'grid-flow-col gap-2 px-3 text-b2 font-bold' : 'w-10'
      } ${className}`}
    >
      {theme === 'light' ? <Moon /> : <Sun />}
      {withLabel && <span>{next}</span>}
    </button>
  )
}
