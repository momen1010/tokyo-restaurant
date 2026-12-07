import { useEffect, useState } from 'react'
import Price from '@/design/components/Price.jsx'
import AddButton from '@/design/components/AddButton.jsx'
import { useCart } from '@/features/cart/CartProvider.jsx'
import ProductArt from './ProductArt.jsx'

const BADGE_AR = { popular: 'الأكثر طلباً', new: 'جديد' }

function Sticker({ children, tone = 'red' }) {
  const tones = {
    red: 'bg-blood text-white',
    ink: 'bg-black/80 text-paper border border-coal-line backdrop-blur',
  }
  return (
    <span className={`inline-flex items-center rounded-pill px-2.5 py-1 text-cap font-bold leading-none shadow-1 ${tones[tone]}`}>
      {children}
    </span>
  )
}

/**
 * ProductCard — one component, two layouts.
 *  layout="card" : image-first tile for the desktop grid
 *  layout="row"  : compact list row for phones (the menu is 88 items long;
 *                  a full-bleed photo per item turns it into an endless scroll)
 * The whole photo + text block opens the product sheet; the button adds directly
 * when the item has no choices to make.
 */
export default function ProductCard({ product, onOpen, layout = 'card', priority = false }) {
  const { addItem, openDrawer } = useCart()
  const [added, setAdded] = useState(false)
  const [err, setErr] = useState(null)
  const { name, description, basePrice, isAvailable, variants, addOns, imageUrl, badge } = product
  const needsChoice = variants.length > 0 || addOns.length > 0

  useEffect(() => {
    if (!added) return undefined
    const t = setTimeout(() => setAdded(false), 1600)
    return () => clearTimeout(t)
  }, [added])

  const act = () => {
    if (needsChoice) return onOpen(product)
    const e = addItem({ productId: product.id, variantId: null, addOnIds: [], qty: 1 })
    setErr(e)
    setAdded(!e)
    if (!e) openDrawer()
  }

  const errText =
    err === 'cart-full' ? 'السلة وصلت للحد الأقصى.' : err === 'max-qty' ? 'وصلت للحد الأقصى للكمية.' : ''

  const price = variants.length ? null : basePrice
  const fromPrice = variants.length
    ? Math.min(...variants.map((v) => basePrice + (v.priceDelta || 0)))
    : null

  if (layout === 'row') {
    return (
      <article
        className={`group relative flex items-center gap-3 rounded-lg border border-coal-line bg-coal p-2.5 transition-colors duration-2 ${
          isAvailable ? 'hover:border-blood/60' : 'opacity-55'
        }`}
      >
        <button
          type="button"
          onClick={() => onOpen(product)}
          className="relative h-[88px] w-[88px] shrink-0 overflow-hidden rounded-md bg-coal-soft"
          aria-label={`تفاصيل ${name}`}
        >
          <ProductArt
            name={name}
            src={imageUrl}
            ratio=""
            priority={priority}
            sizes="88px"
            className="h-full w-full rounded-md object-cover"
          />
          {!isAvailable && (
            <span className="absolute inset-0 grid place-items-center rounded-md bg-black/65 text-cap font-bold">خلصان</span>
          )}
        </button>

        <div className="min-w-0 flex-1">
          <div className="flex items-start gap-2">
            <button type="button" onClick={() => onOpen(product)} className="min-w-0 flex-1 text-start">
              <h3 className="truncate text-h3 font-bold leading-snug text-paper">{name}</h3>
              <p className="mt-0.5 line-clamp-2 text-b2 leading-snug text-paper-mute">{description}</p>
            </button>
            {badge && isAvailable && <Sticker>{BADGE_AR[badge]}</Sticker>}
          </div>
          <div className="mt-2 flex items-center justify-between gap-2">
            <span className="flex items-baseline gap-1.5">
              {fromPrice !== null && <span className="text-cap text-paper-mute">من</span>}
              <Price value={price ?? fromPrice} size="md" tone={isAvailable ? 'accent' : 'muted'} />
            </span>
            <AddButton
              variant="icon"
              label={`أضف ${name}`}
              disabled={!isAvailable}
              done={added}
              onClick={act}
            />
          </div>
          {errText && <p role="status" className="mt-1 text-cap text-blood-bright">{errText}</p>}
        </div>
      </article>
    )
  }

  return (
    <article
      className={`group flex h-full flex-col overflow-hidden rounded-lg border border-coal-line bg-coal transition-all duration-3 ease-std ${
        isAvailable ? 'hover:-translate-y-1 hover:border-blood/60 hover:shadow-2' : 'opacity-55'
      }`}
    >
      <button type="button" onClick={() => onOpen(product)} className="block text-start" aria-label={`تفاصيل ${name}`}>
        <div className="relative overflow-hidden">
          <ProductArt
            name={name}
            src={imageUrl}
            priority={priority}
            sizes="(min-width: 1024px) 360px, (min-width: 640px) 45vw, 100vw"
            className="transition-transform duration-3 ease-out group-hover:scale-[1.04]"
          />
          {badge && isAvailable && (
            <span className="absolute start-3 top-3"><Sticker>{BADGE_AR[badge]}</Sticker></span>
          )}
          {!isAvailable && (
            <span className="absolute inset-0 grid place-items-center bg-black/65 text-h3 font-bold">خلصان دلوقتي</span>
          )}
        </div>
        <div className="px-4 pt-4">
          <h3 className="line-clamp-1 text-h3 font-bold text-paper">{name}</h3>
          <p className="mt-1 line-clamp-2 min-h-[2.6em] text-b2 leading-snug text-paper-mute">{description}</p>
        </div>
      </button>

      <div className="mt-auto flex items-center justify-between gap-2 px-4 pb-4 pt-3">
        <span className="flex items-baseline gap-1.5">
          {fromPrice !== null && <span className="text-cap text-paper-mute">من</span>}
          <Price value={price ?? fromPrice} size="lg" tone={isAvailable ? 'accent' : 'muted'} />
        </span>
        <AddButton
          label={needsChoice ? 'اختار' : 'أضف'}
          disabled={!isAvailable}
          done={added}
          onClick={act}
        />
      </div>
      {errText && <p role="status" className="-mt-2 px-4 pb-3 text-cap text-blood-bright">{errText}</p>}
    </article>
  )
}
