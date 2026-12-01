/**
 * Build a WhatsApp-friendly message summarizing the order.
 * Also returns the wa.me deep link.
 */
import { PAYMENT_CONFIG } from './paymentConfig.js'
import { PAYMENT_METHODS } from './orderModel.js'

const fmt = (piasters) => `${(piasters / 100).toFixed(2)} ج.م`
const fmtShort = (piasters) => {
  const v = piasters / 100
  return `${Number.isInteger(v) ? v : v.toFixed(2)} ج.م`
}

const PAYMENT_LABEL = {
  [PAYMENT_METHODS.CASH]: 'كاش عند الاستلام',
  [PAYMENT_METHODS.ONLINE]: 'فودافون كاش أو إنستاباي',
}

/**
 * Build the public tracking URL for an order.
 * Change APP_URL if you deploy to a custom domain.
 */
function buildTrackUrl(orderNumber) {
  const base = import.meta.env.VITE_APP_URL || window.location.origin
  return `${base}/track-order?order=${encodeURIComponent(orderNumber)}`
}

/**
 * @param {Object} args
 * @param {Array} args.lines - priced lines from client summary
 * @param {Object} args.customer - { name, phone, address, notes }
 * @param {'delivery'|'pickup'} args.orderType
 * @param {'cash'|'online'} args.paymentMethod
 * @param {Object} args.totals - { subtotal, deliveryFee, total }
 * @param {string} args.orderNumber - TOKYO-XXXXXXXX-XXXX
 */
export function buildWhatsAppMessage({ lines, customer, orderType, paymentMethod, totals, orderNumber }) {
  const nl = '\n'
  const items = lines
    .map((l) => `• ${l.productName} ×${l.qty} = ${fmtShort(l.lineTotal)}`)
    .join(nl)

  const trackUrl = buildTrackUrl(orderNumber)
  const delivery = orderType === 'pickup' ? 'استلام' : fmtShort(totals.deliveryFee)

  const content = [
    `🍜 طلب طوكيو ${orderNumber}`,
    items,
    `💰 الإجمالي ${fmtShort(totals.total)} (توصيل ${delivery})`,
    `الاسم ${customer.name}`,
    `📞 ${customer.phone}`,
    orderType === 'delivery' ? `📍 ${customer.address}` : '🏪 استلام من الفرع',
    customer.notes ? `ملاحظات ${customer.notes}` : null,
    `الدفع ${PAYMENT_LABEL[paymentMethod]}`,
    trackUrl,
  ].filter(Boolean)

  return content.join(nl)
}

export function buildWhatsAppLink(message, phone = PAYMENT_CONFIG.whatsapp.number) {
  return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`
}

/**
 * Build the tracking URL — exported so TrackOrderPage can read the order param.
 */
export { buildTrackUrl }