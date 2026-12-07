import { useEffect, useRef, useState } from 'react'
import { num } from '@/shared/lib/format.js'

/**
 * Sticky category chips + scroll-spy.
 * Sections must have id = category id. The active chip scrolls into view
 * horizontally on mobile, and the row shows the item count of each section.
 */
export default function CategoryNav({ categories }) {
  const [active, setActive] = useState(categories[0]?.id)
  const [stuck, setStuck] = useState(false)
  const chips = useRef({})
  const list = useRef(null)
  const nav = useRef(null)

  useEffect(() => { setActive((a) => (categories.some((c) => c.id === a) ? a : categories[0]?.id)) }, [categories])

  useEffect(() => {
    const io = new IntersectionObserver((entries) => {
      const hit = entries.find((e) => e.isIntersecting)
      if (hit) setActive(hit.target.id)
    }, { rootMargin: '-35% 0px -55% 0px' })
    categories.forEach((c) => { const el = document.getElementById(c.id); if (el) io.observe(el) })
    return () => io.disconnect()
  }, [categories])

  // True once the bar is pinned under the header, so it can carry a shadow.
  useEffect(() => {
    const el = nav.current
    if (!el || typeof IntersectionObserver === 'undefined') return undefined
    const sentinel = document.createElement('div')
    sentinel.setAttribute('aria-hidden', 'true')
    el.parentNode.insertBefore(sentinel, el)
    const io = new IntersectionObserver(([e]) => setStuck(!e.isIntersecting), { rootMargin: '-64px 0px 0px 0px' })
    io.observe(sentinel)
    return () => { io.disconnect(); sentinel.remove() }
  }, [])

  // Center the active chip by scrolling ONLY the chip row sideways. (scrollIntoView on a sticky chip also scrolls the page and jumps back to the top of the menu.)
  useEffect(() => {
    const ul = list.current, el = chips.current[active]
    if (!ul || !el) return
    const left = el.offsetLeft - ul.clientWidth / 2 + el.offsetWidth / 2
    ul.scrollTo({ left, behavior: 'smooth' })
  }, [active])

  const go = (id) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })

  return (
    <nav
      ref={nav}
      aria-label="أقسام المنيو"
      className={`sticky top-16 z-30 border-b border-coal-line bg-black/92 backdrop-blur transition-shadow duration-2 ${
        stuck ? 'shadow-[0_12px_24px_-20px_rgba(0,0,0,1)]' : ''
      }`}
    >
      <ul ref={list} className="container-page no-scrollbar flex gap-2 overflow-x-auto py-2.5">
        {categories.map((c) => {
          const on = active === c.id
          return (
            <li key={c.id} className="shrink-0">
              <button
                type="button"
                ref={(el) => { chips.current[c.id] = el }}
                onClick={() => go(c.id)}
                aria-current={on ? 'true' : undefined}
                className={`flex min-h-[40px] items-center gap-1.5 rounded-pill px-4 text-b2 font-bold transition-colors duration-2 ${
                  on
                    ? 'bg-blood text-white'
                    : 'border border-coal-line text-paper-dim hover:border-blood/60 hover:text-paper'
                }`}
              >
                {c.name}
                <span className={`num text-cap font-semibold ${on ? 'text-white/70' : 'text-paper-faint'}`}>
                  {num(c.products.length)}
                </span>
              </button>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
