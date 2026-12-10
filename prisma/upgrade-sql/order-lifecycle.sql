-- Apply once to an existing database after backup and staging verification.
BEGIN;
ALTER TABLE "Product" ADD COLUMN IF NOT EXISTS "metadata" JSONB;
ALTER TABLE "Order" ADD COLUMN IF NOT EXISTS "reservationExpiresAt" TIMESTAMP(3), ADD COLUMN IF NOT EXISTS "paymentInitiatedAt" TIMESTAMP(3);
CREATE INDEX IF NOT EXISTS "Order_status_reservationExpiresAt_idx" ON "Order"("status", "reservationExpiresAt");
COMMIT;
