import { useEffect, useRef, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { initializeApp, getApps, getApp } from 'firebase/app'
import { getAuth, signInWithCustomToken } from 'firebase/auth'
import { getFirestore, doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore'
import { firebaseConfig, isFirebaseConfigured } from '@/shared/firebase/client.js'
import { formatEGP } from '@/shared/lib/money.js'
import { STATUS_LABEL_AR } from '@/features/admin/data/orderStatus.js'
import LiveMap from '@/features/tracking/components/LiveMap.jsx'
import ThemeToggle from '@/app/theme/ThemeToggle.jsx'

const SHARE_MS = 10000
const DRIVER_APP = 'tokyo-driver'

const fmtLeft = (ms) => {
  if (ms <= 0) return 'خلص'
  const total = Math.floor(ms / 60000)
  const h = Math.floor(total / 60)
  const m = total % 60
  if (h && m) return `${h} ساعة و${m} دقيقة`
  if (h) return `${h} ساعة`
  return `${m} دقيقة`
}

/** Driver — the link the owner sends is a short-lived token (/d/<token>), not a
 *  data blob. The server trades it for a session that can see only this order. */
export default function DriverPage() {
  const { token } = useParams()
  const [phase, setPhase] = useState('opening') // opening | ready | invalid | expired
  const [order, setOrder] = useState(null)
  const [expiresAt, setExpiresAt] = useState(null)
  const [stage, setStage] = useState(null)
  const [pos, setPos] = useState(null)
  const [watching, setWatching] = useState(false)
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)
  const watchId = useRef(null)
  const lastSent = useRef(0)
  const drvDb = useRef(null)

  useEffect(() => {
    let alive = true
    const open = async () => {
      try {
        const res = await fetch('/api/driver-session', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ token }),
        })
        const data = await res.json().catch(() => ({}))
        if (!alive) return
        if (!res.ok) {
          setPhase(res.status === 410 ? 'expired' : 'invalid')
          return
        }
        if (isFirebaseConfigured) {
          // own Firebase app instance: a driver link must not replace the
          // owner's admin session (or anything else) in this browser
          const dapp = getApps().some((a) => a.name === DRIVER_APP) ? getApp(DRIVER_APP) : initializeApp(firebaseConfig, DRIVER_APP)
          await signInWithCustomToken(getAuth(dapp), data.token)
          drvDb.current = getFirestore(dapp)
          const snap = await getDoc(doc(drvDb.current, 'orders', data.orderId))
          if (!alive) return
          setOrder(snap.exists() ? { id: snap.id, ...snap.data() } : null)
        }
        setExpiresAt(Number(data.expiresAt) || null)
        setPhase('ready')
      } catch {
        if (alive) setPhase('invalid')
      }
    }
    open()
    return () => { alive = false }
  }, [token])

  useEffect(() => () => { if (watchId.current != null) navigator.geolocation.clearWatch(watchId.current) }, [])

  // stop sharing by itself when the link expires
  useEffect(() => {
    if (!expiresAt) return undefined
    const left = expiresAt - Date.now()
    if (left <= 0) return undefined
    const t = setTimeout(() => {
      if (watchId.current != null) { navigator.geolocation.clearWatch(watchId.current); watchId.current = null }
      setWatching(false)
      setPhase('expired')
    }, left)
    return () => clearTimeout(t)
  }, [expiresAt])

  const push = async (patch) => {
    if (!drvDb.current || !order) return
    await setDoc(doc(drvDb.current, 'deliveries', order.id), { ...patch, updatedAt: serverTimestamp() }, { merge: true })
  }

  const startWatch = () => {
    if (!navigator.geolocation) { setErr('المتصفح مش بيدعم تحديد الموقع.'); return }
    if (watchId.current != null) navigator.geolocation.clearWatch(watchId.current)
    watchId.current = navigator.geolocation.watchPosition(
      (p) => {
        const next = { lat: Number(p.coords.latitude.toFixed(6)), lng: Number(p.coords.longitude.toFixed(6)), at: Date.now() }
        setPos(next)
        setErr('')
        if (Date.now() - lastSent.current > SHARE_MS) {
          lastSent.current = Date.now()
          push({ ...next, stage: 'heading', expireAt: Date.now() + 6 * 3600000 }).catch(() => {})
        }
      },
      () => setErr('مش قادرين نجيب موقعك — اسمح للمتصفح بالوصول للموقع.'),
      { enableHighAccuracy: true, maximumAge: 10000, timeout: 15000 },
    )
    setWatching(true)
  }

  const begin = async () => {
    setBusy(true)
    try {
      await push({ stage: 'heading', at: Date.now(), expireAt: Date.now() + 6 * 3600000 })
      setStage('heading')
      startWatch()
    } catch { setErr('مش قادرين نبدأ — اللينك ممكن يكون خلص.') }
    setBusy(false)
  }

  const arrived = async () => {
    setBusy(true)
    try {
      await push({ stage: 'arrived', at: Date.now(), ...(pos || {}), expireAt: Date.now() + 30 * 60000 })
      setStage('arrived')
      if (watchId.current != null) { navigator.geolocation.clearWatch(watchId.current); watchId.current = null }
      setWatching(false)
    } catch { setErr('مش قادرين نسجّل الوصول — جرّب تاني.') }
    setBusy(false)
  }

  const stopShare = () => {
    if (watchId.current != null) { navigator.geolocation.clearWatch(watchId.current); watchId.current = null }
    setWatching(false)
  }

  const mapsHref = order?.customer?.address
    ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(order.customer.address)}`
    : null

  if (phase === 'opening') {
    return (
      <main className="container-page py-16 text-center text-paper/60">بنجهّز الطلب…</main>
    )
  }

  if (phase === 'invalid' || phase === 'expired') {
    return (
      <main className="container-page max-w-lg py-16">
        <h1 className="text-3xl font-bold text-paper">{phase === 'expired' ? 'اللينك خلص' : 'اللينك مش صالح'}</h1>
        <p className="mt-4 rounded-card border border-coal-line bg-coal/40 p-5 text-paper/70">
          {phase === 'expired'
            ? 'اللينك ده كان مخصص لطلب واحد ومدته خلصت. كلّم المطعم يبعتلك لينك جديد.'
            : 'اللينك ده مش شغال أو اتلغى. كلّم المطعم يبعتلك لينك جديد.'}
        </p>
      </main>
    )
  }

  const c = order?.customer || {}
  const left = expiresAt ? expiresAt - Date.now() : null

  return (
    <main className="container-page max-w-lg py-10 sm:py-14">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-blood-bright">للسواق</p>
          <h1 className="mt-1 text-3xl font-bold text-paper">توصيل طلب</h1>
        </div>
        <ThemeToggle />
      </div>
      <p className="mt-2 text-sm text-paper/60">اضغط ابدأ التوصيل وسيب الصفحة مفتوحة، العميل هيشوف مكانك على الخريطة.</p>

      <div className="mt-6 rounded-card border border-coal-line bg-coal/40 p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-bold text-paper" dir="ltr">#{order?.orderNumber || order?.id?.slice(0, 8)}</span>
          <span className={`rounded-md px-2 py-0.5 text-xs font-bold ${stage === 'arrived' ? 'bg-emerald-500 text-white' : stage === 'heading' ? 'bg-blood text-white' : 'bg-coal-soft text-paper/60'}`}>
            {stage === 'arrived' ? 'وصل' : stage === 'heading' ? 'في الطريق' : 'لسه مبدأش'}
          </span>
        </div>
        <dl className="mt-4 space-y-2 text-sm">
          <div className="flex justify-between gap-3"><dt className="text-paper/65">الحالة في النظام</dt><dd className="font-bold text-paper/80">{STATUS_LABEL_AR[order?.status] || '—'}</dd></div>
          <div className="flex justify-between gap-3"><dt className="text-paper/65">العميل</dt><dd className="font-bold text-paper">{c.name || '—'}</dd></div>
          <div className="flex justify-between gap-3"><dt className="text-paper/65">الموبايل</dt>
            <dd>{c.phone ? <a className="font-bold text-blood-bright underline" dir="ltr" href={`tel:${c.phone}`}>{c.phone}</a> : '—'}</dd>
          </div>
          <div className="flex justify-between gap-3"><dt className="text-paper/65">النوع</dt><dd className="font-bold text-paper/80">{order?.orderType === 'pickup' ? 'استلام من الفرع' : 'توصيل'}</dd></div>
          <div className="flex flex-col gap-1"><dt className="text-paper/65">العنوان</dt><dd className="font-bold leading-relaxed text-paper/80">{c.address || '—'}</dd></div>
          <div className="flex justify-between gap-3"><dt className="text-paper/65">الدفع</dt><dd className="font-bold text-paper/80">{order?.paymentMethod === 'cash' ? 'كاش عند الاستلام' : 'مدفوع أونلاين'}</dd></div>
          <div className="flex justify-between gap-3"><dt className="text-paper/65">الإجمالي</dt><dd className="font-bold text-paper">{formatEGP(order?.total || 0)}</dd></div>
        </dl>
        {mapsHref && (
          <a href={mapsHref} target="_blank" rel="noreferrer" className="mt-4 inline-flex items-center gap-1.5 text-sm font-bold text-blood-bright">
            افتح العنوان على خرائط جوجل
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M18 13v6H6V6h6"/><path d="M15 3h6v6"/><path d="M10 14L21 3"/></svg>
          </a>
        )}
        {left != null && (
          <p className="mt-4 border-t border-coal-line pt-3 text-xs text-paper/65">
            اللينك ده للطلب ده بس، وبيقفل بعد {fmtLeft(left)}.
          </p>
        )}
      </div>

      <div className="mt-4 grid gap-2 sm:grid-cols-2">
        <button type="button" onClick={begin} disabled={busy} className="min-h-[48px] rounded-md bg-blood px-4 font-bold text-white hover:bg-blood-bright disabled:opacity-50">
          {stage === 'heading' ? 'إعادة تشغيل المشاركة' : 'ابدأ التوصيل'}
        </button>
        <button type="button" onClick={arrived} disabled={busy || stage === 'arrived'} className="min-h-[48px] rounded-md bg-emerald-600 px-4 font-bold text-white hover:bg-emerald-500 disabled:opacity-50">
          وصلت للعميل
        </button>
      </div>
      {watching && (
        <button type="button" onClick={stopShare} className="mt-2 text-xs font-semibold text-paper/60 underline">وقّف مشاركة الموقع</button>
      )}
      {err && <p className="mt-3 text-sm font-semibold text-blood-bright" role="alert">{err}</p>}

      {pos && (
        <div className="mt-5">
          <LiveMap center={pos} zoom={16} markers={[{ lat: pos.lat, lng: pos.lng, tone: '#E11D2E', label: 'مكانك' }]} height={200} />
          <p className="mt-2 text-xs text-paper/65">
            {watching ? 'موقعك بيتبعت للعميل كل ١٠ ثواني، وبيوقف لوحده لما اللينك يخلص أو تسجّل الوصول.' : 'مشاركة الموقع متوقفة.'}
          </p>
        </div>
      )}

      <p className="mt-8 text-center text-xs text-paper/40">
        <Link to="/" className="underline">طوكيو | TOKYO</Link>
      </p>
    </main>
  )
}
