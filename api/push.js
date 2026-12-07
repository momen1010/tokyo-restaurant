/** POST /api/push { orderId, status } (admin only) → Web Push to that order's devices. */
import * as webpush from 'web-push'
import { fsQuery, fsDelete, json, requireAdmin, STATUS_NAMES } from './_lib.js'

export default async function handler(req, res) {
  if (req.method !== 'POST') return json(res, 405, { error: 'method' })
  const who = await requireAdmin(req)
  if (!who) return json(res, 401, { error: 'unauthorized' })

  const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : req.body || {}
  const orderId = String(body.orderId || '').trim()
  const status = String(body.status || '').trim()
  if (!/^[A-Za-z0-9]{6,40}$/.test(orderId) || !STATUS_NAMES[status]) return json(res, 400, { error: 'bad_input' })

  try {
    webpush.setVapidDetails(
      process.env.VAPID_SUBJECT || 'mailto:orders@tokyo-restaurant.app',
      process.env.VAPID_PUBLIC_KEY,
      process.env.VAPID_PRIVATE_KEY,
    )
  } catch {
    return json(res, 500, { error: 'vapid_not_configured' })
  }

  const payload = JSON.stringify({
    title: 'طوكيو | TOKYO',
    body: STATUS_NAMES[status],
    url: `/track-order?id=${encodeURIComponent(orderId)}`,
    tag: `tokyo-${orderId}`,
  })

  try {
    const subs = await fsQuery('push', 'orderId', orderId)
    let sent = 0
    let failed = 0
    let pruned = 0
    for (const s of subs) {
      if (!s.endpoint || !s.keys?.p256dh || !s.keys?.auth) continue
      try {
        await webpush.sendNotification({ endpoint: s.endpoint, keys: s.keys }, payload, { TTL: 3600 })
        sent += 1
      } catch (e) {
        failed += 1
        if (e?.statusCode === 404 || e?.statusCode === 410) {
          await fsDelete(`push/${s._id}`).catch(() => {})
          pruned += 1
        }
      }
    }
    return json(res, 200, { ok: true, subs: subs.length, sent, failed, pruned })
  } catch {
    return json(res, 500, { error: 'server' })
  }
}
