import { useEffect, useState } from 'react'

const HIDE_KEY = 'tokyo-install-hidden'

/**
 * InstallPrompt — a slim bottom bar, never a card over the menu.
 * It waits until the visitor has actually looked at the site (8s or one
 * screen of scrolling), stays clear of the safe area, and remembers a "no".
 */
export default function InstallPrompt() {
  const [evt, setEvt] = useState(null)
  const [hidden, setHidden] = useState(false)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    try { if (localStorage.getItem(HIDE_KEY) === '1') setHidden(true) } catch { /* ignore */ }
    const onPrompt = (e) => { e.preventDefault(); setEvt(e) }
    const onInstalled = () => { setEvt(null); setHidden(true) }
    window.addEventListener('beforeinstallprompt', onPrompt)
    window.addEventListener('appinstalled', onInstalled)

    const timer = setTimeout(() => setReady(true), 8000)
    const onScroll = () => { if (window.scrollY > 600) setReady(true) }
    window.addEventListener('scroll', onScroll, { passive: true })

    return () => {
      clearTimeout(timer)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('beforeinstallprompt', onPrompt)
      window.removeEventListener('appinstalled', onInstalled)
    }
  }, [])

  if (!evt || hidden || !ready) return null

  const install = async () => {
    try {
      await evt.prompt()
      await evt.userChoice
      setEvt(null)
    } catch { /* user dismissed */ }
  }

  const dismiss = () => {
    setHidden(true)
    try { localStorage.setItem(HIDE_KEY, '1') } catch { /* ignore */ }
  }

  return (
    <div
      className="fixed inset-x-0 bottom-0 z-40 border-t border-coal-line bg-coal/95 backdrop-blur"
      style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
    >
      <div className="container-page flex items-center gap-3 py-2.5">
        <img src="/icons/icon-192.png" alt="" width="36" height="36" className="h-9 w-9 rounded-md" />
        <div className="min-w-0 flex-1">
          <p className="text-b2 font-bold text-paper">ثبّت طوكيو على موبايلك</p>
          <p className="truncate text-cap text-paper-mute">يفتح بنقرة، وأسرع من المتصفح.</p>
        </div>
        <button type="button" onClick={install}
          className="min-h-[36px] shrink-0 rounded-pill bg-blood px-4 text-b2 font-bold text-white transition-colors duration-1 hover:bg-blood-bright">
          ثبّت
        </button>
        <button type="button" onClick={dismiss} aria-label="مش دلوقتي"
          className="grid h-9 w-9 shrink-0 place-items-center rounded-pill text-paper-faint transition-colors duration-1 hover:text-paper">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden>
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </button>
      </div>
    </div>
  )
}
