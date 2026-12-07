/**
 * Server helpers with no SDK dependency: a service-account JWT is exchanged for
 * an access token and Firestore is called over REST. Small, fast cold starts.
 *
 * Env:
 *   FIREBASE_SERVICE_ACCOUNT_B64  base64 of the Admin SDK key JSON
 *   FIREBASE_WEB_API_KEY          public web API key (used to validate ID tokens)
 */
import crypto from 'node:crypto'

const PROJECT = process.env.FIREBASE_PROJECT_ID || 'tokyo-bd717'
const BASE = `https://firestore.googleapis.com/v1/projects/${PROJECT}/databases/(default)/documents`

export const sha256 = (s) => crypto.createHash('sha256').update(String(s)).digest('hex')
export const last10 = (s) => String(s || '').replace(/\D/g, '').slice(-10)

export function json(res, code, body) {
  res.statusCode = code
  res.setHeader('Content-Type', 'application/json; charset=utf-8')
  res.setHeader('Cache-Control', 'no-store')
  res.end(JSON.stringify(body))
}

function serviceAccount() {
  const raw = process.env.FIREBASE_SERVICE_ACCOUNT_B64
  if (!raw) throw new Error('server_not_configured')
  return JSON.parse(Buffer.from(raw, 'base64').toString('utf8'))
}

const b64url = (buf) => Buffer.from(buf).toString('base64').replace(/=/g, '').replace(/\+/g, '-').replace(/\//g, '_')

function signJwt(payload, sa) {
  const header = { alg: 'RS256', typ: 'JWT', kid: sa.private_key_id }
  const body = `${b64url(JSON.stringify(header))}.${b64url(JSON.stringify(payload))}`
  const sig = crypto.createSign('RSA-SHA256').update(body).sign(sa.private_key)
  return `${body}.${b64url(sig)}`
}

let cached = { token: '', exp: 0 }
export async function accessToken() {
  const now = Math.floor(Date.now() / 1000)
  if (cached.token && cached.exp - 60 > now) return cached.token
  const sa = serviceAccount()
  const jwt = signJwt({
    iss: sa.client_email,
    scope: 'https://www.googleapis.com/auth/datastore',
    aud: 'https://oauth2.googleapis.com/token',
    iat: now,
    exp: now + 3600,
  }, sa)
  const res = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion: jwt }),
  })
  if (!res.ok) throw new Error('token_exchange_failed')
  const data = await res.json()
  cached = { token: data.access_token, exp: now + (data.expires_in || 3600) }
  return cached.token
}

/* ---------- Firestore REST value helpers ---------- */
const enc = (v) => {
  if (v === null || v === undefined) return { nullValue: null }
  if (typeof v === 'string') return { stringValue: v }
  if (typeof v === 'boolean') return { booleanValue: v }
  if (typeof v === 'number') return Number.isInteger(v) ? { integerValue: String(v) } : { doubleValue: v }
  if (v instanceof Date) return { timestampValue: v.toISOString() }
  if (Array.isArray(v)) return { arrayValue: { values: v.map(enc) } }
  if (typeof v === 'object') {
    const fields = {}
    for (const [k, val] of Object.entries(v)) fields[k] = enc(val)
    return { mapValue: { fields } }
  }
  return { nullValue: null }
}
const dec = (v) => {
  if (!v || typeof v !== 'object') return null
  if ('stringValue' in v) return v.stringValue
  if ('booleanValue' in v) return v.booleanValue
  if ('integerValue' in v) return Number(v.integerValue)
  if ('doubleValue' in v) return Number(v.doubleValue)
  if ('timestampValue' in v) return v.timestampValue
  if ('nullValue' in v) return null
  if ('arrayValue' in v) return (v.arrayValue.values || []).map(dec)
  if ('mapValue' in v) {
    const out = {}
    for (const [k, val] of Object.entries(v.mapValue.fields || {})) out[k] = dec(val)
    return out
  }
  return null
}

