import { useEffect, useRef } from 'react'

/** Native <dialog>: built-in focus trap, Esc to close, inert background.
 *  Header and optional footer stay put; the body scrolls on short screens. */
export default function Modal({ open, onClose, title, children, footer }) {
  const ref = useRef(null)
  useEffect(() => {
    const d = ref.current
    if (!d) return
    if (open && !d.open) d.showModal()
    if (!open && d.open) d.close()
  }, [open])

  return (
    <dialog ref={ref} className="tokyo-modal" onClose={onClose}
      onClick={(e) => { if (e.target === ref.current) onClose() }} aria-label={title}>
      <div className="flex max-h-[92dvh] flex-col">
        <div className="flex shrink-0 items-center justify-between gap-3 border-b border-coal-line px-4 py-3">
          <h2 className="truncate text-h2 font-bold text-paper">{title}</h2>
          <button type="button" onClick={onClose} aria-label="إغلاق"
            className="grid h-10 w-10 shrink-0 place-items-center rounded-pill text-paper-dim transition-colors duration-1 hover:bg-coal-soft hover:text-paper">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden>
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">{open ? children : null}</div>
        {footer && <div className="shrink-0 border-t border-coal-line bg-coal">{footer}</div>}
      </div>
    </dialog>
  )
}
