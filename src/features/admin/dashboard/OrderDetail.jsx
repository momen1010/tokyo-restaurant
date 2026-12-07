import { useState } from 'react'
import { STATUS_LABEL_AR, STATUS_COLOR, getNextStatuses } from '../data/orderStatus.js'
import { updateOrderStatus } from '../data/adminOrdersRepo.js'
import { makeDriverLink, revokeDriverLink } from '../data/driverLinks.js'
import { printTicket } from './printTicket.js'
import { useMenu } from '@/features/menu/MenuProvider.jsx'
import { StatusBadge, ConfirmDialog, ErrorState, money, formatDateTime } from '../ui/AdminUI.jsx'

const Section = ({ title, children }) => (
  <div className="rounded-md border border-coal-line bg-coal p-3">
    <h3 className="mb-2 text-xs font-bold uppercase tracking-wider text-paper/50">{title}</h3>
    {children}
  </div>
)

export default function OrderDetail({ order, onClose }) {
  const { products = [] } = useMenu()
  const [pending, setPending] = useState(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)
  const [linkBusy, setLinkBusy] = useState(false)
  const [linkNote, setLinkNote] = useState(null)
  const names = new Map(products.map((p) => [p.id, p.name]))
  const next = getNextStatuses(order.status)

  const copyDriverLink = async () => {
    setLinkBusy(true)
    setLinkNote(null)
    try {
      const url = await makeDriverLink(order)
      await navigator.clipboard.writeText(url)
      setLinkNote('لينك السواق اتنسخ — ابعته له على واتساب.')
    } catch {
      setLinkNote('مش قادرين نعمل لينك السواق. جرّب تاني.')
    } finally {
      setLinkBusy(false)
    }
  }

  const killDriverLink = async () => {
    setLinkBusy(true)
    setLinkNote(null)
    try {
      await revokeDriverLink(order)
      setLinkNote('اتلغى لينك السواق.')
    } catch {
      setLinkNote('مش قادرين نلغي اللينك. جرّب تاني.')
    } finally {
      setLinkBusy(false)
    }
  }

  const run = async () => {
    setBusy(true); setError(null)
    try { await updateOrderStatus(order.id, pending); setPending(null) }
    catch (e) {
      console.error('[OrderDetail] update failed:', e)
      setError('تعذر تحديث الحالة. تأكد من الصلاحيات وحاول تاني.')
      setPending(null)
    } finally { setBusy(false) }
  }

  return (
    <div className="fixed inset-0 z-40 flex justify-start bg-black/60" onClick={onClose}>
      <aside onClick={(e) => e.stopPropagation()} className="h-full w-full max-w-md space-y-4 overflow-y-auto border-e border-coal-line bg-coal-soft p-5" role="dialog" aria-modal="true">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold text-white">{order.customer?.name ?? 'بدون اسم'}</h2>
            <p className="text-sm text-paper/60" dir="ltr">{order.customer?.phone ?? '-'}</p>
            <p className="mt-1 text-xs text-paper/40" dir="ltr">{order.orderNumber ?? order.id}</p>
          </div>
          <div className="flex items-center gap-2">
            <StatusBadge status={order.status} />
            <button type="button" onClick={onClose} aria-label="إغلاق" className="min-h-[40px] rounded-md border border-coal-line px-3 text-paper/70 hover:text-white">✕</button>
          </div>
        </div>

        <Section title="بيانات الطلب">
          <div className="space-y-1 text-sm text-paper/80">
            <p><span className="text-paper/50">العنوان: </span>{order.customer?.address || 'استلام من الفرع'}</p>
            <p><span className="text-paper/50">النوع: </span>{order.orderType === 'delivery' ? 'توصيل' : 'استلام'}</p>
            <p><span className="text-paper/50">الدفع: </span>{order.paymentMethod === 'cash' ? 'عند الاستلام' : 'إلكتروني'}</p>
            {order.notes && <p><span className="text-paper/50">ملاحظات: </span>{order.notes}</p>}
            <p className="text-paper/50">{formatDateTime(order.createdAt)}</p>
          </div>
        </Section>

        <Section title="الأصناف">
          <ul className="space-y-2 text-sm">
            {(order.items ?? []).map((it, i) => (
              <li key={i} className="flex items-start justify-between gap-3">
                <span className="flex-1 font-bold text-white">{it.productName ?? names.get(it.productId) ?? it.productId}</span>
                <span className="text-paper/60">×{it.qty}</span>
                <span className="whitespace-nowrap font-bold text-paper/80">{money(it.lineTotal ?? it.price ?? 0)}</span>
              </li>
            ))}
          </ul>
          <div className="mt-3 space-y-1 border-t border-coal-line pt-3 text-sm">
            <div className="flex justify-between text-paper/60"><span>المجموع الفرعي</span><span>{money(order.subtotal)}</span></div>
            <div className="flex justify-between text-paper/60"><span>التوصيل</span><span>{money(order.deliveryFee)}</span></div>
            <div className="flex justify-between border-t border-coal-line pt-2 text-lg font-bold text-white"><span>الإجمالي</span><span className="text-blood-bright">{money(order.total)}</span></div>
          </div>
        </Section>

        <Section title="التوصيل">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              disabled={linkBusy}
              onClick={copyDriverLink}
              className="min-h-[44px] rounded-md bg-blood px-4 text-sm font-bold text-white hover:bg-blood-bright disabled:opacity-50"
            >
              {linkBusy ? '...' : 'لينك السواق'}
            </button>
            {order.driverLinkHash && (
              <button
                type="button"
                disabled={linkBusy}
                onClick={killDriverLink}
                className="min-h-[44px] rounded-md border border-coal-line px-4 text-sm font-bold text-paper/70 hover:text-white disabled:opacity-50"
              >
                ألغي اللينك
              </button>
            )}
            <button
              type="button"
              onClick={() => printTicket(order)}
              className="min-h-[44px] rounded-md border border-coal-line px-4 text-sm font-bold text-paper/70 hover:text-white"
            >
              طباعة الفاتورة
            </button>
          </div>
          <p className="mt-2 text-xs text-paper/50">
            اللينك بيفتح صفحة للسواق فيها بيانات الطلب بس، وبيقفل لوحده بعد ٤ ساعات أو لما تلغيه.
          </p>
          {linkNote && <p className="mt-2 text-xs font-bold text-emerald-300">{linkNote}</p>}
        </Section>

        {next.length > 0 && (
          <Section title="تحديث الحالة">
            <div className="flex flex-wrap gap-2">
              {next.map((s) => (
                <button key={s} type="button" disabled={busy} onClick={() => setPending(s)} className={`min-h-[44px] rounded-md px-4 text-sm font-bold disabled:opacity-50 ${STATUS_COLOR[s] ?? 'bg-coal-soft'}`}>
                  {STATUS_LABEL_AR[s] ?? s}
                </button>
              ))}
            </div>
          </Section>
        )}
        {error && <ErrorState>{error}</ErrorState>}
        <ConfirmDialog open={!!pending} busy={busy} tone={pending === 'cancelled' ? 'danger' : 'ok'}
          title={`تغيير الحالة إلى "${STATUS_LABEL_AR[pending] ?? ''}"؟`} body="سيتم تحديث الطلب فوراً."
          onConfirm={run} onCancel={() => setPending(null)} />
      </aside>
    </div>
  )
}
