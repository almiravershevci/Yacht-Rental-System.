/**
 * Cleanup Script for Yacht Service Database
 * This will delete all bookings and payments, keeping yachts intact
 * 
 * Usage: node cleanup-data.js
 * 
 * WARNING: This will permanently delete all bookings and payments!
 */

import prisma from "./src/config/prisma.js";
import dotenv from "dotenv";

dotenv.config();

async function cleanup() {
  console.log("🧹 Starting cleanup of bookings and payments from yacht-service database...\n");

  try {
    // Step 1: Count records before deletion
    const bookingCount = await prisma.booking.count();
    const paymentCount = await prisma.payment.count();
    const yachtCount = await prisma.yacht.count();

    console.log(`📊 Current data:`);
    console.log(`   - Bookings: ${bookingCount}`);
    console.log(`   - Payments: ${paymentCount}`);
    console.log(`   - Yachts: ${yachtCount}\n`);

    if (bookingCount === 0 && paymentCount === 0) {
      console.log("✅ No bookings or payments to delete. Database is already clean!\n");
      console.log(`✅ Yachts preserved: ${yachtCount}`);
      return;
    }

    // Step 2: Delete all bookings (payments will cascade delete due to onDelete: Cascade)
    console.log("📅 Deleting all bookings...");
    if (bookingCount > 0) {
      const deleteBookings = await prisma.booking.deleteMany({});
      console.log(`   ✅ Deleted ${deleteBookings.count} booking(s)\n`);
    } else {
      console.log("   ℹ️  No bookings to delete\n");
    }

    // Step 3: Delete any remaining payments (in case of orphaned records)
    console.log("💳 Deleting any remaining payments...");
    const remainingPayments = await prisma.payment.count();
    if (remainingPayments > 0) {
      const deletePayments = await prisma.payment.deleteMany({});
      console.log(`   ✅ Deleted ${deletePayments.count} payment(s)\n`);
    } else {
      console.log("   ℹ️  No payments to delete (likely cascaded with bookings)\n");
    }

    // Step 4: Verify yacht data is intact
    console.log("⛵ Verifying yacht data...");
    const finalYachtCount = await prisma.yacht.count();
    const availableYachts = await prisma.yacht.count({
      where: { isDeleted: false, status: "AVAILABLE" },
    });

    if (finalYachtCount === yachtCount) {
      console.log(`   ✅ Yachts preserved: ${finalYachtCount} total, ${availableYachts} available\n`);
    } else {
      console.error(`   ⚠️  WARNING: Yacht count changed from ${yachtCount} to ${finalYachtCount}!`);
    }

    // Final summary
    console.log("✨ Cleanup completed successfully!");
    console.log("📝 Summary:");
    console.log(`   - Bookings deleted: ${bookingCount}`);
    console.log(`   - Payments deleted: ${paymentCount} (including cascaded)`);
    console.log(`   - Yachts preserved: ${finalYachtCount}`);
    console.log("\n✅ You can now start fresh with new bookings and payments!");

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
