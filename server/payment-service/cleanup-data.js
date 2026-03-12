/**
 * Cleanup Script for Payment Service Database
 * This will delete all payments, keeping the database structure intact
 * 
 * Usage: node cleanup-data.js
 * 
 * WARNING: This will permanently delete all payments!
 */

import prisma from "./src/config/prisma.js";
import dotenv from "dotenv";

dotenv.config();

async function cleanup() {
  console.log("🧹 Starting cleanup of payments from payment-service database...\n");

  try {
    // Step 1: Count records before deletion
    const paymentCount = await prisma.payment.count();

    console.log(`📊 Current data:`);
    console.log(`   - Payments: ${paymentCount}\n`);

    if (paymentCount === 0) {
      console.log("✅ No payments to delete. Database is already clean!\n");
      return;
    }

    // Step 2: Delete all payments
    console.log("💳 Deleting all payments...");
    const deleteResult = await prisma.payment.deleteMany({});
    console.log(`   ✅ Deleted ${deleteResult.count} payment(s)\n`);

    // Verify deletion
    const remainingPayments = await prisma.payment.count();
    if (remainingPayments === 0) {
      console.log("✅ All payments deleted successfully!");
    } else {
      console.error(`⚠️  WARNING: ${remainingPayments} payments still remain!`);
    }

    console.log("\n✅ Payment service database cleaned!");

  } catch (error) {
    console.error("❌ Error during cleanup:", error);
    throw error;
  } finally {
    await prisma.$disconnect();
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
