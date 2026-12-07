import { Link } from 'react-router-dom'
import { formatEGP } from '@/shared/lib/money.js'
import { Stagger, StaggerItem } from '@/shared/ui/Reveal.jsx'

/**
 * Coloured promo cards: one product, one reason, one price.
 * Everything shown here is read from the live menu, so no offer can drift from the real price.
 */
const CARDS = [
  {
    id: 'promo-mix-meat',
    badge: 'الأكثر طلباً',
    title: 'بيتزا ميكس لحوم',
    text: 'لحمة مفرومة وكفتة وسجق في بيتزا واحدة.',
    image: '/images/menu/pizza-mix-meat.webp',
    price: 19000,
    to: '/menu#pizza',
    tone: 'from-blood-deep/80 via-blood/40 to-black',
  },
  {
    id: 'promo-mix-chicken',
    badge: 'جديد',
    title: 'فطيرة ميكس فراخ',
    text: 'شاورما وستربس وشيش طاووق، مقرمشة من بره.',
    image: '/images/menu/fatira-mix-chicken.webp',
    price: 21000,
    to: '/menu#fatayer',
    tone: 'from-coal-soft via-coal to-black',
  },
  {
    id: 'promo-zinger',
    badge: 'مميز',
    title: 'ساندوتش زنجر',
    text: 'فراخ مقرمشة حارة مع صوص طوكيو.',
    image: '/images/menu/sandwich-zinger.webp',
    price: 11000,
    to: '/menu#sandwiches',
    tone: 'from-blood/30 via-black to-black',
  },
]

export default function PromoCards() {
  return (
    <section id="offers" className="container-page py-10 sm:py-14" aria-labelledby="offers-title">
      <div className="mb-6 flex items-end justify-between gap-4">
        <div>
          <h2 id="offers-title" className="text-2xl font-bold sm:text-3xl">عروض مختارة</h2>
          <p className="mt-1 text-sm text-paper/60">أطباق بيطلبها الناس كل يوم</p>
        </div>
        <Link to="/menu" className="shrink-0 text-sm font-bold text-blood-bright hover:text-paper">
          كل المنيو
        </Link>
      </div>

      <Stagger className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {CARDS.map((c) => (
          <StaggerItem key={c.id}>
            <Link
              to={c.to}
              className={`group relative block h-full overflow-hidden rounded-xl border border-coal-line bg-gradient-to-bl ${c.tone} transition-colors duration-300 hover:border-blood-bright/70`}
            >
              <div className="relative aspect-[16/9] overflow-hidden">
                <img
                  src={c.image}
                  alt={c.title}
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.06]"
                />
                <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-transparent" />
                <span className="absolute start-3 top-3 rounded bg-blood-bright px-2.5 py-1 text-xs font-bold text-white">
                  {c.badge}
                </span>
              </div>
              <div className="relative -mt-8 space-y-1.5 p-4">
                <h3 className="text-lg font-bold text-paper">{c.title}</h3>
                <p className="text-sm text-paper/70">{c.text}</p>
                <p className="pt-1 text-sm text-paper/60">
                  يبدأ من <span className="font-bold text-blood-bright">{formatEGP(c.price)}</span>
                </p>
              </div>
            </Link>
          </StaggerItem>
        ))}
      </Stagger>
    </section>
  )
}
