/* TOKYO service worker — installable app, fast repeat visits, order notifications.
   Strategy: network-first for pages (falls back to the cached shell / offline page),
   stale-while-revalidate for same-origin assets, passthrough for tiles & fonts. */
const VERSION = 'tokyo-v1'
const SHELL = `${VERSION}-shell`
const ASSETS = `${VERSION}-assets`
const SHELL_URLS = ['/', '/offline.html', '/manifest.webmanifest', '/icons/icon-192.png', '/icons/icon-512.png']

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(SHELL).then((c) => c.addAll(SHELL_URLS)).then(() => self.skipWaiting()).catch(() => self.skipWaiting()),
  )
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => !k.startsWith(VERSION)).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  )
})

self.addEventListener('fetch', (event) => {
  const req = event.request
  if (req.method !== 'GET') return
  const url = new URL(req.url)
  // never cache the server API
  if (url.pathname.startsWith('/api/')) return

  // pages
  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req)
        .then((res) => {
          const copy = res.clone()
          caches.open(SHELL).then((c) => c.put(req, copy)).catch(() => {})
          return res
        })
        .catch(async () => (await caches.match(req)) || (await caches.match('/')) || (await caches.match('/offline.html'))),
    )
    return
  }

  // same-origin assets: serve fast, refresh in background
  if (url.origin === self.location.origin) {
    event.respondWith(
      caches.open(ASSETS).then(async (cache) => {
        const cached = await cache.match(req)
        const network = fetch(req)
          .then((res) => {
            if (res && res.status === 200) cache.put(req, res.clone()).catch(() => {})
            return res
          })
          .catch(() => cached)
        return cached || network
      }),
    )
  }
})

// background push from the order server (works with the app closed)
self.addEventListener('push', (event) => {
  let data = {}
  try { data = event.data ? event.data.json() : {} } catch { data = { body: event.data ? event.data.text() : '' } }
  event.waitUntil(
    self.registration.showNotification(data.title || 'طوكيو | TOKYO', {
      body: data.body || 'في جديد على طلبك',
      icon: '/icons/icon-192.png',
      badge: '/icons/icon-192.png',
      dir: 'rtl',
      lang: 'ar',
      tag: data.tag || 'tokyo-order',
      data: { url: data.url || '/track-order' },
    }),
  )
})

self.addEventListener('notificationclick', (event) => {
  event.notification.close()
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((list) => {
      const url = (event.notification.data && event.notification.data.url) || '/track-order'
      const open = list.find((c) => c.url.includes(url))
      if (open) return open.focus()
      return self.clients.openWindow(url)
    }),
  )
})
