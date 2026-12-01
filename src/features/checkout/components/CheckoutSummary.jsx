import { formatEGP } from '@/shared/lib/money.js'
import { Thumb } from '@/features/cart/components/CartLine.jsx'

const Row = ({ label, value, strong }) => (
  <div className={`flex items-center justify-between ${strong ? 'text-xl font-bold text-white' : 'text-sm text-paper/75'}`}>
    <span>{label}</span><span className={strong ? 'text-blood-bright' : ''}>{value}</span>
  </div>
)

/** Read-only order summary: photos, qty, totals. Uses the cart's own estimate so it always matches the order that is saved. */
export default function CheckoutSummary({ summary, orderType }) {
  return (
    <section aria-label="ملخص الطلب" className="rounded-card border border-coal-line bg-coal/50 p-5">
      <h2 className="mb-4 text-lg font-bold text-white">ملخص الطلب</h2>
      <ul className="mb-4 max-h-[38vh] space-y-3 overflow-y-auto pe-1">
        {summary.lines.map((l, i) => (
          <li key={i} className="flex items-center gap-3">
            <div className="relative">
              <Thumb src={l.product?.imageUrl} name={l.product?.name} size="h-14 w-14" />
              <span className="absolute -start-1.5 -top-1.5 grid h-6 min-w-[1.5rem] place-items-center rounded-full bg-blood px-1 text-xs font-bold text-white">{l.line.qty}</span>
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate font-bold text-white">{l.product?.name}</p>
              {l.variant?.name && <p className="text-xs text-paper/60">{l.variant.name}</p>}
            </div>
            <p className="font-bold text-paper/90">{formatEGP(l.lineTotal)}</p>
          </li>
        ))}
      </ul>
      <div className="space-y-2 border-t border-coal-line pt-4">
        <Row label="المجموع" value={formatEGP(summary.subtotal)} />
        {summary.discount > 0 && <Row label="الخصم" value={`− ${formatEGP(summary.discount)}`} />}
        <Row label="التوصيل" value={orderType === 'delivery' ? formatEGP(summary.deliveryFee) : 'مجاناً (استلام)'} />
        <div className="border-t border-coal-line pt-3"><Row strong label="الإجمالي" value={formatEGP(summary.total)} /></div>
      </div>
    </section>
  )
}
