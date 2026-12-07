import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion, useReducedMotion } from 'framer-motion'
import { useCart } from '@/features/cart/CartProvider.jsx'
import { formatEGP } from '@/shared/lib/money.js'
import { createEmptyOrder, validateOrderForm, normalizePhone, PAYMENT_METHODS } from './domain/orderModel.js'
import { PAYMENT_CONFIG } from './domain/paymentConfig.js'
import { placeOrder, describeOrderError } from './services/orderService.js'
import { createTracking } from '@/features/tracking/data/trackingRepo.js'
import { buildWhatsAppMessage, buildWhatsAppLink } from './domain/whatsappMessage.js'
import Field, { inputCls } from './components/Field.jsx'
import PaymentChoice from './components/PaymentChoice.jsx'
import CheckoutSummary from './components/CheckoutSummary.jsx'

const Step = ({ n, title, children }) => (
  <section className="rounded-card border border-coal-line bg-coal/40 p-5 sm:p-6">
    <h2 className="mb-5 flex items-center gap-3 text-lg font-bold text-paper">
      <span className="grid h-8 w-8 place-items-center rounded-full bg-blood text-sm font-bold text-white">{n}</span>{title}
    </h2>
    {children}
  </section>
)

export default function CheckoutPage() {
  const reduce = useReducedMotion()
  const { items, summary, ready, orderType, setOrderType, clear } = useCart()
  const [order, setOrder] = useState(createEmptyOrder())
  const [errors, setErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState(null)
  const [done, setDone] = useState(null)
  const formRef = useRef(null)

  const set = (k) => (e) => {
    setOrder((o) => ({ ...o, [k]: e.target.value }))
    if (errors[k]) setErrors((x) => ({ ...x, [k]: undefined }))
  }
  useEffect(() => { window.scrollTo(0, 0) }, [])

  const submit = async (e) => {
    e?.preventDefault()
    if (submitting || !summary) return
    const v = validateOrderForm(order, orderType)
    setErrors(v)
    setSubmitError(null)
    if (Object.keys(v).length) {
      const first = formRef.current?.querySelector('[aria-invalid="true"]')
      first?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' })
      first?.focus({ preventScroll: true })
      return
    }
    setSubmitting(true)
    try {
      const phone = normalizePhone(order.customerPhone)
      const customer = { name: order.customerName, phone, address: orderType === 'delivery' ? order.customerAddress : '', notes: order.customerNotes }
      const totals = { subtotal: summary.subtotal, deliveryFee: summary.deliveryFee, total: summary.total }
      const res = await placeOrder({
        items: summary.lines.map((l) => ({ productId: l.line.productId, variantId: l.line.variantId, addOnIds: l.line.addOnIds ?? [], qty: l.line.qty, price: l.lineTotal ?? 0 })),
        customer, orderType, paymentMethod: order.paymentMethod, totals,
      })
      // Public tracking doc (status only, no personal data). Never blocks the order.
      await createTracking(res.orderId, { orderNumber: res.orderNumber, total: res.total }).catch((e) => console.warn('[tracking] not created:', e?.code || e))
      const message = buildWhatsAppMessage({
        lines: summary.lines.map((l) => ({ productName: [[l.product?.name ?? '—', l.variant?.name].filter(Boolean).join(' - '), (l.addOns ?? []).length ? `+ ${l.addOns.map((a) => a.name).join(' + ')}` : ''].filter(Boolean).join(' '), qty: l.line.qty, lineTotal: l.lineTotal })),
        customer, orderType, paymentMethod: order.paymentMethod, totals, orderNumber: res.orderNumber, orderId: res.orderId,
      })
      // Fire-and-forget Telegram notification. Never blocks or fails the order.
      try {
        fetch('/api/notify', {
          method: 'POST', keepalive: true, headers: { 'content-type': 'application/json' },
          body: JSON.stringify({
            orderId: res.orderId, orderNumber: res.orderNumber, total: res.total,
            deliveryFee: totals.deliveryFee, orderType, paymentMethod: order.paymentMethod,
            customer, notes: customer.notes,
            items: summary.lines.map((l) => ({ name: l.product?.name ?? '—', variant: l.variant?.name ?? '', extras: (l.addOns ?? []).map((a) => a.name), qty: l.line.qty })),
          }),
        }).catch(() => {})
      } catch { /* ignore */ }
      const waUrl = buildWhatsAppLink(message, PAYMENT_CONFIG.whatsapp.number)
      window.open(waUrl, '_blank', 'noopener,noreferrer')
      clear()
      setDone({ orderNumber: res.orderNumber, total: res.total, waUrl, online: order.paymentMethod === PAYMENT_METHODS.ONLINE })
      window.scrollTo(0, 0)
    } catch (err) {
      setSubmitError(describeOrderError(err))
      setSubmitting(false)
    }
  }

  if (done) {
    return (
      <div className="container-page py-14">
        <motion.div initial={reduce ? false : { opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="mx-auto max-w-lg rounded-card border border-coal-line bg-coal/50 p-8 text-center">
          <span className="mx-auto grid h-20 w-20 place-items-center rounded-full bg-emerald-500/15 text-emerald-400">
            <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12" /></svg>
          </span>
          <h1 className="mt-5 text-3xl font-bold text-paper">تم استلام طلبك</h1>
          <p className="mt-2 text-paper/70">رقم الطلب <span className="font-bold text-paper" dir="ltr">{done.orderNumber}</span> · الإجمالي <span className="font-bold text-blood-bright">{formatEGP(done.total)}</span></p>
          <p className="mt-4 text-sm text-paper/70">لو واتساب ما اتفتحش لوحده، اضغط الزر وابعت الرسالة لتأكيد الطلب{done.online ? '، وابعت معاها صورة إيصال التحويل' : ''}.</p>
          <div className="mt-6 flex flex-col gap-3">
            <a href={done.waUrl} target="_blank" rel="noopener noreferrer" className="min-h-[52px] rounded-md bg-emerald-500 px-6 py-3.5 font-bold text-white hover:bg-emerald-400">فتح واتساب وتأكيد الطلب</a>
            <Link to="/menu" className="min-h-[48px] rounded-md border border-coal-line px-6 py-3 font-bold text-paper/85 hover:text-paper">العودة للمنيو</Link>
          </div>
        </motion.div>
      </div>
    )
  }

  if (!ready) {
    return <div className="container-page py-14"><div className="mx-auto h-64 max-w-3xl animate-pulse rounded-card bg-coal-soft" /></div>
  }
  if (items.length === 0) {
    return (
      <div className="container-page py-20 text-center">
        <h1 className="text-2xl font-bold text-paper">السلة فاضية</h1>
        <p className="mt-2 text-paper/70">اختار حاجة من المنيو الأول.</p>
        <Link to="/menu" className="mt-6 inline-block min-h-[48px] rounded-md bg-blood px-8 py-3 font-bold text-white hover:bg-blood-bright">تصفح المنيو</Link>
      </div>
    )
  }

  const blocked = summary.hasIssues
  const errList = Object.values(errors).filter(Boolean)
  const delivery = orderType === 'delivery'

  return (
    <div className="container-page pb-32 pt-8 lg:pb-14 lg:pt-12">
      <div className="mb-6 flex items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-paper sm:text-3xl">إتمام الطلب</h1>
        <Link to="/menu" className="min-h-[44px] rounded-md border border-coal-line px-4 py-2.5 text-sm font-bold text-paper/85 transition-colors hover:border-paper/40 hover:text-paper">متابعة التسوق</Link>
      </div>

      <form ref={formRef} onSubmit={submit} noValidate className="grid gap-6 lg:grid-cols-[1fr,400px]">
        <div className="space-y-5">
          {errList.length > 0 && (
            <div role="alert" className="rounded-lg border border-blood/50 bg-blood/10 p-4 text-sm font-bold text-blood-bright">راجع {errList.length === 1 ? 'الخانة المعلّمة بالأحمر' : 'الخانات المعلّمة بالأحمر'} وبعدين ابعت الطلب.</div>
          )}

          <Step n="1" title="طريقة الاستلام">
            <div className="grid grid-cols-2 gap-2" role="group" aria-label="طريقة الاستلام">
              {[['delivery', 'توصيل للمنزل'], ['pickup', 'استلام من الفرع']].map(([v, t]) => (
                <button key={v} type="button" aria-pressed={orderType === v} onClick={() => setOrderType(v)}
                  className={`min-h-[56px] rounded-lg border-2 font-bold transition-all ${orderType === v ? 'border-blood-bright bg-blood/15 text-paper shadow-red-glow' : 'border-coal-line bg-coal-soft text-paper/70 hover:border-paper/30 hover:text-paper'}`}>{t}</button>
              ))}
            </div>
          </Step>

          <Step n="2" title="بياناتك">
            <div className="space-y-4">
              <Field id="co-name" label="الاسم" required error={errors.customerName}>
                <input id="co-name" type="text" autoComplete="name" value={order.customerName} onChange={set('customerName')} placeholder="مثال: أحمد محمد"
                  aria-invalid={!!errors.customerName} aria-describedby={errors.customerName ? 'co-name-err' : undefined} className={inputCls(errors.customerName)} />
              </Field>
              <Field id="co-phone" label="رقم التليفون" required error={errors.customerPhone} hint="هنكلمك على الرقم ده لو احتجنا نأكد الطلب">
                <input id="co-phone" type="tel" inputMode="numeric" autoComplete="tel" dir="ltr" value={order.customerPhone} onChange={set('customerPhone')} placeholder="01XXXXXXXXX"
                  aria-invalid={!!errors.customerPhone} aria-describedby={errors.customerPhone ? 'co-phone-err' : undefined} className={`${inputCls(errors.customerPhone)} text-end`} />
              </Field>
              {delivery && (
                <Field id="co-addr" label="العنوان بالتفصيل" required error={errors.customerAddress}>
                  <textarea id="co-addr" rows={3} autoComplete="street-address" value={order.customerAddress} onChange={set('customerAddress')} placeholder="المدينة، الحي، الشارع، رقم المبنى، علامة مميزة"
                    aria-invalid={!!errors.customerAddress} aria-describedby={errors.customerAddress ? 'co-addr-err' : undefined} className={`${inputCls(errors.customerAddress)} py-3`} />
                </Field>
              )}
              <Field id="co-notes" label="ملاحظات">
                <input id="co-notes" type="text" value={order.customerNotes} onChange={set('customerNotes')} maxLength={500} placeholder="مثال: بدون بصل، صوص زيادة" className={inputCls(false)} />
              </Field>
            </div>
          </Step>

          <Step n="3" title="الدفع">
            <PaymentChoice value={order.paymentMethod} onChange={(v) => setOrder((o) => ({ ...o, paymentMethod: v }))} />
          </Step>
        </div>

        <div className="space-y-4 lg:sticky lg:top-24 lg:self-start">
          <CheckoutSummary summary={summary} orderType={orderType} />
          {submitError && <div role="alert" className="rounded-lg border border-blood/50 bg-blood/10 p-4 text-sm font-bold text-blood-bright">{submitError}</div>}
          {blocked && <div role="alert" className="rounded-lg border border-blood/50 bg-blood/10 p-4 text-sm font-bold text-blood-bright">في عناصر في السلة مش متاحة. افتح السلة واحذفها الأول.</div>}
          <button type="submit" disabled={submitting || blocked}
            className="hidden min-h-[56px] w-full rounded-pill bg-blood text-lg font-bold text-white shadow-red-glow transition-colors duration-1 hover:bg-blood-bright disabled:cursor-not-allowed disabled:opacity-60 lg:block">
            {submitting ? 'جاري الإرسال...' : `تأكيد وإرسال الطلب · ${formatEGP(summary.total)}`}
          </button>
          <p className="hidden text-center text-xs text-paper/68 lg:block">بعد التأكيد هيتفتح واتساب برسالة الطلب جاهزة.</p>
        </div>

        {/* Mobile sticky confirm bar */}
        <div className="fixed inset-x-0 bottom-0 z-30 border-t border-coal-line bg-black/95 p-3 backdrop-blur lg:hidden" style={{ paddingBottom: 'max(0.75rem, env(safe-area-inset-bottom))' }}>
          <button type="submit" disabled={submitting || blocked}
            className="flex min-h-[56px] w-full items-center justify-between rounded-pill bg-blood px-5 font-bold text-white shadow-red-glow transition-colors duration-1 hover:bg-blood-bright disabled:cursor-not-allowed disabled:opacity-60">
            <span>{submitting ? 'جاري الإرسال...' : 'تأكيد الطلب'}</span><span>{formatEGP(summary.total)}</span>
          </button>
        </div>
      </form>
    </div>
  )
}
