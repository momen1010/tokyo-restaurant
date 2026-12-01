// Vercel serverless function: sends a new-order notification to Telegram.
// Env vars (set in Vercel): TELEGRAM_BOT_TOKEN, TELEGRAM_CHAT_ID.
// The caller sends the order summary after the order is saved in Firestore.
// Plain text only (no parse_mode), so customer text can never inject markup.

const ALLOWED_ORIGINS = new Set([
  'https://tokyo-restaurant-eight.vercel.app',
  'http://localhost:5173',
])
const seen = new Map() // orderId -> ts (best effort, per warm instance)
const hits = new Map() // ip -> [ts]

const s = (v, n) => String(v ?? '').replace(/[\u0000-\u001f\u007f]/g, ' ').trim().slice(0, n)
const num = (v) => (Number.isFinite(Number(v)) ? Math.round(Number(v)) : 0)

function rateLimited(ip) {
  const now = Date.now()
  const arr = (hits.get(ip) || []).filter((t) => now - t < 10 * 60 * 1000)
  arr.push(now)
  hits.set(ip, arr)
  if (hits.size > 500) hits.clear()
  return arr.length > 5
}

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ ok: false })
  const origin = req.headers.origin || ''
  if (origin && !ALLOWED_ORIGINS.has(origin) && !/^https:\/\/tokyo-restaurant[a-z0-9-]*\.vercel\.app$/.test(origin)) {
    return res.status(403).json({ ok: false })
  }
  const token = process.env.TELEGRAM_BOT_TOKEN
  const chatId = process.env.TELEGRAM_CHAT_ID
  if (!token || !chatId) return res.status(503).json({ ok: false, error: 'not-configured' })

  const ip = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim() || 'unknown'
  if (rateLimited(ip)) return res.status(429).json({ ok: false })

  const b = typeof req.body === 'string' ? safeParse(req.body) : req.body
  if (!b || typeof b !== 'object') return res.status(400).json({ ok: false })

  const orderId = s(b.orderId, 40)
  const orderNumber = s(b.orderNumber, 40)
  const items = Array.isArray(b.items) ? b.items.slice(0, 40) : []
  const total = num(b.total)
  if (!/^[A-Za-z0-9]{10,40}$/.test(orderId) || !/^TOKYO-\d{8}-\d{4}$/.test(orderNumber)) return res.status(400).json({ ok: false })
  if (!items.length || total <= 0 || total > 200000) return res.status(400).json({ ok: false })
  if (seen.has(orderId)) return res.status(200).json({ ok: true, duplicate: true })
  seen.set(orderId, Date.now())
  if (seen.size > 500) seen.clear()

  const type = b.orderType === 'delivery' ? 'توصيل' : 'استلام من الفرع'
  const pay = b.paymentMethod === 'online' ? 'دفع أونلاين' : 'كاش عند الاستلام'
  const lines = items.map((i) => `• ${s(i.name, 60)}${i.variant ? ' - ' + s(i.variant, 30) : ''} × ${Math.max(1, Math.min(99, num(i.qty)))}${Array.isArray(i.extras) && i.extras.length ? ' (+ ' + i.extras.slice(0, 10).map((x) => s(x, 40)).join(' + ') + ')' : ''}`)
  const text = [
    `🍣 طلب جديد ${orderNumber}`,
    '',
    ...lines,
    '',
    `الإجمالي: ${total} ج.م${num(b.deliveryFee) ? ` (شامل توصيل ${num(b.deliveryFee)})` : ''}`,
    `النوع: ${type}`,
    `الدفع: ${pay}`,
    `الاسم: ${s(b.customer?.name, 80)}`,
    `الموبايل: ${s(b.customer?.phone, 20)}`,
    b.orderType === 'delivery' ? `العنوان: ${s(b.customer?.address, 200)}` : '',
    s(b.notes, 300) ? `ملاحظات: ${s(b.notes, 300)}` : '',
    '',
    'لوحة التحكم: https://tokyo-restaurant-eight.vercel.app/admin',
  ].filter((l, i, a) => l !== '' || a[i - 1] !== '').join('\n')

  try {
    const r = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ chat_id: chatId, text, disable_web_page_preview: true }),
    })
    if (!r.ok) { seen.delete(orderId); return res.status(502).json({ ok: false }) }
    return res.status(200).json({ ok: true })
  } catch {
    seen.delete(orderId)
    return res.status(502).json({ ok: false })
  }
}

function safeParse(t) { try { return JSON.parse(t) } catch { return null } }
