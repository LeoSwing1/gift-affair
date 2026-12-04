# Gift Affairs — storefront

Gifting e-commerce built on Next.js 15 (App Router), TypeScript and Prisma.
The whole site runs with **no configuration at all** — it falls back to a
bundled catalogue — and each integration switches on when you add its key.

    npm install
    cp .env.example .env.local
    npm run dev          # http://localhost:3000

## Pages

| Route | What it is |
|---|---|
| `/` | Home — click-to-unwrap ribbon intro, occasions, featured gifts, corporate, newsletter |
| `/shop` | Full catalogue with filters, search, sort, URL-synced state |
| `/product/[slug]` | Gallery, gift wrap, personalisation, pincode check, related gifts, Product JSON-LD |
| `/cart` | Per-line gift wrap, coupon codes, free-shipping meter, upsells |
| `/checkout` | Four-step flow: details → delivery → gift options → payment |
| `/occasions`, `/occasions/[slug]` | Eight occasion landing pages (good for SEO and ads) |
| `/corporate` | Bulk enquiry flow with its own quote form |
| `/about`, `/contact`, `/faq`, `/track` | Supporting pages; FAQ ships FAQPage JSON-LD |
| `/policies/{shipping,refund,terms,privacy}` | The four pages Razorpay requires before activation |
| `/admin` | Products, stock and order management |

`sitemap.xml` and `robots.txt` are generated from the catalogue automatically.

## Filters on /shop

Occasion · who it's for · gift type · price band · personalisable · in stock,
plus search and five sort orders. Filter state is written to the URL, so
`/shop?occasion=Diwali&price=2000-3500` is a shareable, ad-ready link.

## Integrations

Each one reads from `.env` and is inert until its key is set. See
`.env.example` for the full list and what each needs.

| Integration | Where it lives | Status without a key |
|---|---|---|
| Postgres via Prisma | `src/lib/prisma.ts` | Bundled catalogue is served instead |
| **Razorpay** | `src/lib/integrations/razorpay.ts` + `/api/payment/*` | Orders recorded as payment pending |
| **Brevo email** | `src/lib/brevo.ts` | Mail is skipped, order still saved |
| **WhatsApp Business API** | `src/lib/integrations/whatsapp.ts` | Deep links still work; templates are skipped |
| **Shiprocket** | `src/lib/integrations/shiprocket.ts` | Falls back to the static pincode list |
| GA4 / Meta Pixel / GTM | `src/lib/analytics.ts`, `src/app/layout.tsx` | Events are no-ops |

Payment is a three-step flow, all server-verified:
`/api/payment/create` mints a Razorpay order from the server-side total →
Razorpay checkout opens in the browser →
`/api/payment/verify` checks the HMAC signature before anything is marked paid,
then fires the confirmation email, the WhatsApp template and the Shiprocket
shipment. `/api/payment/webhook` is the safety net if the customer closes the tab.

## Two internal pages

| Route | What it does |
|---|---|
| `/admin/setup` | Live launch checklist — reads your actual env and config and lists exactly what is still missing. Check here instead of asking. |
| `/design-system` | The whole design library: colour tokens, gradients, type scale, every component and state, motifs, and motion specs. |

## The only file that needs client input

`src/config/client.ts`. Legal entity name, GSTIN, jurisdiction, domain, real
proof numbers. Anything still marked `todo(...)` shows up on `/admin/setup`.
API keys stay in `.env`.

**Analytics events already wired:** `view_item`, `view_item_list`, `select_item`,
`add_to_cart`, `remove_from_cart`, `view_cart`, `begin_checkout`,
`add_shipping_info`, `add_payment_info`, `purchase`, `search`,
`filter_applied`, `generate_lead`, `sign_up`, plus WhatsApp, call,
gift-wrap and pincode events. GA4 names are mapped to their Meta Pixel
equivalents automatically.

## Going live — order of work

Three things need outside approval and take 3–7 days each. Start them first;
they do not wait on design or development.

1. **Razorpay KYC** — PAN, GSTIN, current account, business proof, and the
   four policy pages live at `/policies/*`.
2. **WhatsApp Business API** — needs a verified Facebook Business Manager and
   a spare phone number (the API number stops working in the normal app).
3. **Google Merchant Center** — domain verification, then the product feed.

Then: set `DATABASE_URL`, run `npx prisma generate && npx prisma migrate deploy`,
seed the catalogue, add the analytics IDs, and set
`ALLOW_UNPAID_ORDER_INTAKE=false` once Razorpay verification is live.

## Things to confirm before launch

- Legal entity name, registered address and GSTIN in `src/lib/policies.ts`
  (bracketed placeholders) — have the CA or a lawyer read the four policies.
- Final domain in `NEXT_PUBLIC_SITE_URL` and `BRAND.domain` (`src/lib/site.ts`).
- Replace the placeholder Unsplash photography in `src/data/products.ts`
  with the client's own product shots.
- Gift wrap prices, coupon codes, shipping thresholds and serviceable
  pincodes all live in `src/lib/site.ts`.

## Content you can edit without touching components

| File | Holds |
|---|---|
| `src/lib/site.ts` | Brand details, nav, gift wraps, delivery, coupons, FAQs, occasions |
| `src/lib/policies.ts` | The four policy documents |
| `src/data/products.ts` | Catalogue, categories, occasions, recipients, price bands |
