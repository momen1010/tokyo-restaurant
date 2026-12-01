import { useState } from 'react'
import { Link } from 'react-router-dom'
import Button from '@/shared/ui/Button.jsx'
import { formatEGP } from '@/shared/lib/money.js'
import { useMenu } from '@/features/menu/MenuProvider.jsx'
import ProductCard from '@/features/menu/components/ProductCard.jsx'
import ProductModal from '@/features/menu/components/ProductModal.jsx'
import Reveal, { Stagger, StaggerItem } from '@/shared/ui/Reveal.jsx'
import HeroSlider from './components/HeroSlider.jsx'
import CategoryChips from './components/CategoryChips.jsx'
import PromoCards from './components/PromoCards.jsx'
import WhyTokyo from './components/WhyTokyo.jsx'
import Testimonials from './components/Testimonials.jsx'

/** A short, opinionated "most ordered" line-up for the home page. Falls back to the first items per section. */
const PICKS = [
  'pizza-mix-meat',
  'sandwich-zinger',
  'fatira-mix-chicken',
  'pasta-shawarma',
  'pizza-shawarma',
  'sandwich-shawarma-syrian',
  'pizza-margherita',
  'fatira-lahma-mafruma',
]

export default function HomePage() {
  const { categories, products, catalog, sections, loading } = useMenu()
  const [selected, setSelected] = useState(null)

  const counts = sections.reduce((acc, s) => ({ ...acc, [s.id]: s.products.length }), {})
  const picks = PICKS.map((id) => catalog.get(id)).filter((p) => p && p.isAvailable)
  const featured = picks.length ? picks : products.filter((p) => p.isAvailable).slice(0, 8)

  return (
    <>
      <HeroSlider />

      <Reveal>
        <CategoryChips categories={categories} counts={counts} className="container-page pt-8" />
      </Reveal>

      {loading ? (
        <p className="container-page py-14 text-paper/60">جاري تحميل المنيو...</p>
      ) : (
        <>
          <PromoCards />

          {/* Most ordered */}
          <section className="container-page pb-16" aria-labelledby="feat">
            <div className="mb-6 flex items-end justify-between gap-4">
              <div>
                <h2 id="feat" className="text-2xl font-bold sm:text-3xl">الأكثر طلباً</h2>
                <p className="mt-1 text-sm text-paper/60">ابدأ من هنا لو دي أول مرة</p>
              </div>
              <Button to="/menu" variant="ghost" size="sm" className="shrink-0">كل المنيو</Button>
            </div>

            <Stagger className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {featured.map((p) => (
                <StaggerItem key={p.id}>
                  <ProductCard product={p} onOpen={setSelected} />
                </StaggerItem>
              ))}
            </Stagger>

            {/* Category shortcuts */}
            <Stagger className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {sections.map((s) => (
                <StaggerItem key={s.id}>
                  <Link
                    to={`/menu#${s.id}`}
                    className="group flex items-center gap-3 rounded-xl border border-coal-line bg-coal p-4 transition-colors duration-200 hover:border-blood-bright/70"
                  >
                    <img
                      src={s.imageUrl}
                      alt=""
                      loading="lazy"
                      className="h-16 w-16 shrink-0 rounded-lg object-cover"
                    />
                    <span className="min-w-0">
                      <span className="block font-bold text-white">{s.name}</span>
                      <span className="block text-sm text-paper/60">
                        {s.products.length} طبق
                        {s.products.length ? ` · يبدأ من ${formatEGP(Math.min(...s.products.map((p) => p.basePrice)))}` : ''}
                      </span>
                    </span>
                  </Link>
                </StaggerItem>
              ))}
            </Stagger>
          </section>
        </>
      )}

      {/* Sections that don't depend on menu loading */}
      <WhyTokyo />
      <Testimonials />

      <ProductModal product={selected} onClose={() => setSelected(null)} />
    </>
  )
}
