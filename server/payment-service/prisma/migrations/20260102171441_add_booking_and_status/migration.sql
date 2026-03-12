/* ================================
   SAFE PAYMENT MIGRATION
   ================================ */

-- 1️⃣ Create enums (safe if not existing)
DO $$ BEGIN
  CREATE TYPE "PaymentStatus" AS ENUM ('PENDING', 'COMPLETED', 'FAILED', 'REFUNDED');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE "PaymentMethod" AS ENUM ('CARD', 'PAYPAL', 'BANK_TRANSFER');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

-- 2️⃣ Add new columns as NULLABLE
ALTER TABLE "Payment"
ADD COLUMN IF NOT EXISTS "bookingId" INTEGER,
ADD COLUMN IF NOT EXISTS "currency" TEXT DEFAULT 'EUR',
ADD COLUMN IF NOT EXISTS "updatedAt" TIMESTAMP(3);

-- 3️⃣ Convert userId safely (String → Int)
ALTER TABLE "Payment"
ADD COLUMN IF NOT EXISTS "userId_new" INTEGER;

UPDATE "Payment"
SET "userId_new" = CAST("userId" AS INTEGER)
WHERE "userId_new" IS NULL;

-- 4️⃣ Convert paymentMethod safely (String → Enum)
ALTER TABLE "Payment"
ADD COLUMN IF NOT EXISTS "paymentMethod_new" "PaymentMethod";

UPDATE "Payment"
SET "paymentMethod_new" =
  CASE
    WHEN LOWER("paymentMethod") = 'card' THEN 'CARD'::"PaymentMethod"
    WHEN LOWER("paymentMethod") = 'paypal' THEN 'PAYPAL'::"PaymentMethod"
    ELSE 'BANK_TRANSFER'::"PaymentMethod"
  END
WHERE "paymentMethod_new" IS NULL;

-- 5️⃣ Convert status safely (String → Enum)
ALTER TABLE "Payment"
ADD COLUMN IF NOT EXISTS "status_new" "PaymentStatus" DEFAULT 'PENDING';

UPDATE "Payment"
SET "status_new" =
  CASE
    WHEN LOWER("status") = 'completed' THEN 'COMPLETED'::"PaymentStatus"
    WHEN LOWER("status") = 'failed' THEN 'FAILED'::"PaymentStatus"
    WHEN LOWER("status") = 'refunded' THEN 'REFUNDED'::"PaymentStatus"
    ELSE 'PENDING'::"PaymentStatus"
  END
WHERE "status_new" IS NULL;

-- 6️⃣ Drop old columns
ALTER TABLE "Payment"
DROP COLUMN IF EXISTS "userId",
DROP COLUMN IF EXISTS "paymentMethod",
DROP COLUMN IF EXISTS "status";

-- 7️⃣ Rename new columns
ALTER TABLE "Payment"
RENAME COLUMN "userId_new" TO "userId";

ALTER TABLE "Payment"
RENAME COLUMN "paymentMethod_new" TO "paymentMethod";

ALTER TABLE "Payment"
RENAME COLUMN "status_new" TO "status";

-- 🔧 Backfill bookingId
UPDATE "Payment"
SET "bookingId" = id
WHERE "bookingId" IS NULL;

-- 🔧 Backfill updatedAt
UPDATE "Payment"
SET "updatedAt" = NOW()
WHERE "updatedAt" IS NULL;

-- 8️⃣ Enforce NOT NULL constraints
ALTER TABLE "Payment"
ALTER COLUMN "bookingId" SET NOT NULL,
ALTER COLUMN "userId" SET NOT NULL,
ALTER COLUMN "paymentMethod" SET NOT NULL,
ALTER COLUMN "status" SET NOT NULL,
ALTER COLUMN "updatedAt" SET NOT NULL;

-- 9️⃣ Unique constraint
CREATE UNIQUE INDEX IF NOT EXISTS "Payment_bookingId_key"
ON "Payment"("bookingId");
