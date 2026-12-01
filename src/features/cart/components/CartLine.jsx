import { formatEGP } from '@/shared/lib/money.js'
import { LIMITS } from '../domain/cartMath.js'

export const ISSUE_AR = {
  'not-found': 'المنتج ده اتشال من المنيو',
  unavailable: 'غير متاح حالياً',
  'invalid-variant': 'الحجم ده لم يعد متاحاً',
  'variant-required': 'لازم تختار الحجم',
  'invalid-addon': 'إضافة لم تعد متاحة',
}

export function Thumb({ src, name, size = 'h-[72px] w-[72px]' }) {
  return src ? (
    <img src={src} alt="" loading="lazy" className={`${size} shrink-0 rounded-lg object-cover`} />
  ) : (
    <span className={`${size} grid shrink-0 place-items-center rounded-lg bg-[radial-gradient(circle_at_30%_20%,#7A0013,#000_75%)] font-display text-2xl font-bold text-white/90`} aria-hidden>
      {(name ?? '').trim().charAt(0)}
    </span>
  )
}

/** One cart row: photo, name, size/add-ons, quantity stepper, line total, remove. */
export default function CartLine({ l, index, setQty, remove }) {
  const extras = [l.variant?.name, ...l.addOns.map((a) => a.name)].filter(Boolean).join(' • ')
  return (
    <li className="flex gap-3 rounded-xl border border-coal-line bg-coal/60 p-3">
      <Thumb src={l.product?.imageUrl} name={l.product?.name} />
      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-2">
          <p className="font-bold leading-snug text-white">{l.product?.name ?? 'منتج غير موجود'}</p>
          <button type="button" onClick={() => remove(index)} aria-label={`حذف ${l.product?.name ?? ''}`}
            className="-me-1 -mt-1 grid h-9 w-9 shrink-0 place-items-center rounded-md text-paper/50 transition-colors hover:bg-blood/15 hover:text-blood-bright">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6M10 11v6M14 11v6" /></svg>
          </button>
        </div>
        {extras && <p className="mt-0.5 text-sm text-paper/60">{extras}</p>}
        {l.issue ? (
          <p role="alert" className="mt-1 text-sm text-blood-bright">{ISSUE_AR[l.issue]}</p>
        ) : (
          <div className="mt-2 flex items-center justify-between gap-2">
            <div className="flex items-center overflow-hidden rounded-lg border border-coal-line bg-black/40">
              <button type="button" aria-label="تقليل" onClick={() => setQty(index, l.line.qty - 1)} className="h-10 w-10 text-lg transition-colors hover:bg-coal-soft">−</button>
              <span className="w-8 text-center font-bold tabular-nums" aria-live="polite">{l.line.qty}</span>
              <button type="button" aria-label="زيادة" disabled={l.line.qty >= LIMITS.MAX_QTY} onClick={() => setQty(index, l.line.qty + 1)} className="h-10 w-10 text-lg transition-colors hover:bg-coal-soft disabled:opacity-40">+</button>
            </div>
            <p className="font-bold text-blood-bright">{formatEGP(l.lineTotal)}</p>
          </div>
        )}
      </div>
    </li>
  )
}
