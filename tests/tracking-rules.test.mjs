// Run with the Firestore emulator on port 8081: node tests/tracking-rules.test.mjs
import { initializeTestEnvironment, assertSucceeds, assertFails } from '@firebase/rules-unit-testing'
import { readFileSync } from 'fs'
import { doc, setDoc, updateDoc, deleteDoc, getDoc, getDocs, collection, serverTimestamp } from 'firebase/firestore'
const env = await initializeTestEnvironment({ projectId: 'demo-rules-trk', firestore: { host: 'localhost', port: 8081, rules: readFileSync('firestore.rules', 'utf8') } })
await env.withSecurityRulesDisabled(async (c) => {
  const d = c.firestore()
  await setDoc(doc(d, 'orders/o1'), { status: 'new', total: 20000, userId: null, items: [] })
  await setDoc(doc(d, 'tracking/o1'), { orderNumber: 'TOKYO-20261201-1234', status: 'new', total: 20000, createdAt: new Date() })
  await setDoc(doc(d, 'tracking/o3'), { orderNumber: 'TOKYO-20261201-9999', status: 'delivered', total: 100, createdAt: new Date() })
})
const admin = env.authenticatedContext('a1', { admin: true }).firestore()
const user = env.authenticatedContext('u1').firestore()
const anon = env.unauthenticatedContext().firestore()
let bad = 0
const t = async (n, p) => { try { await p; console.log('PASS', n) } catch (e) { bad++; console.log('FAIL', n) } }
const trk = (o = {}) => ({ orderNumber: 'TOKYO-20261201-1234', status: 'new', total: 20000, createdAt: serverTimestamp(), ...o })
await env.withSecurityRulesDisabled(async (c) => { await setDoc(doc(c.firestore(), 'orders/o2'), { status: 'new', total: 5000, userId: null, items: [] }) })
await t('anon get by id', assertSucceeds(getDoc(doc(anon, 'tracking/o1'))))
await t('anon list denied', assertFails(getDocs(collection(anon, 'tracking'))))
await t('user list denied', assertFails(getDocs(collection(user, 'tracking'))))
await t('guest creates matching tracking', assertSucceeds(setDoc(doc(anon, 'tracking/o2'), trk({ total: 5000 }))))
await t('create for missing order denied', assertFails(setDoc(doc(anon, 'tracking/nope'), trk())))
await t('create with wrong total denied', assertFails(setDoc(doc(anon, 'tracking/o1x'), trk({ total: 1 }))))
await t('create with extra field denied', assertFails(setDoc(doc(anon, 'tracking/o2'), { ...trk({ total: 5000 }), phone: '010' })))
await t('create with status != new denied', assertFails(setDoc(doc(anon, 'tracking/o2'), trk({ total: 5000, status: 'delivered' }))))
await t('create with bad orderNumber denied', assertFails(setDoc(doc(anon, 'tracking/o2'), trk({ total: 5000, orderNumber: 'hello' }))))
await t('anon overwrite existing denied', assertFails(setDoc(doc(anon, 'tracking/o1'), trk())))
await t('anon update denied', assertFails(updateDoc(doc(anon, 'tracking/o1'), { status: 'confirmed' })))
await t('user update denied', assertFails(updateDoc(doc(user, 'tracking/o1'), { status: 'confirmed' })))
await t('admin new->confirmed', assertSucceeds(updateDoc(doc(admin, 'tracking/o1'), { status: 'confirmed' })))
await t('admin skip step denied', assertFails(updateDoc(doc(admin, 'tracking/o1'), { status: 'delivered' })))
await t('admin change total denied', assertFails(updateDoc(doc(admin, 'tracking/o1'), { total: 1 })))
await t('admin reopen delivered denied', assertFails(updateDoc(doc(admin, 'tracking/o3'), { status: 'new' })))
await t('admin delete denied', assertFails(deleteDoc(doc(admin, 'tracking/o1'))))
await t('orders still not readable by anon', assertFails(getDoc(doc(anon, 'orders/o1'))))
await env.cleanup(); process.exit(bad ? 1 : 0)
