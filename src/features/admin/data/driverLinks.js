/**
 * Driver links — a random short-lived token per order.
 * The token itself never goes into the order: only its sha256 lives in `dispatch`,
 * and the server trades it for a session that can see that one order.
 */
import { doc, setDoc, updateDoc, serverTimestamp } from 'firebase/firestore'
import { getDb } from '@/shared/firebase/client.js'

const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789' // no O/0/I/1

export function randomToken(bytes = 32) {
  const arr = new Uint8Array(bytes)
  crypto.getRandomValues(arr)
  return [...arr].map((b) => b.toString(16).padStart(2, '0')).join('')
}

export async function sha256Hex(text) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text))
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('')
}

export function newOrderCode(length = 8) {
  const bytes = new Uint8Array(length)
  crypto.getRandomValues(bytes)
  let out = ''
  for (let i = 0; i < length; i += 1) out += ALPHABET[bytes[i] % ALPHABET.length]
  return out
}

/** Create (or replace) the driver link for one order. Returns the full URL. */
export async function makeDriverLink(order) {
  const db = getDb()
  const token = randomToken(32)
  const hash = await sha256Hex(token)
  const expiresAt = Date.now() + 4 * 3600 * 1000
  await setDoc(doc(db, 'dispatch', hash), {
    orderId: order.id,
    createdAt: serverTimestamp(),
    expiresAt,
    revoked: false,
  })
  await updateDoc(doc(db, 'orders', order.id), { driverLinkHash: hash, driverLinkExpiresAt: expiresAt })
  return `${window.location.origin}/d/${token}`
}

/** Kill the current driver link: the server checks `revoked` before issuing a session. */
export async function revokeDriverLink(order) {
  if (!order?.driverLinkHash) return
  await setDoc(doc(getDb(), 'dispatch', order.driverLinkHash), { revoked: true }, { merge: true })
}
