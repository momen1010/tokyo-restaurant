import { useEffect, useState } from 'react'

const HIDE_KEY = 'tokyo-install-hidden'

/** InstallPrompt — small "ثبّت التطبيق" card, only when the browser offers install. */
export default function InstallPrompt() {
  const [evt, setEvt] = useState(null)
  const [hidden, setHidden] = useState(false)

  useEffect(() => {
    try { if (localStorage.getItem(HIDE_KEY) === '1') setHidden(true) } catch { /* ignore */ }
    const onPrompt = (e) => { e.preventDefault(); setEvt(e) }
    const onInstalled = () => { setEvt(null); setHidden(true) }
    window.addEventListener('beforeinstallprompt', onPrompt)
    window.addEventListener('appinstalled', onInstalled)
    return () => {
      window.removeEventListener('beforeinstallprompt', onPrompt)
      window.removeEventListener('appinstalled', onInstalled)
    }
  }, [])

  if (!evt || hidden) return null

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
    <div className="fixed bottom-4 start-3 z-40 w-[min(20rem,calc(100vw-1.5rem))] rounded-card border border-coal-line bg-coal p-3 shadow-glow">
      <div className="flex items-start gap-2">
        <img src="/icons/icon-192.png" alt="" className="h-9 w-9 rounded-md" />
        <div className="min-w-0 flex-1">
          <p className="font-display text-sm font-bold text-white">ثبّت طوكيو على موبايلك</p>
          <p className="mt-0.5 text-xs text-paper/50">تطبيق بيفتح بنقرة، وأسرع من المتصفح.</p>
          <div className="mt-2 flex gap-2">
            <button type="button" onClick={install} className="rounded-md bg-blood px-3 py-1 text-xs font-bold text-white">ثبّت</button>
            <button type="button" onClick={dismiss} className="rounded-md border border-coal-line px-3 py-1 text-xs font-bold text-paper/70">مش دلوقتي</button>
          </div>
        </div>
      </div>
    </div>
  )
}
