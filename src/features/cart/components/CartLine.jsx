import Price from '@/design/components/Price.jsx'
import { num } from '@/shared/lib/format.js'
import { LIMITS } from '../domain/cartMath.js'

export const ISSUE_AR = {
  'not-found': 'الصنف ده اتشال من المنيو',
  unavailable: 'غير متاح حالياً',
  'invalid-variant': 'الحجم ده لم يعد متاحاً',
  'variant-required': 'لازم تختار الحجم',
  'invalid-addon': 'إضافة لم تعد متاحة',
}

export function Thumb({ src, name, size = 'h-16 w-16' }) {
  if (!src) {
    return (
      <span className={`${size} grid shrink-0 place-items-center rounded-md bg-[radial-gradient(circle_at_30%_20%,var(--tk-red-700),var(--tk-black)_75%)] font-display text-xl font-bold text-white/90`} aria-hidden>
        {(name ?? '').trim().charAt(0)}
      </span>
    )
  }
  return <img src={src} alt="" loading="lazy" decoding="async" width={160} height={160} className={`${size} shrink-0 rounded-md bg-coal-soft object-cover`} />
}

/** One cart row: photo, name, size/add-ons, quantity stepper, line total, remove. */
export default function CartLine({ l, index, setQty, remove }) {
  const extras = [l.variant?.name, ...l.addOns.map((a) => a.name)].filter(Boolean).join(' • ')
  const name = l.product?.name ?? 'منتج غير موجود'

  return (
    <li className="flex gap-3 py-3.5">
      <Thumb src={l.product?.imageUrl} name={name} />

      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-2">
          <p className="line-clamp-2 text-b1 font-bold leading-snug text-paper">{name}</p>
          <button
            type="button"
            onClick={() => remove(index)}
            aria-label={`حذف ${name}`}
            className="-me-1.5 grid h-8 w-8 shrink-0 place-items-center rounded-pill text-paper-faint transition-colors duration-1 hover:bg-blood/15 hover:text-blood-bright"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6M10 11v6M14 11v6" />
            </svg>
          </button>
        </div>

        {extras && <p className="mt-0.5 line-clamp-1 text-b2 text-paper-mute">{extras}</p>}

        {l.issue ? (
          <p role="alert" className="mt-1.5 text-b2 font-semibold text-blood-bright">{ISSUE_AR[l.issue]}</p>
        ) : (
          <div className="mt-2.5 flex items-center justify-between gap-2">
            <div className="flex items-center rounded-pill border border-coal-line bg-black/40">
              <button type="button" aria-label="تقليل" onClick={() => setQty(index, l.line.qty - 1)}
                className="grid h-9 w-9 place-items-center rounded-pill text-lg leading-none text-paper-dim transition-colors duration-1 hover:text-white">−</button>
              <span className="num w-7 text-center text-b2 font-bold" aria-live="polite">{num(l.line.qty)}</span>
              <button type="button" aria-label="زيادة" disabled={l.line.qty >= LIMITS.MAX_QTY} onClick={() => setQty(index, l.line.qty + 1)}
                className="grid h-9 w-9 place-items-center rounded-pill text-lg leading-none text-paper-dim transition-colors duration-1 hover:text-white disabled:opacity-40">+</button>
            </div>
            <Price value={l.lineTotal} size="md" />
          </div>
        )}
      </div>
    </li>
  )
}
