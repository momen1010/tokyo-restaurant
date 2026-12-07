import { useEffect, useMemo, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { useMenu } from './MenuProvider.jsx'
import { filterSections } from './domain/search.js'
import useMediaQuery from '@/shared/hooks/useMediaQuery.js'
import { num } from '@/shared/lib/format.js'
import CategoryNav from './components/CategoryNav.jsx'
import ProductCard from './components/ProductCard.jsx'
import ProductModal from './components/ProductModal.jsx'
import MenuSkeleton from './components/MenuSkeleton.jsx'
import MenuState from './components/MenuState.jsx'

export default function MenuPage() {
  const { sections, loading, error, reload, source } = useMenu()
  const [term, setTerm] = useState('')
  const [selected, setSelected] = useState(null)
  const { hash } = useLocation()
  const wide = useMediaQuery('(min-width: 640px)')
  const shown = useMemo(() => filterSections(sections, term), [sections, term])
  const results = useMemo(() => shown.reduce((n, s) => n + s.products.length, 0), [shown])

  useEffect(() => { // deep link from home/footer: /menu#pasta (after data has rendered)
    if (!loading && hash) document.getElementById(hash.slice(1))?.scrollIntoView({ block: 'start' })
  }, [hash, loading])

  return (
    <>
      <div className="container-page pt-8 pb-6 sm:pt-10">
        <p className="eyebrow">طوكيو</p>
        <h1 className="mt-1 text-d1 font-bold">المنيو</h1>
        <p className="mt-2 max-w-prose text-b1 text-paper-dim">
          سبع أقسام، من الكريب للبيتزا. اختار قسمك من الشريط تحت، أو دوّر على صنف بالاسم.
        </p>

        <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative w-full sm:max-w-sm">
            <svg className="pointer-events-none absolute inset-y-0 start-3.5 my-auto h-5 w-5 text-paper-mute" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
              <circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" />
            </svg>
            <input
              type="search"
              value={term}
              onChange={(e) => setTerm(e.target.value)}
              placeholder="ابحث في المنيو…"
              aria-label="ابحث في المنيو"
              className="min-h-[48px] w-full rounded-pill border border-coal-line bg-coal px-4 ps-11 pe-11 text-b1 text-paper placeholder:text-paper-faint focus:border-blood focus:outline-none focus:ring-2 focus:ring-blood/25"
            />
            {term && (
              <button type="button" aria-label="مسح البحث" onClick={() => setTerm('')}
                className="absolute inset-y-0 end-1.5 my-auto grid h-9 w-9 place-items-center rounded-pill text-paper-mute transition-colors duration-1 hover:bg-coal-soft hover:text-paper">
                ✕
              </button>
            )}
          </div>
          {!loading && !error && (
            <p className="text-b2 text-paper-mute" role="status">
              {term ? <>نتايج البحث: <span className="num font-bold text-paper">{num(results)}</span> صنف</> : <><span className="num font-bold text-paper">{num(results)}</span> صنف في المنيو</>}
            </p>
          )}
        </div>
        {import.meta.env.DEV && source && <p dir="ltr" className="mt-2 text-xs text-paper-faint">dev: menu source = {source}</p>}
      </div>

      {loading && <MenuSkeleton />}
      {!loading && error && <MenuState kind="error" onRetry={reload} detail={import.meta.env.DEV ? error.code : null} />}
      {!loading && !error && sections.length === 0 && <MenuState kind="empty" />}
      {!loading && !error && sections.length > 0 && shown.length === 0 && <MenuState kind="noResults" onClear={() => setTerm('')} />}

      {!loading && !error && shown.length > 0 && (
        <>
          <CategoryNav categories={shown} />
          <div className="container-page space-y-12 py-8 sm:space-y-16 sm:py-10">
            {shown.map((s) => (
              <section key={s.id} id={s.id} aria-labelledby={`h-${s.id}`} className="scroll-mt-36">
                <div className="mb-4 flex flex-wrap items-baseline gap-x-3 gap-y-1 border-s-2 border-blood-bright ps-3">
                  <h2 id={`h-${s.id}`} className="text-d2 font-bold">{s.name}</h2>
                  {s.tagline && <span className="text-b2 text-paper-mute">{s.tagline}</span>}
                  <span className="ms-auto shrink-0 rounded-pill border border-coal-line px-2.5 py-1 text-cap text-paper-mute">
                    <span className="num">{num(s.products.length)}</span> صنف
                  </span>
                </div>

                {wide ? (
                  <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                    {s.products.map((p, i) => (
                      <ProductCard key={p.id} product={p} onOpen={setSelected} layout="card" priority={i < 3 && s.id === shown[0].id} />
                    ))}
                  </div>
                ) : (
                  <div className="space-y-2">
                    {s.products.map((p, i) => (
                      <ProductCard key={p.id} product={p} onOpen={setSelected} layout="row" priority={i < 4 && s.id === shown[0].id} />
                    ))}
                  </div>
                )}
              </section>
            ))}
          </div>
        </>
      )}
      <ProductModal product={selected} onClose={() => setSelected(null)} />
    </>
  )
}
