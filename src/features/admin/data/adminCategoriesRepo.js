/**
 * Admin categories repository — CRUD on /categories.
 * Rules allow public read of active categories and admin writes.
 */
import { collection, query, orderBy, onSnapshot, doc, setDoc, updateDoc, serverTimestamp } from 'firebase/firestore'
import { getDb } from '@/shared/firebase/client.js'

const CATEGORIES = 'categories'

export function subscribeCategories(onData, onError) {
  const db = getDb()
  const q = query(collection(db, CATEGORIES), orderBy('sortOrder'))
  return onSnapshot(
    q,
    (snap) => onData(snap.docs.map((d) => ({ id: d.id, ...d.data() }))),
    (err) => {
      console.error('[adminCategoriesRepo] subscribe error:', err)
      onError?.(err)
    }
  )
}

export async function upsertCategory(id, data) {
  const db = getDb()
  await setDoc(
    doc(db, CATEGORIES, id),
    {
      name: String(data.name ?? '').trim(),
      tagline: String(data.tagline ?? '').trim(),
      imageUrl: String(data.imageUrl ?? '').trim(),
      sortOrder: Number(data.sortOrder) || 0,
      isActive: data.isActive !== false,
      updatedAt: serverTimestamp(),
    },
    { merge: true }
  )
  return id
}

export async function setCategoryActive(id, isActive) {
  const db = getDb()
  await updateDoc(doc(db, CATEGORIES, id), { isActive, updatedAt: serverTimestamp() })
}
