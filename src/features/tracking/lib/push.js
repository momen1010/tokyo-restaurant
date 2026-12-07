/** Web Push: subscribe this device to order-status notifications.
 *  The subscription is stored server-side only; the browser never sees other orders. */
import { doc, setDoc, serverTimestamp } from 'firebase/firestore'
import { getDb } from '@/shared/firebase/client.js'

const VAPID = import.meta.env.VITE_VAPID_PUBLIC_KEY

function urlBase64ToUint8Array(base64String) {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4)
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/')
  const raw = atob(base64)
  const out = new Uint8Array(raw.length)
  for (let i = 0; i < raw.length; i += 1) out[i] = raw.charCodeAt(i)
  return out
}

async function sha256Hex(text) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text))
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('')
}

export const pushSupported = () =>
  typeof window !== 'undefined' && 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window

/** Subscribe this device to updates for one order. */
export async function enablePush(orderId) {
  if (!pushSupported()) return { ok: false, reason: 'unsupported' }
  if (!VAPID) return { ok: false, reason: 'not_configured' }

  const permission = await Notification.requestPermission()
  if (permission !== 'granted') return { ok: false, reason: permission }

  const reg = await navigator.serviceWorker.ready
  let sub = await reg.pushManager.getSubscription()
  if (!sub) {
    sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: urlBase64ToUint8Array(VAPID) })
  }

  const id = await sha256Hex(sub.endpoint)
  await setDoc(doc(getDb(), 'push', id), {
    endpoint: sub.endpoint,
    keys: sub.toJSON().keys,
    orderId: String(orderId || ''),
    createdAt: serverTimestamp(),
    expireAt: Date.now() + 1000 * 60 * 60 * 24 * 30,
  })
  return { ok: true }
}

/** Show a notification from the page while it is open (no server round trip). */
export async function notifyNow(title, body, url = '/track-order') {
  if (typeof Notification === 'undefined' || Notification.permission !== 'granted') return
  try {
    const reg = await navigator.serviceWorker?.ready
    if (reg?.showNotification) {
      await reg.showNotification(title, { body, icon: '/icons/icon-192.png', badge: '/icons/icon-192.png', dir: 'rtl', lang: 'ar', tag: 'tokyo-order', data: { url } })
    } else {
      new Notification(title, { body, icon: '/icons/icon-192.png' })
    }
  } catch { /* blocked */ }
}
