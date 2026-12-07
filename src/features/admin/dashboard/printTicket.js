/** A4/thermal kitchen ticket for one order — printed from the browser, no backend. */
import { formatEGP, toEGP } from '@/shared/lib/money.js'

const toDate = (v) => (v?.toDate ? v.toDate() : v ? new Date(v) : null)

export function printTicket(o) {
  const when = toDate(o.createdAt)
  const lines = (o.items || [])
    .map((l) => `<tr><td>${l.productName || l.productId}</td><td>${l.qty}</td><td>${Math.round(toEGP(l.lineTotal ?? l.price ?? 0))}</td></tr>`)
    .join('')
  const html = `<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><title>طلب ${o.id.slice(0, 6)}</title>
<style>
  body{font-family:system-ui,Arial,sans-serif;padding:16px;color:#111;width:72mm}
  h1{font-size:18px;margin:0 0 2px} .muted{color:#555;font-size:12px}
  table{width:100%;border-collapse:collapse;margin-top:10px;font-size:13px}
  td{padding:4px 0;border-bottom:1px dashed #bbb} td:first-child{width:60%} td:nth-child(2),td:last-child{text-align:center}
  .tot{margin-top:10px;font-size:14px} .tot div{display:flex;justify-content:space-between;padding:2px 0}
  .big{font-weight:800;font-size:16px;border-top:1px solid #111;margin-top:4px;padding-top:4px}
  .cust{margin-top:10px;font-size:13px;line-height:1.6}
</style></head><body>
<h1>TOKYO — طوكيو</h1>
<div class="muted">طلب #${o.orderNumber || o.id.slice(0, 6).toUpperCase()} · ${when ? when.toLocaleString('ar-EG') : ''}</div>
<table>${lines}</table>
<div class="tot">
  <div><span>المجموع</span><span>${Math.round(toEGP(o.subtotal || 0))} ج.م</span></div>
  <div><span>التوصيل</span><span>${Math.round(toEGP(o.deliveryFee || 0))} ج.م</span></div>
  <div class="big"><span>الإجمالي</span><span>${Math.round(toEGP(o.total || 0))} ج.م</span></div>
</div>
<div class="cust">
  <div><b>${o.customer?.name || ''}</b></div>
  <div dir="ltr">${o.customer?.phone || ''}</div>
  <div>${o.orderType === 'pickup' ? 'استلام من الفرع' : (o.customer?.address || '')}</div>
  <div>الدفع: ${o.paymentMethod === 'cash' ? 'كاش عند الاستلام' : 'مدفوع أونلاين'}</div>
  ${o.notes ? `<div>ملاحظات: ${o.notes}</div>` : ''}
</div>
</body></html>`
  const w = window.open('', '_blank', 'width=380,height=640')
  if (!w) return
  w.document.write(html)
  w.document.close()
  w.focus()
  setTimeout(() => w.print(), 300)
}

export { formatEGP }
