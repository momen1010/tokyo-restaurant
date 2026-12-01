// Shared admin building blocks: page header, stat card, panel, status badge,
// confirm dialog and pagination. Keeps every admin page consistent.
import { formatEGP } from '@/shared/lib/money.js'
import { STATUS_LABEL_AR, STATUS_COLOR } from '../data/orderStatus.js'

export function PageHeader({ title, subtitle, actions }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 className="text-2xl font-bold text-white sm:text-3xl">{title}</h1>
        {subtitle && <p className="mt-1 text-sm text-paper/60">{subtitle}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  )
}

export function StatCard({ label, value, hint, accent = 'text-white' }) {
  return (
    <div className="rounded-card border border-coal-line bg-coal/40 p-4">
      <p className="text-xs font-bold uppercase tracking-wider text-paper/50">{label}</p>
      <p className={`mt-2 text-2xl font-bold ${accent}`}>{value}</p>
      {hint && <p className="mt-1 text-xs text-paper/40">{hint}</p>}
    </div>
  )
}

export function Panel({ title, action, children, className = '' }) {
  return (
    <section className={`rounded-card border border-coal-line bg-coal/20 p-4 sm:p-5 ${className}`}>
      {(title || action) && (
        <div className="mb-4 flex items-center justify-between gap-3">
          {title && <h2 className="text-lg font-bold text-white">{title}</h2>}
          {action}
        </div>
      )}
      {children}
    </section>
  )
}

export function StatusBadge({ status }) {
  return (
    <span
      className={`inline-flex items-center rounded-md px-2 py-0.5 text-xs font-bold ${
        STATUS_COLOR[status] ?? 'bg-coal-soft text-paper/70'
      }`}
    >
      {STATUS_LABEL_AR[status] ?? status ?? '-'}
    </span>
  )
}

export function Field({ label, children, hint }) {
  return (
    <label className="block space-y-1.5">
      <span className="block text-xs font-bold text-paper/60">{label}</span>
      {children}
      {hint && <span className="block text-xs text-paper/40">{hint}</span>}
    </label>
  )
}

export const inputCls =
  'w-full rounded-md border border-coal-line bg-coal px-3 py-2 text-sm text-white placeholder:text-paper/30 focus:border-blood-bright focus:outline-none'

export function EmptyState({ children }) {
  return (
    <div className="rounded-card border border-coal-line bg-coal/40 py-12 text-center text-paper/50">
      {children}
    </div>
  )
}

export function ErrorState({ children }) {
  return (
    <div role="alert" className="rounded-card border border-blood/40 bg-blood/10 p-4 text-sm text-blood-bright">
      {children}
    </div>
  )
}

export function ConfirmDialog({ open, title, body, confirmLabel = 'تأكيد', tone = 'danger', onConfirm, onCancel, busy }) {
  if (!open) return null
  const btn =
    tone === 'danger'
      ? 'bg-blood hover:bg-blood-bright text-white'
      : 'bg-emerald-600 hover:bg-emerald-500 text-white'
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/70 p-4" role="dialog" aria-modal="true">
      <div className="w-full max-w-sm rounded-card border border-coal-line bg-coal p-5 shadow-2xl">
        <h3 className="text-lg font-bold text-white">{title}</h3>
        {body && <p className="mt-2 text-sm text-paper/70">{body}</p>}
        <div className="mt-5 flex gap-2">
          <button
            type="button"
            disabled={busy}
            onClick={onConfirm}
            className={`min-h-[44px] flex-1 rounded-md px-4 text-sm font-bold disabled:opacity-50 ${btn}`}
          >
            {busy ? '...' : confirmLabel}
          </button>
          <button
            type="button"
            onClick={onCancel}
            className="min-h-[44px] flex-1 rounded-md border border-coal-line px-4 text-sm font-bold text-paper/70 hover:text-white"
          >
            إلغاء
          </button>
        </div>
      </div>
    </div>
  )
}

export function Pagination({ page, pageCount, onPage, total, pageSize }) {
  if (pageCount <= 1) return null
  const from = page * pageSize + 1
  const to = Math.min(total, (page + 1) * pageSize)
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 pt-2 text-sm text-paper/60">
      <span>{from} - {to} من {total}</span>
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => onPage(page - 1)}
          disabled={page === 0}
          className="min-h-[38px] rounded-md border border-coal-line px-3 font-bold text-paper/70 disabled:opacity-40"
        >
          السابق
        </button>
        <span className="px-1 font-bold text-white">{page + 1} / {pageCount}</span>
        <button
          type="button"
          onClick={() => onPage(page + 1)}
          disabled={page >= pageCount - 1}
          className="min-h-[38px] rounded-md border border-coal-line px-3 font-bold text-paper/70 disabled:opacity-40"
        >
          التالي
        </button>
      </div>
    </div>
  )
}

export function formatDateTime(ts) {
  if (!ts) return '-'
  const d = ts.toDate ? ts.toDate() : new Date(ts)
  if (Number.isNaN(d.getTime())) return '-'
  return d.toLocaleString('ar-EG', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' })
}

export function formatDay(ts) {
  if (!ts) return '-'
  const d = ts.toDate ? ts.toDate() : new Date(ts)
  if (Number.isNaN(d.getTime())) return '-'
  return d.toLocaleDateString('ar-EG', { day: '2-digit', month: '2-digit', year: 'numeric' })
}

export const money = (v) => formatEGP(v ?? 0)
