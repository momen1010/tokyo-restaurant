import { useEffect, useRef } from 'react'

/** Side sheet on the native <dialog>: focus trap, Esc, inert background. Slides in from the end edge. */
export default function Drawer({ open, onClose, title, badge, children }) {
  const ref = useRef(null)
  useEffect(() => {
    const d = ref.current
    if (!d) return
    if (open && !d.open) d.showModal()
    if (!open && d.open) d.close()
  }, [open])
  return (
    <dialog ref={ref} className="tokyo-drawer" onClose={onClose} aria-label={title}
      onClick={(e) => { if (e.target === ref.current) onClose() }}>
      <div className="flex h-full flex-col">
        <div className="flex items-center justify-between gap-3 border-b border-coal-line px-4 py-3.5">
          <h2 className="flex items-baseline gap-2 text-h2 font-bold text-paper">
            {title}
            {badge != null && (
              <span className="num rounded-pill bg-blood px-2 py-0.5 text-cap font-bold text-white">{badge}</span>
            )}
          </h2>
          <button type="button" onClick={onClose} aria-label="إغلاق"
            className="grid h-10 w-10 place-items-center rounded-pill text-paper-dim transition-colors duration-1 hover:bg-coal-soft hover:text-paper">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden>
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
        </div>
        {children}
      </div>
    </dialog>
  )
}
