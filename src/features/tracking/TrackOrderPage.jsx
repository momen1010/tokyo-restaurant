import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { useAuth } from '@/features/auth/AuthProvider.jsx'
import { useMenu } from '@/features/menu/MenuProvider.jsx'
import { formatEGP } from '@/shared/lib/money.js'
import { subscribeMyOrders, subscribeTracking, subscribeDelivery } from './data/trackingRepo.js'
import LiveMap from './components/LiveMap.jsx'
import { distanceMeters, etaMinutes, kmLabel } from './lib/geo.js'
import { enablePush, notifyNow, pushSupported } from './lib/push.js'
import {
  ORDER_STATUS,
  STATUS_LABEL_AR,
  STATUS_COLOR,
} from '@/features/admin/data/orderStatus.js'

const STATUS_ICON = {
  [ORDER_STATUS.NEW]: '🆕',
  [ORDER_STATUS.CONFIRMED]: '✅',
  [ORDER_STATUS.PREPARING]: '👨‍🍳',
  [ORDER_STATUS.READY]: '📦',
  [ORDER_STATUS.OUT_FOR_DELIVERY]: '🛵',
  [ORDER_STATUS.DELIVERED]: '🎉',
  [ORDER_STATUS.CANCELLED]: '❌',
}

const STEPS = [
  ORDER_STATUS.NEW,
  ORDER_STATUS.CONFIRMED,
  ORDER_STATUS.PREPARING,
  ORDER_STATUS.OUT_FOR_DELIVERY,
  ORDER_STATUS.DELIVERED,
]

function StatusBadge({ status }) {
  return (
    <span className={`rounded-md px-3 py-1 text-xs font-bold ${STATUS_COLOR[status] ?? 'bg-coal-soft'}`}>
      {STATUS_LABEL_AR[status] ?? status}
    </span>
  )
}

