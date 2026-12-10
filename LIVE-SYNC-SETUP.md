# Live sync setup
This archive is configured for the supplied Supabase host and Brevo sender, not connected or migrated remotely. Rotate the previously disclosed Brevo key. No secrets are bundled.

1. Back up the existing database and test on staging. Copy `.env.example` to `.env.local` (or merge into your existing private file). Replace REPLACE_PASSWORD with the URL-encoded database password, set the new Brevo key and secure admin credentials. Verify the sender in Brevo.
2. Run `npm ci`, then `npm run db:setup`. This loads Next environment files, generates Prisma, synchronizes the schema using Prisma db push (no destructive flags), then probes the new columns. This is schema synchronization, not a versioned migration history. The existing additive SQL patch is in prisma/upgrade-sql/order-lifecycle.sql for existing databases. Do not apply destructive changes or reset the database.
3. Run `npm run db:check` to recheck without schema changes, then `npm run dev` and visit /admin/integrations. Check connections and retry reservation cleanup. Existing rows without reservation timestamps are intentionally not expired automatically.
4. Publish real products in admin. Homepage and shop no longer retain demo products on empty/error API results. Other surfaces (search, related products, occasions, cart) still require a separate full live catalogue audit.
5. Run npm run build and test on staging. Keep ENABLE_LIVE_CHECKOUT=false until payment and delivery tests pass. Provider connection checks do not prove actual delivery.
