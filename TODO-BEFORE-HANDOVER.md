# قبل التسليم للفرع — Before handover to the restaurant

These values are still placeholders or personal numbers. They must be replaced
with the restaurant's own details before the site is handed over or launched
publicly. All of them live in one file:

`src/features/checkout/domain/paymentConfig.js`

| Setting | Current value | What it must be |
| --- | --- | --- |
| `whatsapp.number` (where an order is sent on WhatsApp) | `201556507666` | The restaurant's order number, in international format with no `+` and no spaces (for example `201221104263`) |
| `whatsapp.displayNumber` | `015 5650 7666` | The same number, written the way the restaurant wants it shown |
| `vodafoneCash.number` | `01119346488` | The restaurant's Vodafone Cash wallet (this is currently a personal number) |
| `vodafoneCash.displayNumber` | `011 1934 6488` | The same wallet, formatted for display |
| `instapay.handle` | `tokyo@instapay` | The restaurant's real InstaPay handle, or remove the InstaPay option if they do not use it |

The footer contact details (phone, address, Facebook) are in
`src/features/home/components/Footer.jsx` and were taken from the restaurant's
published menu, so they are already the restaurant's own.

Once the numbers are known, change them in `paymentConfig.js` only. Nothing
else reads them from anywhere else.

## New since the driver/push work (Dec 2026)

- Push needs the `VAPID_*` and `FIREBASE_SERVICE_ACCOUNT_B64` env vars in Vercel (see README).
  Until they are set, `/api/push` returns `vapid_not_configured` and the app keeps working.
- Driver links are per order and expire after 4 hours. The driver page needs location permission
  on the phone; without it the customer just sees "السواق لسه بيفتح اللينك".
- `firestore.rules` gained `dispatch`, `deliveries` and `push`; deploy with
  `firebase deploy --only firestore:rules --project tokyo-bd717`.