function formatDate(ts) {
  if (!ts) return '—'
  const d = ts.toDate ? ts.toDate() : new Date(ts)
  return d.toLocaleString('ar-EG', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

function OrderCard({ order }) {
  const { products = [] } = useMenu()
  const names = useMemo(() => new Map(products.map((p) => [p.id, p.name])), [products])
  const currentIdx = STEPS.indexOf(order.status)
  const isCancelled = order.status === ORDER_STATUS.CANCELLED

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-card border border-coal-line bg-coal/40 p-5"
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs uppercase tracking-wider text-paper/50">
            رقم الطلب
          </p>
          <p className="font-bold text-paper" dir="ltr">
            {order.orderNumber ?? order.id}
          </p>
          <p className="mt-1 text-xs text-paper/50">
            {formatDate(order.createdAt)}
          </p>
        </div>
        <StatusBadge status={order.status} />
      </div>

      {/* Progress bar */}
      {!isCancelled && (
        <div className="mt-5">
          <div className="flex items-center justify-between">
            {STEPS.map((s, i) => {
              const done = i <= currentIdx
              return (
                <div key={s} className="flex flex-1 flex-col items-center">
                  <div
                    className={`grid h-10 w-10 place-items-center rounded-full border-2 text-lg transition-colors ${
                      done
                        ? 'border-blood-bright bg-blood text-white'
                        : 'border-coal-line bg-coal text-paper/40'
                    }`}
                  >
                    {STATUS_ICON[s] ?? '•'}
                  </div>
                  <span
                    className={`mt-2 text-center text-xs ${
                      done ? 'font-bold text-paper' : 'text-paper/40'
                    }`}
                  >
                    {STATUS_LABEL_AR[s]}
                  </span>
                  {i < STEPS.length - 1 && (
                    <div
                      className={`absolute h-0.5 w-full ${
                        i < currentIdx ? 'bg-blood' : 'bg-coal-line'
                      }`}
                      style={{ display: 'none' }}
                    />
                  )}
                </div>
              )
            })}
          </div>
        </div>
      )}

      {isCancelled && (
        <div className="mt-4 rounded-md border border-coal-line bg-coal p-3 text-center text-sm text-paper/60">
          تم إلغاء الطلب
        </div>
      )}

      {/* Items */}
      <div className="mt-5 border-t border-coal-line pt-4">
        <ul className="space-y-1.5 text-sm">
          {(order.items ?? []).map((it, i) => (
            <li key={i} className="flex justify-between text-paper/80">
              <span>
                {it.productName ?? names.get(it.productId) ?? it.productId} <span className="text-paper/50">×{it.qty}</span>
              </span>
              <span>{formatEGP(it.price ?? 0)}</span>
            </li>
          ))}
        </ul>
        <div className="mt-3 flex justify-between border-t border-coal-line pt-3 text-lg font-bold text-paper">
          <span>الإجمالي</span>
          <span className="text-blood-bright">{formatEGP(order.total ?? 0)}</span>
        </div>
      </div>
    </motion.div>
  )
}

function MyOrdersPage() {
  const { user, loading: authLoading } = useAuth()
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [search, setSearch] = useState('')

  useEffect(() => {
    if (!user) {
      setLoading(false)
      return undefined
    }
    setLoading(true)
    setError(null)

    const unsub = subscribeMyOrders(
      user.uid,
      (data) => {
        setOrders(data)
        setLoading(false)
      },
      (err) => {
        setError('تعذر تحميل الطلبات. حاول تحديث الصفحة.')
        setLoading(false)
      }
    )
    return () => unsub()
  }, [user])

  const filtered = useMemo(() => {
    const s = search.trim().toLowerCase()
    if (!s) return orders
    return orders.filter(
      (o) =>
        o.orderNumber?.toLowerCase().includes(s) ||
        o.id?.toLowerCase().includes(s)
    )
  }, [orders, search])

  // ---- Auth required ----
  if (authLoading) {
    return (
      <div className="container-page py-16 text-center text-paper/60">
        جاري التحميل...
      </div>
    )
  }

  if (!user) {
    return (
      <div className="container-page py-16 text-center">
        <h1 className="text-2xl font-bold text-paper">تتبع طلباتك</h1>
        <p className="mt-3 text-paper/60">
          لازم تسجّل دخول عشان تشوف طلباتك.
        </p>
        <Link
          to="/login"
          state={{ from: '/track-order' }}
          className="mt-6 inline-block min-h-[48px] rounded-md bg-blood px-6 py-3 font-bold text-white transition-colors hover:bg-blood-bright"
        >
          تسجيل الدخول
        </Link>
      </div>
    )
  }

  return (
    <div className="container-page py-10 sm:py-14">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-paper sm:text-3xl">
          تتبع طلباتك
        </h1>
        <p className="mt-2 text-sm text-paper/60">
          تابع حالة طلباتك لحظة بلحظة
        </p>
      </div>

      {/* Search */}
      <div className="mb-6">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="ابحث برقم الطلب..."
          className="min-h-[48px] w-full rounded-md border border-coal-line bg-coal-soft px-4 text-paper placeholder:text-paper/40 focus:border-blood-bright focus:outline-none sm:max-w-md"
        />
      </div>

      {/* Loading */}
      {loading && (
        <div className="py-16 text-center text-paper/60">جاري التحميل...</div>
      )}

      {/* Error */}
      {error && (
        <div className="rounded-md border border-blood/40 bg-blood/10 p-4 text-center text-blood-bright" role="alert">
          {error}
        </div>
      )}

      {/* Empty */}
      {!loading && !error && filtered.length === 0 && (
        <div className="rounded-card border border-coal-line bg-coal/40 py-16 text-center">
          <p className="text-paper/60">
            {search.trim()
              ? `مفيش طلب برقم "${search}"`
              : 'مفيش طلبات لسه.'}
          </p>
          {!search.trim() && (
            <Link
              to="/menu"
              className="mt-6 inline-block min-h-[48px] rounded-md bg-blood px-6 py-3 font-bold text-white transition-colors hover:bg-blood-bright"
            >
              اطلب دلوقتي
            </Link>
          )}
        </div>
      )}

      {/* Orders */}
      <div className="grid gap-5 md:grid-cols-2">
        <AnimatePresence>
          {filtered.map((o) => (
            <OrderCard key={o.id} order={o} />
          ))}
        </AnimatePresence>
      </div>
    </div>
  )
}

const PUBLIC_STEPS = [
  ORDER_STATUS.NEW,
  ORDER_STATUS.CONFIRMED,
  ORDER_STATUS.PREPARING,
  ORDER_STATUS.READY,
  ORDER_STATUS.OUT_FOR_DELIVERY,
  ORDER_STATUS.DELIVERED,
]

/** No-login tracking: reads tracking/{id} only (status, total, order number). */
function PublicTrack({ id }) {
  const [state, setState] = useState({ loading: true, data: null, error: false })
  const [delivery, setDelivery] = useState(null)
  const [myPos, setMyPos] = useState(null)
  const [geoMsg, setGeoMsg] = useState('')
  const [perm, setPerm] = useState(typeof Notification !== 'undefined' ? Notification.permission : 'unsupported')
  const [pushNote, setPushNote] = useState('')
  const prevStatus = useRef(null)

  useEffect(() => {
    setState({ loading: true, data: null, error: false })
    return subscribeTracking(
      id,
      (data) => {
        const name = data?.status && prevStatus.current && data.status !== prevStatus.current
          ? STATUS_LABEL_AR[data.status]
          : null
        if (name) notifyNow('طوكيو | TOKYO', name, `/track-order?id=${id}`)
        if (data?.status) prevStatus.current = data.status
        setState({ loading: false, data, error: false })
      },
      () => setState({ loading: false, data: null, error: true })
    )
  }, [id])

  // live driver position (public doc, no personal data)
  useEffect(() => subscribeDelivery(id, setDelivery, () => {}), [id])

  const { loading, data, error } = state
  const idx = data ? PUBLIC_STEPS.indexOf(data.status) : -1
  const cancelled = data?.status === ORDER_STATUS.CANCELLED

  const driverPos = delivery && Number.isFinite(Number(delivery.lat)) ? { lat: Number(delivery.lat), lng: Number(delivery.lng) } : null
  const meters = driverPos && myPos ? distanceMeters(driverPos, myPos) : null
  const lastSeenMin = delivery?.at ? Math.max(0, Math.round((Date.now() - Number(delivery.at)) / 60000)) : null
  const markers = []
  if (driverPos) markers.push({ lat: driverPos.lat, lng: driverPos.lng, tone: '#E11D2E', label: 'السواق' })
  if (myPos) markers.push({ lat: myPos.lat, lng: myPos.lng, tone: '#10B981', label: 'مكانك' })

  const shareMyLocation = () => {
    if (!navigator.geolocation) { setGeoMsg('المتصفح مش بيدعم تحديد الموقع.'); return }
    setGeoMsg('بنجيب موقعك…')
    navigator.geolocation.getCurrentPosition(
      (p) => { setMyPos({ lat: p.coords.latitude, lng: p.coords.longitude }); setGeoMsg('') },
      () => setGeoMsg('مش قادرين نجيب موقعك — اسمح بالوصول للموقع.'),
      { enableHighAccuracy: true, timeout: 15000 },
    )
  }

  const turnOnNotifications = async () => {
    const res = await enablePush(id)
    if (res.ok) {
      setPerm('granted')
      setPushNote('هنبلّغك على الموبايل أول ما الطلب يتحرك — حتى لو الموقع مقفول.')
    } else if (res.reason === 'denied') {
      setPerm('denied')
      setPushNote('الإشعارات متقفلة من إعدادات المتصفح.')
    } else {
      setPushNote('الإشعارات مش متاحة على المتصفح ده.')
    }
  }

  return (
    <div className="container-page py-10 sm:py-14">
      <div className="mx-auto max-w-lg">
        <h1 className="text-2xl font-bold text-paper sm:text-3xl">تتبع طلبك</h1>
        {loading && <div className="mt-10 h-48 animate-pulse rounded-card bg-coal-soft" />}
        {!loading && (error || !data) && (
          <div className="mt-8 rounded-card border border-coal-line bg-coal/40 p-8 text-center" role="alert">
            <p className="font-bold text-paper">مش لاقيين الطلب ده</p>
            <p className="mt-2 text-sm text-paper/60">اتأكد إن اللينك كامل زي ما وصلك في رسالة الواتساب.</p>
            <Link to="/menu" className="mt-6 inline-block min-h-[48px] rounded-md bg-blood px-6 py-3 font-bold text-white hover:bg-blood-bright">المنيو</Link>
          </div>
        )}
        {!loading && data && (
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="mt-6 rounded-card border border-coal-line bg-coal/40 p-5 sm:p-6">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs text-paper/50">رقم الطلب</p>
                <p className="font-bold text-paper" dir="ltr">{data.orderNumber}</p>
                <p className="mt-1 text-xs text-paper/50">{formatDate(data.createdAt)}</p>
              </div>
              <StatusBadge status={data.status} />
            </div>

            {cancelled ? (
              <div className="mt-5 rounded-md border border-coal-line bg-coal p-3 text-center text-sm text-paper/60">تم إلغاء الطلب</div>
            ) : (
              <ol className="mt-6 space-y-0">
                {PUBLIC_STEPS.map((s, i) => {
                  const done = i <= idx
                  const current = i === idx
                  return (
                    <li key={s} className="flex items-stretch gap-4">
                      <div className="flex flex-col items-center">
                        <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-full border-2 text-lg ${done ? 'border-blood-bright bg-blood text-white' : 'border-coal-line bg-coal text-paper/40'} ${current ? 'ring-4 ring-blood/30' : ''}`}>
                          {STATUS_ICON[s]}
                        </span>
                        {i < PUBLIC_STEPS.length - 1 && <span className={`w-0.5 flex-1 ${i < idx ? 'bg-blood' : 'bg-coal-line'}`} style={{ minHeight: 18 }} />}
                      </div>
                      <span className={`pt-2 ${done ? 'font-bold text-paper' : 'text-paper/40'}`}>{STATUS_LABEL_AR[s]}</span>
                    </li>
                  )
                })}
              </ol>
            )}

            <div className="mt-6 flex justify-between border-t border-coal-line pt-4 text-lg font-bold text-paper">
              <span>الإجمالي</span>
              <span className="text-blood-bright">{formatEGP(data.total ?? 0)}</span>
            </div>
            {pushSupported() && perm !== 'granted' && (
              <button
                type="button"
                onClick={turnOnNotifications}
                className="mt-4 w-full rounded-md border border-coal-line bg-coal px-4 py-3 text-sm font-bold text-paper/80 hover:border-blood-bright"
              >
                {perm === 'denied' ? 'الإشعارات متقفلة من إعدادات المتصفح' : 'فعّل الإشعارات — نبلّغك أول ما الطلب يتحرك'}
              </button>
            )}
            {(perm === 'granted' || pushNote) && (
              <p className="mt-3 text-center text-xs font-bold text-emerald-300">
                {pushNote || 'الإشعارات مفعّلة — هنبلّغك أول ما الطلب يتحرك.'}
              </p>
            )}
            <p className="mt-3 text-xs text-paper/50">الصفحة بتتحدث لوحدها لما حالة الطلب تتغير.</p>
          </motion.div>
        )}

        {!loading && data && (driverPos || delivery?.stage) && !cancelled && (
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="mt-4 rounded-card border border-coal-line bg-coal/40 p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-lg font-bold text-paper">
                {delivery?.stage === 'arrived' ? 'السواق وصل' : 'السواق في الطريق'}
              </h2>
              <span className={`rounded-md px-2 py-0.5 text-xs font-bold ${delivery?.stage === 'arrived' ? 'bg-emerald-500 text-white' : 'bg-blood text-white'}`}>
                {delivery?.stage === 'arrived' ? 'وصل' : 'ماشي'}
              </span>
            </div>
            {driverPos ? (
              <>
                <div className="mt-3">
                  <LiveMap center={driverPos} zoom={15} markers={markers} height={220} />
                </div>
                {meters != null ? (
                  <p className="mt-3 text-sm font-bold text-paper/80">
                    السواق على بعد <span>{kmLabel(meters)}</span> — تقريبًا <span>{etaMinutes(meters)}</span> دقيقة.
                  </p>
                ) : (
                  <button type="button" onClick={shareMyLocation} className="mt-3 rounded-md border border-coal-line bg-coal px-4 py-2 text-sm font-bold text-paper/80">
                    شارك موقعك عشان نعرف السواق قرب منك قد إيه
                  </button>
                )}
                {geoMsg && <p className="mt-2 text-xs text-paper/50">{geoMsg}</p>}
                <p className="mt-2 text-xs text-paper/50">
                  {lastSeenMin != null && lastSeenMin <= 1 ? 'موقع السواق بيتحدّث كل ١٠ ثواني تقريبًا.' : `آخر تحديث لموقع السواق قبل ${lastSeenMin} دقيقة.`}
                </p>
              </>
            ) : (
              <p className="mt-2 text-sm text-paper/70">السواق لسه بيفتح اللينك — استنى لحظة وهتلاقي مكانه على الخريطة.</p>
            )}
          </motion.div>
        )}
      </div>
    </div>
  )
}

export default function TrackOrderPage() {
  const [params] = useSearchParams()
  const id = (params.get('id') || '').trim()
  if (/^[A-Za-z0-9]{10,40}$/.test(id)) return <PublicTrack id={id} />
  return <MyOrdersPage />
}
