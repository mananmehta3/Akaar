# Akaar — Where Ideas Take Shape

**You bring the design. We find the printer.**

A mobile-first, two-sided 3D-printing marketplace prototype: customers upload real STL
files and get matched with printer-partner sellers; sellers run their printing business —
pricing, jobs, earnings, chat — from their own dashboard. Built as a BITSoM MBA e-commerce
project.

**Two colour themes, one app.** The customer side runs in Akaar's signature orange; the
seller side runs in its purple (both sampled from the logo's own nozzle-extrusion
gradient). This isn't two component sets — a single `data-role` attribute, set once on the
authenticated shell, overrides the `brand-*` colour tokens for everything under it (see
`src/index.css`), so anyone glancing at a screenshot during a demo can immediately tell
which side of the marketplace they're looking at.

## Running it

```bash
npm install
npm run dev
```

Open the printed local URL. The app is designed around a 390×844 mobile viewport — on a
desktop browser it renders inside a phone frame; on an actual phone it fills the screen.

## Login

|          | Email                    | Password  |
|----------|---------------------------|-----------|
| Customer | customer@akaar.com   | lilmohan123   |
| Seller   | seller@akaar.com     | lilmohan123   |

Or use **Continue as Customer** / **Continue as Seller** to skip the password. **Switch
Account** (Profile screen) flips between the two demo accounts instantly, for a live
two-sided demo in one tab.

### Two-tab live demo

For a classroom demo, open the app in **two browser tabs on the same URL/port** — e.g.
two tabs both on `http://localhost:5183`. Log one in as the customer and the other as the
seller. Because identity is stored per-tab (`sessionStorage`) while marketplace data is
shared (`localStorage`, live-synced across tabs via the `storage` event), the two tabs
stay logged in as different accounts *permanently*, and every action in one tab — placing
an order, accepting it, sending a chat message — appears in the other tab instantly, with
no reload and no manual "switch account" click. This only works across tabs on the same
origin; two different ports (or `file://`, or a different device) are different origins
and won't share anything.

## What's real vs. mock

- **Real:** STL parsing (dimensions, volume, print time, material estimate all come from
  actually parsing the file with `STLLoader`), the pricing engine, every order/job/message
  created during a session, and every seller pricing edit.
- **Mock, but legitimate:** the 8 bundled printer-seller profiles, their historical
  seed orders/reviews, and the 5 "demo" STL files — these are real, parseable binary STL
  files (see `scripts/generate-stl.mjs` / `scripts/verify-stl.mjs`), loaded through the
  exact same code path as a user's own upload, never a fake placeholder.

## Demo path

**Customer:** Login → Print My Design → upload your own `.stl` (or Try Demo Design) →
rotate/zoom the real model → see measured dimensions/volume → configure material, quality,
infill, colour, quantity → Find Compatible Printers → compare Best Match / Cheapest /
Fastest / Best Rated (each seller's *own* rates) → open a printer, see its price for
*your* design → Select → Checkout → Place Order → track it live → Chat with the seller.

**Seller:** Profile → Switch to Printer Partner → Dashboard (real earnings from real
orders) → Jobs → open a job → see the actual customer's uploaded model, the full
Customer Price / Platform Fee / Seller Payout / Seller Cost / Profit breakdown → Accept →
advance its status → Chat with the customer → My Printers to edit machine rate, material
rates, commission and minimum order fee (every future quote uses the new numbers
immediately).

## Stack

React + TypeScript + Vite + Tailwind CSS v4 + React Three Fiber + three-stdlib's
`STLLoader`/`STLExporter` + Zustand + Lucide icons. No backend — uploaded files become
`blob:` URLs (in-tab memory, not persisted — re-upload after a refresh), shared identically
between the customer and seller views within a session.

## Structure

- `src/store/useAppStore.ts` — the **shared** marketplace store: designs, printers, orders
  (also the seller's job queue), messages, read receipts. Persisted to `localStorage` and
  live-synced across browser tabs on the same origin via a `storage` event listener —
  this is what makes the two-tab live demo work.
- `src/store/useAuthStore.ts` — the **per-tab** identity store: current user, login state.
  Persisted to `sessionStorage`, deliberately *not* synced across tabs, so one tab can be
  the customer and another the seller without either login overwriting the other.
- `src/lib/stl.ts` — STL fetch/parse/validate, real volume computation (signed-tetrahedra),
  blob-URL conversion
- `src/lib/pricing.ts` — **the single pricing engine** (`calculatePrice`) used everywhere:
  configure screen, printer comparison, printer detail, checkout, order storage, seller job
  cards, seller earnings. Nothing computes a price independently.
- `src/lib/matching.ts` — the printer-matching/scoring algorithm
- `src/lib/chat.ts` — unread-message counting (per user, per order) from read receipts
- `src/data` — seed designs (5 real bundled STLs), printer-sellers (8, each with its own
  machine rate / material rates / commission / minimum fee), and the demo account records
- `src/screens/auth` — login / role selection
- `src/screens/seeker` — customer journey
- `src/screens/partner` — seller journey
- `src/screens/shared/Chat.tsx` — the order-linked chat thread, used by both roles
- `src/components/three/ModelViewer.tsx` — loads and renders real STL geometry, auto-fits
  the camera, exposes rotate/zoom/reset
- `scripts/generate-stl.mjs` — builds the 5 bundled demo STL files (real binary STL,
  verified round-trip in `scripts/verify-stl.mjs`)
