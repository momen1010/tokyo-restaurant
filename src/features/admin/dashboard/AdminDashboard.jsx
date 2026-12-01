import { useEffect, useMemo, useState } from 'react'
import { useAuth } from '@/features/auth/AuthProvider.jsx'
import { subscribeOrders } from '../data/adminOrdersRepo.js'
import { STATUS_LABEL_AR } from '../data/orderStatus.js'
import useOrderNotification from '../hooks/useOrderNotification.js'
import { PageHeader, StatCard, ErrorState, Panel, StatusBadge, money, formatDay } from '../ui/AdminUI.jsx'
import OrdersTable from './OrdersTable.jsx'

const toDate = (ts) => (ts?.toDate ? ts.toDate() : ts ? new Date(ts) : null)
const sameDay = (a, b) => a && b && a.toDateString() === b.toDateString()

export default function AdminDashboard() {
  const { user } = useAuth()
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    if (!user) return undefined
    setLoading(true)
    const unsub = subscribeOrders(
      { max: 500 },
      (d) => { setOrders(d); setLoading(false) },
      () => { setError('تعذر تحميل الطلبات. حاول تحديث الصفحة.'); setLoading(false) }
    )
    return () => unsub()
  }, [user])

  useOrderNotification(orders, true)

  const stats = useMemo(() => {
    const today = new Date()
    const active = orders.filter((o) => o.status !== 'cancelled')
    const delivered = orders.filter((o) => o.status === 'delivered')
    const inProgress = orders.filter((o) => ['confirmed', 'preparing', 'ready', 'out_for_delivery'].includes(o.status))
    const todays = active.filter((o) => sameDay(toDate(o.createdAt), today))
    const dist = Object.keys(STATUS_LABEL_AR).map((k) => ({ key: k, n: orders.filter((o) => o.status === k).length })).filter((x) => x.n > 0)
    return {
      total: orders.length,
      fresh: orders.filter((o) => o.status === 'new').length,
      inProgress: inProgress.length,
      revenue: delivered.reduce((s, o) => s + (o.total ?? 0), 0),
      expected: [...inProgress, ...orders.filter((o) => o.status === 'new')].reduce((s, o) => s + (o.total ?? 0), 0),
      todayCount: todays.length,
      todayRevenue: todays.reduce((s, o) => s + (o.total ?? 0), 0),
      avg: delivered.length ? Math.round(delivered.reduce((s, o) => s + (o.total ?? 0), 0) / delivered.length) : 0,
      dist,
    }
  }, [orders])

  return (
    <div className="space-y-6">
      <PageHeader title="لوحة التحكم" subtitle="متابعة الطلبات الحية وتحديث حالتها" />
      {error && <ErrorState>{error}</ErrorState>}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="طلبات اليوم" value={loading ? '...' : stats.todayCount} hint={loading ? '' : money(stats.todayRevenue)} />
        <StatCard label="جديدة" value={loading ? '...' : stats.fresh} accent="text-blood-bright" hint="تنتظر التأكيد" />
        <StatCard label="قيد التنفيذ" value={loading ? '...' : stats.inProgress} accent="text-amber-400" />
        <StatCard label="إجمالي الطلبات" value={loading ? '...' : stats.total} />
        <StatCard label="الإيرادات (مُسلّمة)" value={loading ? '...' : money(stats.revenue)} accent="text-emerald-400" />
        <StatCard label="إيرادات متوقعة" value={loading ? '...' : money(stats.expected)} hint="جديد وقيد التنفيذ" />
        <StatCard label="متوسط الطلب" value={loading ? '...' : money(stats.avg)} hint="للطلبات المُسلّمة" />
        <Panel className="!p-4" title="حسب الحالة">
          <div className="flex flex-wrap gap-2">
            {stats.dist.length === 0 && <span className="text-xs text-paper/40">لا توجد طلبات</span>}
            {stats.dist.map((d) => (
              <span key={d.key} className="inline-flex items-center gap-1.5">
                <StatusBadge status={d.key} />
                <span className="text-xs font-bold text-paper/70">{d.n}</span>
              </span>
            ))}
          </div>
        </Panel>
      </div>
      <OrdersTable orders={orders} loading={loading} />
    </div>
  )
}
