/**
 * Cleanup Script: Delete all bookings and payments
 * This script will:
 * 1. Delete all payments from payment-service database
 * 2. Delete all bookings from yacht-service database (which will cascade delete payments in yacht-service)
 * 3. Keep all yachts and their data intact
 * 
 * Usage: node scripts/cleanup-bookings-payments.js
 * 
 * WARNING: This will permanently delete all bookings and payments data!
 */

import { PrismaClient as YachtPrismaClient } from "../yacht-service/node_modules/@prisma/client/index.js";
import { PrismaClient as PaymentPrismaClient } from "../payment-service/node_modules/@prisma/client/index.js";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load environment variables
dotenv.config({ path: path.join(__dirname, "../yacht-service/.env") });
dotenv.config({ path: path.join(__dirname, "../payment-service/.env") });

// Initialize Prisma clients
const yachtPrisma = new YachtPrismaClient({
  datasources: {
    db: {
      url: process.env.DATABASE_URL || "postgresql://admin:admin@localhost:5432/yachtdb?schema=public",
    },
  },
});

const paymentPrisma = new PaymentPrismaClient({
  datasources: {
    db: {
      url: process.env.PAYMENT_DATABASE_URL || process.env.DATABASE_URL || "postgresql://admin:admin@localhost:5432/paymentdb?schema=public",
    },
  },
});

async function cleanup() {
  console.log("🧹 Starting cleanup of bookings and payments...\n");

  try {
    // Step 1: Delete all payments from payment-service database
    console.log("📊 Step 1: Deleting payments from payment-service database...");
    const paymentCount = await paymentPrisma.payment.count();
    if (paymentCount > 0) {
      await paymentPrisma.payment.deleteMany({});
      console.log(`   ✅ Deleted ${paymentCount} payment(s) from payment-service\n`);
    } else {
      console.log("   ℹ️  No payments found in payment-service database\n");
    }

    // Step 2: Delete all bookings from yacht-service database
    // This will cascade delete payments in yacht-service due to onDelete: Cascade
    console.log("📅 Step 2: Deleting bookings from yacht-service database...");
    const bookingCount = await yachtPrisma.booking.count();
    if (bookingCount > 0) {
      await yachtPrisma.booking.deleteMany({});
      console.log(`   ✅ Deleted ${bookingCount} booking(s) from yacht-service (payments cascaded)\n`);
    } else {
      console.log("   ℹ️  No bookings found in yacht-service database\n");
    }

    // Step 3: Verify yacht data is intact
    console.log("⛵ Step 3: Verifying yacht data...");
    const yachtCount = await yachtPrisma.yacht.count();
    const availableYachts = await yachtPrisma.yacht.count({
      where: { isDeleted: false, status: "AVAILABLE" },
    });
    console.log(`   ✅ Yachts preserved: ${yachtCount} total, ${availableYachts} available\n`);

    console.log("✨ Cleanup completed successfully!");
    console.log("📝 Summary:");
    console.log(`   - Payments deleted: ${paymentCount}`);
    console.log(`   - Bookings deleted: ${bookingCount}`);
    console.log(`   - Yachts preserved: ${yachtCount}`);
    console.log("\n✅ You can now start fresh with new bookings and payments!");

  } catch (error) {
    console.error("❌ Error during cleanup:", error);
    throw error;
  } finally {
    await yachtPrisma.$disconnect();
    await paymentPrisma.$disconnect();
  }
}

// Run the cleanup
cleanup()
  .then(() => {
    console.log("\n🎉 Script completed successfully!");
    process.exit(0);
  })
  .catch((error) => {
    console.error("\n💥 Script failed:", error);
    process.exit(1);
  });
