import { Link } from 'react-router-dom'
import Drawer from '@/shared/ui/Drawer.jsx'
import Price from '@/design/components/Price.jsx'
import { formatEGP } from '@/shared/lib/money.js'
import { num } from '@/shared/lib/format.js'
import { useCart } from '../CartProvider.jsx'
import CartLine from './CartLine.jsx'

function Row({ label, value, hint, strong = false }) {
  return (
    <div className={`flex items-baseline justify-between gap-3 ${strong ? 'text-h3 font-bold text-paper' : 'text-b2 text-paper-dim'}`}>
      <span>
        {label}
        {hint && <span className="ms-1.5 text-cap text-paper-faint">{hint}</span>}
      </span>
      <span className={strong ? 'text-blood-bright' : 'text-paper-dim'}>{value}</span>
    </div>
  )
}

export default function CartDrawer() {
  const { drawerOpen, closeDrawer, ready, items, summary, orderType, setOrderType, setQty, remove, removeInvalid } = useCart()
  const canCheckout = ready && items.length > 0 && !summary.hasIssues
  const count = summary?.itemCount ?? items.length

  return (
    <Drawer open={drawerOpen} onClose={closeDrawer} title="سلتك" badge={count ? num(count) : null}>
      {!ready ? (
        <div className="space-y-3 p-4">
          {[0, 1, 2].map((i) => <div key={i} className="h-20 animate-pulse rounded-lg bg-coal-soft" />)}
        </div>
      ) : items.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-3 p-8 text-center">
          <span className="grid h-20 w-20 place-items-center rounded-pill bg-blood/10 text-blood-bright">
            <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <circle cx="9" cy="21" r="1" /><circle cx="20" cy="21" r="1" />
              <path d="M1 1h4l2.7 13.4a2 2 0 0 0 2 1.6h9.7a2 2 0 0 0 2-1.6L23 6H6" />
            </svg>
          </span>
          <p className="text-h2 font-bold text-paper">السلة فاضية</p>
          <p className="max-w-[22ch] text-b2 text-paper-mute">ابدأ من المنيو، وكل اللي يعجبك هيستناك هنا.</p>
          <Link to="/menu" onClick={closeDrawer}
            className="mt-2 inline-flex min-h-[48px] items-center rounded-pill bg-blood px-6 font-bold text-white transition-colors duration-1 hover:bg-blood-bright">
            تصفح المنيو
          </Link>
        </div>
      ) : (
        <>
          <ul className="flex-1 divide-y divide-coal-hair overflow-y-auto px-4">
            {summary.lines.map((l, i) => (
              <CartLine key={`${l.line.productId}-${l.line.variantId}-${i}`} l={l} index={i} setQty={setQty} remove={remove} />
            ))}
            {summary.hasIssues && (
              <li className="py-3">
                <button type="button" onClick={removeInvalid}
                  className="min-h-[44px] w-full rounded-md border border-blood/50 text-b2 font-bold text-blood-bright transition-colors duration-1 hover:bg-blood/10">
                  حذف العناصر غير المتاحة
                </button>
              </li>
            )}
          </ul>

          <div
            className="space-y-3 border-t border-coal-line bg-black/40 p-4"
            style={{ paddingBottom: 'max(1rem, env(safe-area-inset-bottom))' }}
          >
            <div className="grid grid-cols-2 gap-1 rounded-pill bg-coal-soft p-1" role="group" aria-label="نوع الطلب">
              {[['delivery', 'توصيل'], ['pickup', 'استلام من الفرع']].map(([v, t]) => (
                <button key={v} type="button" aria-pressed={orderType === v} onClick={() => setOrderType(v)}
                  className={`min-h-[40px] rounded-pill text-b2 font-bold transition-colors duration-1 ${
                    orderType === v ? 'bg-blood text-white shadow-red-glow' : 'text-paper-mute hover:text-paper'
                  }`}>
                  {t}
                </button>
              ))}
            </div>

            <div className="space-y-1.5">
              <Row label="المجموع" value={formatEGP(summary.subtotal)} />
              {summary.discount > 0 && <Row label="الخصم" value={`− ${formatEGP(summary.discount)}`} />}
              <Row label="التوصيل" value={orderType === 'delivery' ? formatEGP(summary.deliveryFee) : 'مجاناً'} hint={orderType === 'pickup' ? 'استلام' : null} />
              <div className="mt-1 flex items-baseline justify-between gap-3 border-t border-coal-line pt-2.5">
                <span className="text-h3 font-bold text-paper">الإجمالي</span>
                <Price value={summary.total} size="xl" />
              </div>
            </div>

            {canCheckout ? (
              <Link to="/checkout" onClick={closeDrawer}
                className="flex min-h-[52px] w-full items-center justify-between gap-2 rounded-pill bg-blood px-5 text-h3 font-bold text-white shadow-red-glow transition-colors duration-1 hover:bg-blood-bright">
                <span>إتمام الطلب</span>
                <span className="num text-b2 font-semibold text-white/80">{formatEGP(summary.total)}</span>
              </Link>
            ) : (
              <button type="button" disabled
                className="min-h-[52px] w-full rounded-pill bg-coal-soft text-h3 font-bold text-paper-faint">
                {summary.hasIssues ? 'أصلح العناصر غير المتاحة' : 'إتمام الطلب'}
              </button>
            )}
            <button type="button" onClick={closeDrawer}
              className="min-h-[44px] w-full rounded-pill text-b2 font-bold text-paper-mute transition-colors duration-1 hover:text-paper">
              متابعة التسوق
            </button>
          </div>
        </>
      )}
    </Drawer>
  )
}