export async function fsGet(path) {
  const token = await accessToken()
  const res = await fetch(`${BASE}/${path}`, { headers: { Authorization: `Bearer ${token}` } })
  if (res.status === 404) return null
  if (!res.ok) throw new Error('firestore_read_failed')
  const doc = await res.json()
  const out = { _id: doc.name?.split('/').pop() }
  for (const [k, v] of Object.entries(doc.fields || {})) out[k] = dec(v)
  return out
}

export async function fsSet(path, fields) {
  const token = await accessToken()
  const mask = Object.keys(fields).map((k) => `updateMask.fieldPaths=${encodeURIComponent(k)}`).join('&')
  const body = { fields: {} }
  for (const [k, v] of Object.entries(fields)) body.fields[k] = enc(v)
  const res = await fetch(`${BASE}/${path}?${mask}`, {
    method: 'PATCH',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
  if (!res.ok) throw new Error('firestore_write_failed')
  return true
}

export async function fsQuery(collectionId, field, value) {
  const token = await accessToken()
  const res = await fetch(`${BASE}:runQuery`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      structuredQuery: {
        from: [{ collectionId }],
        where: { fieldFilter: { field: { fieldPath: field }, op: 'EQUAL', value: enc(value) } },
      },
    }),
  })
  if (!res.ok) throw new Error('firestore_query_failed')
  const rows = await res.json()
  return rows
    .filter((r) => r.document)
    .map((r) => {
      const out = { _id: r.document.name.split('/').pop() }
      for (const [k, v] of Object.entries(r.document.fields || {})) out[k] = dec(v)
      return out
    })
}

export async function fsDelete(path) {
  const token = await accessToken()
  await fetch(`${BASE}/${path}`, { method: 'DELETE', headers: { Authorization: `Bearer ${token}` } })
}

/** Firebase custom token: lets the driver page sign in with claims limited to one order. */
export async function customToken(uid, claims) {
  const sa = serviceAccount()
  const now = Math.floor(Date.now() / 1000)
  return signJwt({
    iss: sa.client_email,
    sub: sa.client_email,
    aud: 'https://identitytoolkit.googleapis.com/google.identity.identitytoolkit.v1.IdentityToolkit',
    iat: now,
    exp: now + 3600,
    uid,
    claims,
  }, sa)
}

/** Admin check: Google's Identity Toolkit validates the ID token; we require the
 *  admin custom claim that the admin panel already uses. */
const WEB_API_KEY = process.env.FIREBASE_WEB_API_KEY || 'AIzaSyD8riKj1cRU6QZL-6oRcJwMhpbZhlwim2s'

export async function requireAdmin(req) {
  const header = req.headers.authorization || ''
  const idToken = header.startsWith('Bearer ') ? header.slice(7) : ''
  if (!idToken) return null
  try {
    const res = await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${WEB_API_KEY}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ idToken }),
    })
    if (!res.ok) return null
    const data = await res.json()
    const user = data.users?.[0]
    if (!user) return null
    let claims = {}
    try { claims = JSON.parse(user.customAttributes || '{}') } catch { claims = {} }
    if (claims.admin !== true) return null
    return { uid: user.localId, email: user.email, claims }
  } catch {
    return null
  }
}

const hits = new Map()
export function rateLimited(key, max = 20, windowMs = 60_000) {
  const now = Date.now()
  const rec = hits.get(key)
  if (!rec || now - rec.start > windowMs) { hits.set(key, { start: now, n: 1 }); return false }
  rec.n += 1
  return rec.n > max
}

/** Customer-facing names for the order statuses (mirrors src/features/admin/data/orderStatus.js). */
export const STATUS_NAMES = {
  new: 'تم استلام الطلب',
  confirmed: 'تم تأكيد الطلب',
  preparing: 'طلبك بيتحضّر',
  ready: 'طلبك جاهز',
  out_for_delivery: 'طلبك في الطريق',
  delivered: 'طلبك وصل — بالهنا والشفا',
  cancelled: 'تم إلغاء الطلب',
}
