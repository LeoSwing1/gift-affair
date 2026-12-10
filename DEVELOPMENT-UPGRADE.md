# Backend hardening increment

Source changes only; no production deployment or database changes performed.

- Payment creation reuses saved provider order IDs; conditional persistence prevents replacing a linked ID. Verification checks linked order, captured amount and currency; webhook updates are conditional and failed events cannot overwrite paid orders.
- Live checkout defaults closed; explicit ENABLE_LIVE_CHECKOUT=true, Razorpay credentials, webhook secret and successful Shiprocket pincode check are required in production. Serviceability uses existing default weight; validate actual packaging and rates before enabling.
- Unpaid cancellation without provider order uses an atomic claim before restocking. Orders with provider payment references require manual reconciliation; automated reservation expiry and refunds remain outstanding.
- Empty coupon/notice sets stay empty; replacement is transactional. Production fallback promotions disabled on API errors. Curated metadata is reused for matching catalogue slugs; full editable product metadata remains outstanding.
- Sitemap reads active database products; inactive products no longer resolve from bundled catalogue when database is available. Out-of-stock active products remain visible. Design system requires admin session in production.
- Admin customer summary API groups paid orders by email. Customer authentication and UI remain outstanding.
- Automatic shipment creation with fixed package weight removed; manual fulfillment until accurate package data and webhook-driven fulfillment are implemented.

## Setup and validation
1. Rotate credentials from the original archive; this archive excludes .env.local and git history. Create local environment from .env.example and configure secrets privately.
2. npm ci; npm run db:generate; npm run build. No schema changes in this increment. Do not seed an existing production database without review.
3. Test payment mismatch, duplicate callbacks, failed event after capture, concurrent cancellation, disabled promotions, inactive products, and sitemap against a staging database.
4. Keep live checkout disabled until payment reconciliation, stock expiry, shipping charges, refunds and notification reliability are tested. Webhook-first confirmation currently does not send notifications; durable outbox and retry processing remain necessary.
5. Remaining phases: customer accounts, wishlist, addresses, verified reviews, invoices, refund workflow, live courier rates and shipment creation, marketing automation, merchant feed, browser/performance/security tests and deployment.

Validation: TypeScript parser syntax scan only. Offline dependency installation failed because npm cache is incomplete. No full typecheck, build, runtime or provider tests performed.
