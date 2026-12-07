# Tokyo design system

The menu is the biggest surface on this site, so its rules live in one place and
every screen follows them. Nothing downstream hardcodes a colour, a radius or a
font size.

## Where things live

| File | What it owns |
| --- | --- |
| `src/design/tokens.css` | Every colour, type size, space step, radius, shadow and motion value, as CSS custom properties. Also the RGB channel variables that let Tailwind apply `/10`–`/80` opacity to a token. |
| `tailwind.config.js` | Maps those variables onto Tailwind (`bg-coal`, `text-paper-mute`, `text-h3`, `rounded-pill`, `shadow-2`, `duration-2`). |
| `src/design/tokens.js` | JS mirror, only for values that must exist in JavaScript (map layers, canvas). |
| `src/design/components/` | `Price`, `AddButton` — the two pieces that repeat on every screen. |
| `src/features/design/DesignSystemPage.jsx` | The living page: swatches, type scale, buttons, card in both layouts, fields, modal. Runs in dev at `/design`. |

## Colour

One accent, four steps. `blood` (#E11D2E) is the logo red and the only primary
action colour; `blood-bright` (#FF2D4A) is hover, active and price; `blood-deep`
and `blood-darker` are pressed states and deep glows.

Neutrals are near-black, never grey: `black` canvas, `coal` surface,
`coal-soft` raised surface and inputs, `coal-line` hairline.

Type on dark has exactly four levels: `paper`, `paper-dim` (secondary copy),
`paper-mute` (metadata, captions), `paper-faint` (placeholders, disabled).

## Type

`Reem Kufi` for display and prices, `IBM Plex Sans Arabic` for body. Sizes are
fluid (`clamp`) and named by role, not by number: `text-d1` page title,
`text-d2` section title, `text-h1`–`text-h3`, `text-b1`/`text-b2`, `text-cap`.

## Numbers and money

Prices are integer piasters in the data and formatted at the edge
(`formatEGP`, `egpNumber`). They print as `٨٥ ج.م` — no trailing `.00`, digits
LTR-isolated and tabular (`.num`), currency one step smaller. Counts use the
same Arabic-Indic digits through `num()`.

## Menu structure

- Sticky category chips with per-section counts, scroll-spy, and deep links
  (`/menu#pizza`).
- A section header (name, tagline, count) before every group.
- Phones get a compact row card (88px photo, name, one line of description,
  price, add button) — 88 items at ~119px each instead of a full-bleed photo
  per item.
- Desktop gets an image-first card: 4:3 photo, name, description, then one
  footer row with the price and the add button.
- Photos ship at 480 / 768 / 1024 wide with `srcset` and reserved space, so a
  phone never downloads the 1024 file and nothing jumps while loading.

## Cart

The drawer is a receipt, not a second menu: divided rows, compact stepper,
line total on the row, order type segmented control, then subtotal, discount,
delivery and the total. The total also sits inside the checkout button so the
amount you are about to pay is on the button you press.

## Rules of thumb

1. New colour or size? Add a token, then use it. Do not write a raw hex in a
   component.
2. Two screens need the same thing? It becomes a component in
   `src/design/components/`.
3. Prices always use `Price`; money strings in prose use `formatEGP`.
4. Nothing covers the menu: floating prompts are slim bottom bars that wait
   until the visitor has scrolled, and remember a "no".
