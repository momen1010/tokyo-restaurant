import { initializeTestEnvironment, assertSucceeds, assertFails } from '@firebase/rules-unit-testing'
import { readFileSync } from 'fs'
import { doc, setDoc, updateDoc, deleteDoc, getDoc, getDocs, collection, query, where } from 'firebase/firestore'
const env = await initializeTestEnvironment({ projectId: 'demo-rules2', firestore: { host: 'localhost', port: 8081, rules: readFileSync('firestore.rules', 'utf8') } })
await env.withSecurityRulesDisabled(async (c) => {
  const d = c.firestore()
  await setDoc(doc(d, 'products/p1'), { name: 'x', basePrice: 8500, categoryId: 'crepe', isActive: true, isAvailable: true, sortOrder: 1 })
  await setDoc(doc(d, 'products/p2'), { name: 'hidden', basePrice: 100, categoryId: 'crepe', isActive: false, isAvailable: true })
  await setDoc(doc(d, 'categories/crepe'), { name: 'c', sortOrder: 1, isActive: true })
})
const admin = env.authenticatedContext('a1', { admin: true }).firestore()
const anon = env.unauthenticatedContext().firestore()
let bad = 0
const t = async (n, p) => { try { await p; console.log('PASS', n) } catch (e) { bad++; console.log('FAIL', n) } }
await t('public reads active products query', assertSucceeds(getDocs(query(collection(anon, 'products'), where('isActive', '==', true)))))
await t('public reads active category', assertSucceeds(getDoc(doc(anon, 'categories/crepe'))))
await t('public cannot read inactive product', assertFails(getDoc(doc(anon, 'products/p2'))))
await t('public cannot write product', assertFails(updateDoc(doc(anon, 'products/p1'), { basePrice: 1 })))
await t('public cannot create product', assertFails(setDoc(doc(anon, 'products/p9'), { name: 'n', basePrice: 1, categoryId: 'c', isActive: true, isAvailable: true })))
await t('public cannot delete product', assertFails(deleteDoc(doc(anon, 'products/p1'))))
await t('admin changes price', assertSucceeds(updateDoc(doc(admin, 'products/p1'), { basePrice: 9000 })))
await t('admin sets unavailable', assertSucceeds(updateDoc(doc(admin, 'products/p1'), { isAvailable: false })))
await t('admin merge upsert like admin UI', assertSucceeds(setDoc(doc(admin, 'products/p1'), { name: 'y', description: '', categoryId: 'crepe', basePrice: 9500, imageUrl: '/a.webp', sortOrder: 1, isActive: true, isAvailable: true, variants: [], addOns: [] }, { merge: true })))
await t('admin negative price denied', assertFails(updateDoc(doc(admin, 'products/p1'), { basePrice: -5 })))
await env.cleanup(); process.exit(bad ? 1 : 0)
