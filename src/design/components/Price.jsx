import { egpNumber } from '@/shared/lib/money.js'

const sizes = {
  sm: 'text-b2',
  md: 'text-h3',
  lg: 'text-h2',
  xl: 'text-h1',
}

/**
 * Price — one way to show money anywhere on the site.
 * Digits are LTR-isolated and tabular so prices line up in lists and totals.
 */
export default function Price({ value, size = 'md', tone = 'accent', suffix = true, className = '' }) {
  const color = tone === 'accent' ? 'text-blood-bright' : tone === 'muted' ? 'text-paper-mute' : 'text-paper'
  return (
    <span
      className={`inline-flex items-baseline gap-1 font-display font-bold leading-none ${sizes[size]} ${color} ${className}`}
    >
      <span className="num">{egpNumber(value)}</span>
      {suffix && <span className="text-[0.7em] font-semibold text-paper-mute">ج.م</span>}
    </span>
  )
}
