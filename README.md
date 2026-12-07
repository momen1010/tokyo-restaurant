# 🍜 TOKYO / طوكيو

Production-ready restaurant web app for a real Egyptian restaurant.

## ✨ Features

### Customer
- 🍕 Categorized menu (crepes, pizza, sandwiches, pasta)
- 🛒 Cart with variants & add-ons
- 💳 Two checkout flows: Cash on delivery / Online payment
- 📱 WhatsApp auto-message with order details + tracking link
- 🔍 Real-time order tracking
- 👤 Guest checkout

### Admin
- 🔐 Custom Claims based auth
- 📊 Real-time orders dashboard (with sound notifications)
- 🛠️ Full product management (create, edit, archive)
- ⚙️ Delivery settings management
- 🏷️ Order status transitions

## 🏗️ Tech Stack
- Vite + React 18 + React Router 6
- Tailwind CSS (RTL-first)
- Firebase (Firestore + Auth)
- Framer Motion + canvas-confetti
- Vercel

## 🚀 Setup
1. `npm install`
2. Copy `.env.example` → `.env.local` (fill Firebase config)
3. `node scripts/seed-firestore.mjs --yes` (first time)
4. `npm run dev`

## 🔐 Admin Setup
```bash
set GOOGLE_APPLICATION_CREDENTIALS=C:\secure\key.json
node scripts/set-admin.mjs your@email.com --role=owner

## ⚠️ Before handover
The order WhatsApp number, the Vodafone Cash wallet and the InstaPay handle in
`src/features/checkout/domain/paymentConfig.js` are still placeholders / personal
numbers. They must be replaced with the restaurant's own before launch.
See [TODO-BEFORE-HANDOVER.md](TODO-BEFORE-HANDOVER.md).

## 🚚 Driver links, live tracking and push (added Dec 2026)

- **Driver link** — from the admin order panel, `لينك السواق` creates a random token, stores only
  its sha256 in `dispatch/{hash}` and copies `/d/<token>` to the clipboard. The page trades the
  token at `/api/driver-session` for a Firebase session limited to that one order
  (claims `driver: true, orderId`), then writes its position to `deliveries/{orderId}` every 10s.
  Links expire after 4 hours and can be revoked from the same panel.
- **Customer tracking** — `/track-order?id=<orderId>` now shows the driver on a map with distance
  and ETA, and can opt in to notifications.
- **Push** — subscriptions live in `push/{id}` (write-only from the browser). Changing an order's
  status calls `/api/push` (admin ID token required), which fans out through `web-push`.
- **PWA** — `manifest.webmanifest`, `sw.js` (offline shell + push) and an install prompt.

### Server env vars (Vercel -> Project -> Settings -> Environment Variables)

| Key | What it is |
| --- | --- |
| `FIREBASE_SERVICE_ACCOUNT_B64` | base64 of the Admin SDK key for `tokyo-bd717` (used by `api/*`) |
| `FIREBASE_WEB_API_KEY` | public web API key, used to validate the admin's ID token |
| `VAPID_PUBLIC_KEY` / `VAPID_PRIVATE_KEY` | Web Push keys (`npx web-push generate-vapid-keys`) |
| `VAPID_SUBJECT` | `mailto:` contact for the push service |

`VITE_VAPID_PUBLIC_KEY` in `.env.production` must match `VAPID_PUBLIC_KEY` - it is the public half,
safe to ship to the browser.
