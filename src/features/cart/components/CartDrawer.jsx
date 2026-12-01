import { Link } from 'react-router-dom'
import Drawer from '@/shared/ui/Drawer.jsx'
import { formatEGP } from '@/shared/lib/money.js'
import { useCart } from '../CartProvider.jsx'
import CartLine from './CartLine.jsx'

const Row = ({ label, value, strong }) => (
  <div className={`flex items-center justify-between ${strong ? 'text-xl font-bold text-white' : 'text-paper/75'}`}>
    <span>{label}</span>
    <span className={strong ? 'text-blood-bright' : ''}>{value}</span>
  </div>
)

export default function CartDrawer() {
  const { drawerOpen, closeDrawer, ready, items, summary, orderType, setOrderType, setQty, remove, removeInvalid } = useCart()
  const canCheckout = ready && items.length > 0 && !summary.hasIssues
  const count = summary?.itemCount ?? items.length

  return (
    <Drawer open={drawerOpen} onClose={closeDrawer} title={count ? `سلتك (${count})` : 'سلتك'}>
      {!ready ? (
        <div className="space-y-3 p-5">{[0, 1].map((i) => <div key={i} className="h-24 animate-pulse rounded-xl bg-coal-soft" />)}</div>
      ) : items.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-4 p-8 text-center">
          <span className="grid h-20 w-20 place-items-center rounded-full bg-blood/10 text-blood-bright">
            <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><circle cx="9" cy="21" r="1" /><circle cx="20" cy="21" r="1" /><path d="M1 1h4l2.7 13.4a2 2 0 0 0 2 1.6h9.7a2 2 0 0 0 2-1.6L23 6H6" /></svg>
          </span>
          <p className="text-lg font-bold text-white">السلة فاضية</p>
          <p className="text-paper/60">ابدأ باختيار حاجة حلوة من المنيو.</p>
          <Link to="/menu" onClick={closeDrawer} className="min-h-[48px] rounded-md bg-blood px-6 py-3 font-bold text-white transition-colors hover:bg-blood-bright">تصفح المنيو</Link>
        </div>
      ) : (
        <>
          <ul className="flex-1 space-y-3 overflow-y-auto p-4">
            {summary.lines.map((l, i) => <CartLine key={`${l.line.productId}-${l.line.variantId}-${i}`} l={l} index={i} setQty={setQty} remove={remove} />)}
            {summary.hasIssues && (
              <button type="button" onClick={removeInvalid} className="min-h-[44px] w-full rounded-md border border-blood/50 font-bold text-blood-bright hover:bg-blood/10">حذف العناصر غير المتاحة</button>
            )}
          </ul>

          <div className="space-y-3 border-t border-coal-line bg-black/30 p-4" style={{ paddingBottom: 'max(1rem, env(safe-area-inset-bottom))' }}>
            <div className="grid grid-cols-2 gap-1 rounded-lg bg-coal p-1" role="group" aria-label="نوع الطلب">
              {[['delivery', 'توصيل'], ['pickup', 'استلام من الفرع']].map(([v, t]) => (
                <button key={v} type="button" aria-pressed={orderType === v} onClick={() => setOrderType(v)}
                  className={`min-h-[44px] rounded-md font-bold transition-colors ${orderType === v ? 'bg-blood text-white shadow-red-glow' : 'text-paper/70 hover:text-white'}`}>{t}</button>
              ))}
            </div>
            <div className="space-y-1.5">
              <Row label="المجموع" value={formatEGP(summary.subtotal)} />
              {summary.discount > 0 && <Row label="الخصم" value={`− ${formatEGP(summary.discount)}`} />}
              <Row label="التوصيل" value={orderType === 'delivery' ? formatEGP(summary.deliveryFee) : 'مجاناً (استلام)'} />
              <div className="border-t border-coal-line pt-2"><Row strong label="الإجمالي" value={formatEGP(summary.total)} /></div>
            </div>
            {canCheckout ? (
              <Link to="/checkout" onClick={closeDrawer} className="block min-h-[52px] w-full rounded-md bg-blood py-3.5 text-center text-lg font-bold text-white shadow-red-glow transition-colors hover:bg-blood-bright">إتمام الطلب ←</Link>
            ) : (
              <button type="button" disabled className="min-h-[52px] w-full rounded-md bg-coal-soft py-3 font-bold text-paper/50">{summary.hasIssues ? 'أصلح العناصر غير المتاحة' : 'إتمام الطلب'}</button>
            )}
            <button type="button" onClick={closeDrawer} className="min-h-[48px] w-full rounded-md border border-coal-line font-bold text-paper/85 transition-colors hover:border-paper/40 hover:text-white">متابعة التسوق</button>
          </div>
        </>
      )}
    </Drawer>
  )
}
