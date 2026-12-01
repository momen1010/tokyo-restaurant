import { collection, doc, getDoc, getDocs, query, where } from 'firebase/firestore'
import { getDb, isFirebaseConfigured } from '@/shared/firebase/client.js'
import { categories as phCats, products as phProducts, placeholderSettings } from '../data/placeholderMenu.js'
import { normalizeCategory, normalizeProduct, normalizeSettings } from '../domain/model.js'

const bySort = (a, b) => a.sortOrder - b.sortOrder

const localMenu = () => ({
  source: 'placeholder',
  categories: phCats.map((c) => normalizeCategory(c.id, c)).sort(bySort),
  products: phProducts.map((p, i) => normalizeProduct(p.id, { sortOrder: i + 1, ...p })).sort(bySort),
  settings: normalizeSettings(placeholderSettings),
})

/**
 * Public read from Firestore. Queries MUST filter isActive == true: the Rules only allow reading active docs to the public.
 * If Firestore fails or comes back empty, fall back to the built-in menu so the public menu is never blank.
 */
export async function loadMenu() {
  try {
    const db = getDb()
    const [cs, ps, st] = await Promise.all([
      getDocs(query(collection(db, 'categories'), where('isActive', '==', true))),
      getDocs(query(collection(db, 'products'), where('isActive', '==', true))),
      getDoc(doc(db, 'settings', 'public')),
    ])
    const categories = cs.docs.map((d) => normalizeCategory(d.id, d.data())).sort(bySort)
    const products = ps.docs.map((d) => normalizeProduct(d.id, d.data())).sort(bySort)
    if (categories.length === 0 || products.length === 0) return localMenu()
    return {
      source: 'firestore',
      categories,
      products,
      settings: normalizeSettings(st.exists() ? st.data() : {}),
    }
  } catch (e) {
    console.warn('[menu] Firestore unavailable, using built-in menu:', e?.code || e?.message)
    return localMenu()
  }
}
