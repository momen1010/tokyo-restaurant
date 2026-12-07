import { Link } from 'react-router-dom'
import { num } from '@/shared/lib/format.js'

/** Small line icons, one per menu section. Decorative: the chip label carries the meaning. */
const ICONS = {
  pizza: (
    <>
      <path d="M3 4.5 12 3l9 1.5-9 16.5L3 4.5z" />
      <circle cx="9" cy="8" r="1.1" />
      <circle cx="14.5" cy="9.5" r="1.1" />
      <circle cx="11" cy="13" r="1.1" />
    </>
  ),
  fatayer: (
    <>
      <path d="M12 3.5 21 20H3L12 3.5z" />
      <path d="M7.5 15.5h9" />
    </>
  ),
  sandwiches: (
    <>
      <path d="M3 10.5c0-3 4-5 9-5s9 2 9 5" />
      <path d="M3 13.5h18" />
      <path d="M4 17h16c0 1.7-1.3 3-3 3H7c-1.7 0-3-1.3-3-3z" />
    </>
  ),
  'fatayer-sweet': (
    <>
      <path d="M12 20.5s-7.5-4.6-7.5-10A4.2 4.2 0 0 1 12 8a4.2 4.2 0 0 1 7.5 2.5c0 5.4-7.5 10-7.5 10z" />
      <path d="M9 11.5h6" />
    </>
  ),
  meals: (
    <>
      <circle cx="12" cy="13" r="7" />
      <circle cx="12" cy="13" r="3.5" />
      <path d="M3 4v5M5 4v5M7 4v5M5 9v11" />
    </>
  ),
  pasta: (
    <>
      <path d="M3 11h18c0 4.4-3.6 8-8 8h-2c-4.4 0-8-3.6-8-8z" />
      <path d="M8 7.5c1-1.5 1-3 0-4.5M12 7.5c1-1.5 1-3 0-4.5M16 7.5c1-1.5 1-3 0-4.5" />
    </>
  ),
}

export default function CategoryChips({ categories, counts = {}, className = '' }) {
  if (!categories?.length) return null
  return (
    <nav aria-label="أقسام المنيو" className={className}>
      <ul className="no-scrollbar -mx-4 flex gap-3 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:justify-center sm:px-0">
        {categories.map((c) => (
          <li key={c.id} className="shrink-0">
            <Link
              to={`/menu#${c.id}`}
              className="group flex min-h-[52px] items-center gap-2.5 rounded-full border border-coal-line bg-coal px-4 transition-colors duration-200 hover:border-blood-bright/70 hover:bg-coal-soft focus-visible:border-blood-bright"
            >
              <span
                aria-hidden
                className="grid h-9 w-9 place-items-center rounded-full border border-blood/30 bg-blood/10 text-blood-bright transition-colors duration-200 group-hover:bg-blood group-hover:text-white"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                  {ICONS[c.id] || ICONS.sandwiches}
                </svg>
              </span>
              <span className="text-sm font-bold text-paper group-hover:text-white">{c.name}</span>
              {counts[c.id] ? (
                <span className="num rounded-full bg-coal-soft px-2 py-0.5 text-cap font-bold text-paper-mute">{num(counts[c.id])}</span>
              ) : null}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  )
}
