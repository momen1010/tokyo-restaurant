/** AddButton — the one way to put an item in the cart.
 *  pill  : label + plus, for grid cards and wide rows
 *  icon  : 44px round plus, for compact menu rows
 */
const Plus = ({ size = 16 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" aria-hidden>
    <path d="M12 5v14M5 12h14" />
  </svg>
)

export default function AddButton({
  label = 'أضف',
  variant = 'pill',
  disabled = false,
  done = false,
  onClick,
  className = '',
}) {
  const base =
    'shrink-0 inline-flex items-center justify-center gap-1.5 font-bold text-white transition-all duration-2 ease-std active:scale-95 disabled:pointer-events-none disabled:bg-coal-soft disabled:text-paper-faint'
  const shape =
    variant === 'icon'
      ? 'h-11 w-11 rounded-pill'
      : 'h-10 rounded-pill px-3.5 text-b2'
  const tone = done ? 'bg-emerald-600' : 'bg-blood hover:bg-blood-bright'

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={done ? `${label} — تمت الإضافة` : label}
      className={`${base} ${shape} ${tone} ${className}`}
    >
      {done ? (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path d="M20 6 9 17l-5-5" />
        </svg>
      ) : (
        <Plus size={variant === 'icon' ? 20 : 16} />
      )}
      {variant !== 'icon' && <span>{done ? 'اتضاف' : label}</span>}
    </button>
  )
}
