import { useState } from 'react'
import Modal from '@/shared/ui/Modal.jsx'
import Price from '@/design/components/Price.jsx'
import { formatEGP } from '@/shared/lib/money.js'
import { num } from '@/shared/lib/format.js'
import { LIMITS, resolveLine, addOnPrice } from '../../cart/domain/cartMath.js'
import { useCart } from '../../cart/CartProvider.jsx'
import ProductArt from './ProductArt.jsx'

const ERR_AR = {
  'cart-full': 'السلة وصلت للحد الأقصى من الأصناف.',
  'max-qty': 'وصلت للحد الأقصى للكمية.',
  'invalid-item': 'اختيار غير صالح.',
}

const Tick = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d="M20 6 9 17l-5-5" />
  </svg>
)

function Body({ product, onClose }) {
  const { addItem, openDrawer } = useCart()
  const [variantId, setVariantId] = useState(product.variants[0]?.id ?? null)
  const [addOnIds, setAddOnIds] = useState([])
  const [qty, setQty] = useState(1)
  const [err, setErr] = useState(null)

  const toggle = (id) => setAddOnIds((a) => (a.includes(id) ? a.filter((x) => x !== id) : [...a, id]))
  // Display-only estimate through the same pure domain code the cart uses. The server re-prices the real order.
  const preview = resolveLine({ productId: product.id, variantId, addOnIds, qty }, new Map([[product.id, product]]))

  const add = () => {
    const e = addItem({ productId: product.id, variantId, addOnIds, qty })
    setErr(e)
    if (!e) { onClose(); openDrawer() }
  }

  const footer = (
    <div className="sticky bottom-0 z-10 flex items-center gap-3 border-t border-coal-line bg-coal p-3" style={{ paddingBottom: 'max(0.75rem, env(safe-area-inset-bottom))' }}>
      <div className="flex shrink-0 items-center rounded-pill border border-coal-line bg-black/40">
        <button type="button" aria-label="تقليل" onClick={() => setQty((q) => Math.max(1, q - 1))}
          className="grid h-11 w-10 place-items-center rounded-pill text-xl leading-none text-paper-dim transition-colors duration-1 hover:text-white">−</button>
        <span className="num w-7 text-center font-bold" aria-live="polite">{num(qty)}</span>
        <button type="button" aria-label="زيادة" disabled={qty >= LIMITS.MAX_QTY} onClick={() => setQty((q) => Math.min(LIMITS.MAX_QTY, q + 1))}
          className="grid h-11 w-10 place-items-center rounded-pill text-xl leading-none text-paper-dim transition-colors duration-1 hover:text-white disabled:opacity-40">+</button>
      </div>
      <button type="button" disabled={!!preview.issue} onClick={add}
        className="flex min-h-[48px] flex-1 items-center justify-between gap-2 rounded-pill bg-blood px-4 font-bold text-white transition-colors duration-1 hover:bg-blood-bright disabled:bg-coal-soft disabled:text-paper-faint">
        <span>إضافة للسلة</span>
        {!preview.issue && <span className="num text-b2 font-semibold text-white/85">{formatEGP(preview.lineTotal)}</span>}
      </button>
    </div>
  )

  return (
    <>
      <div className="p-4">
        <ProductArt name={product.name} src={product.imageUrl} priority sizes="(min-width: 640px) 480px, 92vw" className="rounded-lg" />
        {product.description && <p className="mt-3 text-b1 text-paper-dim">{product.description}</p>}

        {product.variants.length > 0 && (
          <fieldset className="mt-4">
            <legend className="mb-2 text-b2 font-bold text-paper">الحجم</legend>
            <div className="grid grid-cols-2 gap-2">
              {product.variants.map((v) => {
                const on = variantId === v.id
                return (
                  <button key={v.id} type="button" aria-pressed={on} onClick={() => setVariantId(v.id)}
                    className={`flex min-h-[56px] items-center justify-between gap-2 rounded-md border px-3 text-start transition-colors duration-1 ${
                      on ? 'border-blood bg-blood/15' : 'border-coal-line hover:border-paper/30'
                    }`}>
                    <span className="font-bold text-paper">{v.name}</span>
                    <Price value={product.basePrice + (v.priceDelta || 0)} size="sm" tone={on ? 'accent' : 'muted'} />
                  </button>
                )
              })}
            </div>
          </fieldset>
        )}

        {product.addOns.length > 0 && (
          <fieldset className="mt-5">
            <legend className="mb-1 text-b2 font-bold text-paper">إضافات <span className="font-normal text-paper-mute">(اختياري)</span></legend>
            <div className="divide-y divide-coal-hair">
              {product.addOns.map((a) => {
                const on = addOnIds.includes(a.id)
                return (
                  <label key={a.id} className="flex min-h-[48px] cursor-pointer items-center gap-3 py-1">
                    <span className={`grid h-5 w-5 shrink-0 place-items-center rounded-[6px] border transition-colors duration-1 ${
                      on ? 'border-blood bg-blood text-white' : 'border-coal-line bg-black/40 text-transparent'
                    }`}>
                      <Tick />
                    </span>
                    <input type="checkbox" className="sr-only" checked={on} onChange={() => toggle(a.id)} />
                    <span className="flex-1 text-b1 text-paper-dim">{a.name}</span>
                    <span className="num text-b2 font-semibold text-paper-mute">+{formatEGP(addOnPrice(a, variantId))}</span>
                  </label>
                )
              })}
            </div>
          </fieldset>
        )}

        {err && <p role="alert" className="mt-3 text-b2 text-blood-bright">{ERR_AR[err]}</p>}
        <p className="mt-3 text-cap text-paper-faint">السعر تقديري، والإجمالي النهائي بيتحسب عند تأكيد الطلب.</p>
      </div>
      {footer}
    </>
  )
}

export default function ProductModal({ product, onClose }) {
  return (
    <Modal open={!!product} onClose={onClose} title={product?.name ?? ''}>
      {product && <Body key={product.id} product={product} onClose={onClose} />}
    </Modal>
  )
}
