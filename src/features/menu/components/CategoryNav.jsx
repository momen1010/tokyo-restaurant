import { useEffect, useRef, useState } from 'react'

/** Sticky chips + scroll-spy. Sections must have id = category id. Active chip scrolls into view on mobile. */
export default function CategoryNav({ categories }) {
  const [active, setActive] = useState(categories[0]?.id)
  const chips = useRef({})
  const list = useRef(null)

  useEffect(() => { setActive((a) => (categories.some((c) => c.id === a) ? a : categories[0]?.id)) }, [categories])

  useEffect(() => {
    const io = new IntersectionObserver((entries) => {
      const hit = entries.find((e) => e.isIntersecting)
      if (hit) setActive(hit.target.id)
    }, { rootMargin: '-35% 0px -55% 0px' })
    categories.forEach((c) => { const el = document.getElementById(c.id); if (el) io.observe(el) })
    return () => io.disconnect()
  }, [categories])

  // Center the active chip by scrolling ONLY the chip row sideways. (scrollIntoView on a sticky chip also scrolls the page and jumps back to the top of the menu.)
  useEffect(() => {
    const ul = list.current, el = chips.current[active]
    if (!ul || !el) return
    const left = el.offsetLeft - ul.clientWidth / 2 + el.offsetWidth / 2
    ul.scrollTo({ left, behavior: 'smooth' })
  }, [active])

  const go = (id) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })

  return (
    <nav aria-label="أقسام المنيو" className="sticky top-16 z-30 border-b border-coal-line bg-black/90 backdrop-blur">
      <ul ref={list} className="container-page no-scrollbar flex gap-2 overflow-x-auto py-3">
        {categories.map((c) => (
          <li key={c.id} className="shrink-0">
            <button type="button" ref={(el) => { chips.current[c.id] = el }} onClick={() => go(c.id)}
              aria-current={active === c.id ? 'true' : undefined}
              className={`min-h-[44px] rounded-full px-5 font-bold transition-colors ${active === c.id ? 'bg-blood text-white' : 'border border-coal-line text-paper/80 hover:border-blood-bright'}`}>
              {c.name}
            </button>
          </li>
        ))}
      </ul>
    </nav>
  )
}