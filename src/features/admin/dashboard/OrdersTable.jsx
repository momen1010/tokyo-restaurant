import { useMemo, useState } from 'react'
import { STATUS_LABEL_AR } from '../data/orderStatus.js'
import { Panel, StatusBadge, EmptyState, Pagination, inputCls, money, formatDateTime } from '../ui/AdminUI.jsx'
import OrderDetail from './OrderDetail.jsx'

const PAGE = 10
const toMs = (ts) => (ts?.toDate ? ts.toDate().getTime() : ts ? new Date(ts).getTime() : 0)

export default function OrdersTable({ orders, loading }) {
  const [q, setQ] = useState('')
  const [status, setStatus] = useState('all')
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')
  const [sort, setSort] = useState('new')
  const [page, setPage] = useState(0)
  const [openId, setOpenId] = useState(null)

  const rows = useMemo(() => {
    const s = q.trim().toLowerCase()
    let r = orders.filter((o) => {
      if (s && !(`${o.orderNumber ?? ''} ${o.id} ${o.customer?.name ?? ''}`.toLowerCase().includes(s) || (o.customer?.phone ?? '').includes(s))) return false
      if (status !== 'all' && o.status !== status) return false
      if (from && toMs(o.createdAt) < new Date(from).getTime()) return false
      if (to && toMs(o.createdAt) >= new Date(to).getTime() + 86400000) return false
      return true
    })
    r = [...r]
    if (sort === 'old') r.sort((a, b) => toMs(a.createdAt) - toMs(b.createdAt))
    else if (sort === 'high') r.sort((a, b) => (b.total ?? 0) - (a.total ?? 0))
    else if (sort === 'low') r.sort((a, b) => (a.total ?? 0) - (b.total ?? 0))
    else r.sort((a, b) => toMs(b.createdAt) - toMs(a.createdAt))
    return r
  }, [orders, q, status, from, to, sort])

  const pageCount = Math.max(1, Math.ceil(rows.length / PAGE))
  const cur = Math.min(page, pageCount - 1)
  const slice = rows.slice(cur * PAGE, cur * PAGE + PAGE)
  const reset = (fn) => (e) => { fn(e.target.value); setPage(0) }
  const open = openId ? orders.find((o) => o.id === openId) : null

  return (
    <Panel title="الطلبات">
      <div className="mb-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-5">
        <input className={`${inputCls} lg:col-span-2`} placeholder="بحث برقم الطلب أو الاسم أو التليفون" value={q} onChange={reset(setQ)} />
        <select className={inputCls} value={status} onChange={reset(setStatus)}>
          <option value="all">كل الحالات</option>
          {Object.entries(STATUS_LABEL_AR).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
        <select className={inputCls} value={sort} onChange={reset(setSort)}>
          <option value="new">الأحدث</option>
          <option value="old">الأقدم</option>
          <option value="high">الأعلى قيمة</option>
          <option value="low">الأقل قيمة</option>
        </select>
        <div className="flex min-w-0 gap-2 sm:col-span-2 lg:col-span-1">
          <input type="date" aria-label="من" className={`${inputCls} min-w-0`} value={from} onChange={reset(setFrom)} />
          <input type="date" aria-label="إلى" className={`${inputCls} min-w-0`} value={to} onChange={reset(setTo)} />
        </div>
      </div>

      {loading ? (
        <div className="space-y-2">{[0, 1, 2].map((i) => <div key={i} className="h-14 animate-pulse rounded-md bg-coal-soft" />)}</div>
      ) : slice.length === 0 ? (
        <EmptyState>لا توجد طلبات مطابقة.</EmptyState>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-sm">
            <thead>
              <tr className="border-b border-coal-line text-start text-xs text-paper/68">
                <th className="py-2 text-start font-bold">الطلب</th>
                <th className="py-2 text-start font-bold">العميل</th>
                <th className="py-2 text-start font-bold">التاريخ</th>
                <th className="py-2 text-start font-bold">الحالة</th>
                <th className="py-2 text-start font-bold">الإجمالي</th>
              </tr>
            </thead>
            <tbody>
              {slice.map((o) => (
                <tr key={o.id} onClick={() => setOpenId(o.id)} className="cursor-pointer border-b border-coal-line/60 hover:bg-coal-soft/40">
                  <td className="py-3 font-bold text-paper" dir="ltr">{o.orderNumber ?? o.id.slice(0, 8)}</td>
                  <td className="py-3">
                    <p className="font-bold text-paper">{o.customer?.name ?? 'بدون اسم'}</p>
                    <p className="text-xs text-paper/68" dir="ltr">{o.customer?.phone ?? '-'}</p>
                  </td>
                  <td className="py-3 text-paper/60">{formatDateTime(o.createdAt)}</td>
                  <td className="py-3"><StatusBadge status={o.status} /></td>
                  <td className="py-3 font-bold text-blood-bright">{money(o.total)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <Pagination page={cur} pageCount={pageCount} onPage={setPage} total={rows.length} pageSize={PAGE} />
      {open && <OrderDetail order={open} onClose={() => setOpenId(null)} />}
    </Panel>
  )
}
