/**
 * Tracking repository — fetch orders for the signed-in customer.
 * Firestore rules enforce userId == auth.uid.
 */
import {
    collection,
    query,
    where,
    orderBy,
    onSnapshot,
    doc,
    setDoc,
    updateDoc,
    serverTimestamp,
  } from 'firebase/firestore'
  import { getDb } from '@/shared/firebase/client.js'
  
  const ORDERS = 'orders'
  
  /**
   * Subscribe to the current user's orders (real-time).
   * @param {string} userId
   * @param {(orders: Array) => void} onData
   * @param {(err: Error) => void} onError
   * @returns {() => void} unsubscribe
   */
  export function subscribeMyOrders(userId, onData, onError) {
    const db = getDb()
    const q = query(
      collection(db, ORDERS),
      where('userId', '==', userId),
      orderBy('createdAt', 'desc')
    )
  
    return onSnapshot(
      q,
      (snap) => {
        const orders = snap.docs.map((d) => ({ id: d.id, ...d.data() }))
        onData(orders)
      },
      (err) => {
        console.error('[trackingRepo] subscribeMyOrders error:', err)
        onError?.(err)
      }
    )
  }
  
  /**
   * Find a specific order by orderNumber (client-side filter of own orders).
   * @param {Array} orders
   * @param {string} orderNumber
   */
  export function findOrderByNumber(orders, orderNumber) {
    return orders.find((o) => o.orderNumber === orderNumber) ?? null
  }

/** Public tracking doc (same id as the order). No personal data. Rules: get by id only. */
const TRACKING = 'tracking'

/** Live driver position for one order. Public get, no personal data (lat/lng/stage/at only). */
export function subscribeDelivery(orderId, onData, onError) {
  return onSnapshot(
    doc(getDb(), 'deliveries', orderId),
    (snap) => onData(snap.exists() ? { id: snap.id, ...snap.data() } : null),
    (err) => onError?.(err)
  )
}

export async function createTracking(orderId, { orderNumber, total }) {
  await setDoc(doc(getDb(), TRACKING, orderId), {
    orderNumber,
    status: 'new',
    total,
    createdAt: serverTimestamp(),
  })
}

export function subscribeTracking(orderId, onData, onError) {
  return onSnapshot(
    doc(getDb(), TRACKING, orderId),
    (snap) => onData(snap.exists() ? { id: snap.id, ...snap.data() } : null),
    (err) => onError?.(err)
  )
}

/** Admin only (rules). Best effort: old orders have no tracking doc. */
export async function updateTrackingStatus(orderId, status) {
  try {
    await updateDoc(doc(getDb(), TRACKING, orderId), { status })
  } catch (e) {
    console.warn('[tracking] status not mirrored:', e?.code || e)
  }
}
