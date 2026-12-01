import { useCallback, useEffect, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import Button from '@/shared/ui/Button.jsx'
import Wordmark from '@/shared/ui/Wordmark.jsx'
import { formatEGP } from '@/shared/lib/money.js'

/**
 * The offer banner: one hero product shot, one headline, one action.
 * All prices come from the live menu so the banner can never disagree with the cards.
 */
const SLIDES = [
  {
    id: 'mix-meat',
    badge: 'الأكثر طلباً',
    title: 'بيتزا ميكس لحوم',
    subtitle: 'لحمة مفرومة وكفتة وسجق في بيتزا واحدة.. من الفرن على طول.',
    image: '/images/menu/pizza-mix-meat.webp',
    price: 19000,
    to: '/menu#pizza',
    cta: 'اطلب دلوقتي',
  },
  {
    id: 'zinger',
    badge: 'الأكثر طلباً',
    title: 'ساندوتش زنجر',
    subtitle: 'فراخ مقرمشة حارة مع صوص طوكيو.. لقمة واحدة تكفي تجربها.',
    image: '/images/menu/sandwich-zinger.webp',
    price: 11000,
    to: '/menu#sandwiches',
    cta: 'اطلب دلوقتي',
  },
  {
    id: 'mix-chicken',
    badge: 'جديد',
    title: 'فطيرة ميكس فراخ',
    subtitle: 'شاورما وستربس وشيش طاووق في فطيرة واحدة، مقرمشة من بره وسايحة من جوّه.',
    image: '/images/menu/fatira-mix-chicken.webp',
    price: 21000,
    to: '/menu#fatayer',
    cta: 'اطلب دلوقتي',
  },
  {
    id: 'pasta',
    badge: 'الأكثر طلباً',
    title: 'مكرونة شاورما فراخ',
    subtitle: 'صوص كريمي وشاورما فراخ وجبنة سايحة.. صوص على قد المزاج.',
    image: '/images/menu/pasta-shawarma.webp',
    price: 12500,
    to: '/menu#pasta',
    cta: 'اطلب دلوقتي',
  },
]

const INTERVAL = 7000

export default function HeroSlider() {
  const [i, setI] = useState(0)
  const [paused, setPaused] = useState(false)
  const reduce = useReducedMotion()
  const s = SLIDES[i]
  const go = useCallback((n) => setI((n + SLIDES.length) % SLIDES.length), [])

  useEffect(() => {
    if (paused || reduce) return undefined
    const t = setInterval(() => setI((n) => (n + 1) % SLIDES.length), INTERVAL)
    return () => clearInterval(t)
  }, [paused, reduce])

  return (
    <section
      aria-roledescription="carousel"
      aria-label="عروض طوكيو"
      className="relative overflow-hidden"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <div className="container-page pt-5 sm:pt-8">
        <div className="relative isolate overflow-hidden rounded-2xl border border-coal-line bg-coal grain">
          {/* red wash */}
          <div aria-hidden className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_78%_45%,rgba(225,29,46,0.28),transparent_58%)]" />
          <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-l from-transparent via-black/40 to-black/80" />

          <div className="grid items-center gap-6 p-6 sm:p-9 lg:grid-cols-[1.05fr_1fr] lg:gap-10 lg:p-12">
            {/* Copy */}
            <div className="order-2 lg:order-1">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={s.id}
                  initial={reduce ? false : { opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reduce ? {} : { opacity: 0, y: -10 }}
                  transition={{ duration: 0.4, ease: [0.2, 0.7, 0.2, 1] }}
                >
                  <span className="inline-flex items-center gap-2 rounded-md border border-blood/40 bg-blood/10 px-3 py-1 text-xs font-bold text-blood-bright sm:text-sm">
                    <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-blood-bright" />
                    {s.badge}
                  </span>

                  <Wordmark size="sm" className="mt-5" />

                  <h1 className="mt-4 text-3xl font-bold leading-tight text-white sm:text-4xl lg:text-5xl">
                    {s.title}
                  </h1>
                  <p className="mt-3 max-w-md text-sm leading-relaxed text-paper/70 sm:text-base">
                    {s.subtitle}
                  </p>

                  <div className="mt-6 flex flex-wrap items-center gap-3">
                    <Button to={s.to} size="lg">{s.cta}</Button>
                    <Button to="/menu" variant="ghost" size="lg">شوف المنيو</Button>
                  </div>

                  <p className="mt-5 text-sm text-paper/60">
                    يبدأ من{' '}
                    <span className="text-lg font-bold text-blood-bright">{formatEGP(s.price)}</span>
                  </p>
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Product shot */}
            <div className="relative order-1 lg:order-2">
              <div aria-hidden className="absolute inset-6 -z-10 rounded-full bg-blood/20 blur-3xl" />
              <div className="relative mx-auto aspect-[4/3] w-full max-w-lg overflow-hidden rounded-xl border border-coal-line bg-black">
                <AnimatePresence mode="popLayout" initial={false}>
                  <motion.img
                    key={s.id}
                    src={s.image}
                    alt={s.title}
                    loading="eager"
                    decoding="async"
                    className="absolute inset-0 h-full w-full object-cover"
                    initial={reduce ? false : { opacity: 0, scale: 1.04 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={reduce ? {} : { opacity: 0 }}
                    transition={{ duration: 0.55, ease: [0.2, 0.7, 0.2, 1] }}
                  />
                </AnimatePresence>
                <div aria-hidden className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent" />
              </div>
            </div>
          </div>

          {/* Arrows */}
          <button
            type="button"
            onClick={() => go(i - 1)}
            aria-label="العرض السابق"
            className="absolute end-2 top-1/2 z-10 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full border border-coal-line bg-black/70 text-paper backdrop-blur transition-colors hover:border-blood-bright hover:text-white sm:end-3"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <path d="m9 6 6 6-6 6" />
            </svg>
          </button>
          <button
            type="button"
            onClick={() => go(i + 1)}
            aria-label="العرض التالي"
            className="absolute start-2 top-1/2 z-10 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full border border-coal-line bg-black/70 text-paper backdrop-blur transition-colors hover:border-blood-bright hover:text-white sm:start-3"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <path d="m15 6-6 6 6 6" />
            </svg>
          </button>

          {/* Dots */}
          <div className="absolute bottom-3 start-1/2 z-10 flex -translate-x-1/2 items-center gap-1" role="group" aria-label="اختيار العرض">
            {SLIDES.map((x, n) => (
              <button
                key={x.id}
                type="button"
                onClick={() => setI(n)}
                aria-label={`العرض ${n + 1}: ${x.title}`}
                aria-current={n === i ? 'true' : undefined}
                className="grid h-10 w-7 place-items-center"
              >
                <span
                  className={`h-1.5 rounded-full transition-all duration-300 ${
                    n === i ? 'w-6 bg-blood-bright' : 'w-1.5 bg-paper/40 hover:bg-paper/70'
                  }`}
                />
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
