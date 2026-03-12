import prisma from "../config/prisma.js";
import { updateBookingStatus } from "./bookingService.js";

/**
 * CREATE PAYMENT
 * Automatically sets status to COMPLETED and confirms the booking
 */
export const createPayment = async ({ bookingId, amount, method }) => {
  // Verify booking exists
  const booking = await prisma.booking.findUnique({
    where: { id: bookingId },
  });

  if (!booking) {
    throw new Error("Booking not found");
  }

  // Create payment with COMPLETED status
  const payment = await prisma.payment.create({
    data: {
      bookingId,
      amount,
      method,
      status: "COMPLETED", // ✅ Automatically set to COMPLETED when payment is made
    },
    include: {
      booking: true,
    },
  });

  // ✅ AUTOMATIC BOOKING CONFIRMATION: Confirm booking when payment is completed
  if (booking.status === "PENDING") {
    try {
      await updateBookingStatus(bookingId, "CONFIRMED");
      console.log(
        `[PAYMENT] Payment ${payment.id} created and completed. Booking ${bookingId} automatically confirmed.`
      );
    } catch (error) {
      console.error(
        `[PAYMENT] Failed to auto-confirm booking ${bookingId}:`,
        error.message
      );
      // Don't throw - payment creation succeeded, booking confirmation is secondary
    }
  }

  return payment;
};

/**
 * UPDATE PAYMENT STATUS
 * Automatically confirms booking when payment is completed
 */
export const updatePaymentStatus = async (paymentId, newStatus) => {
  const allowedStatuses = ["PENDING", "COMPLETED", "FAILED", "REFUNDED"];

  if (!allowedStatuses.includes(newStatus)) {
    throw new Error(`Invalid payment status: ${newStatus}`);
  }

  // Get payment with booking
  const payment = await prisma.payment.findUnique({
    where: { id: paymentId },
    include: { booking: true },
  });

  if (!payment) {
    throw new Error("Payment not found");
  }

  // Update payment status
  const updatedPayment = await prisma.payment.update({
    where: { id: paymentId },
    data: { status: newStatus },
    include: { booking: true },
  });

  // ✅ AUTOMATIC BOOKING CONFIRMATION: If payment is completed, confirm the booking
  if (newStatus === "COMPLETED" && payment.booking.status === "PENDING") {
    try {
      await updateBookingStatus(payment.bookingId, "CONFIRMED");
      console.log(
        `[PAYMENT] Payment ${paymentId} completed. Booking ${payment.bookingId} automatically confirmed.`
      );
    } catch (error) {
      console.error(
        `[PAYMENT] Failed to auto-confirm booking ${payment.bookingId}:`,
        error.message
      );
      // Don't throw - payment update succeeded, booking confirmation is secondary
    }
  }

  return updatedPayment;
};

/**
 * GET PAYMENTS FOR A BOOKING
 */
export const getPaymentsByBooking = async (bookingId) => {
  return prisma.payment.findMany({
    where: { bookingId },
    orderBy: { createdAt: "desc" },
  });
};

/**
 * GET PAYMENT BY ID
 */
export const getPaymentById = async (paymentId) => {
  return prisma.payment.findUnique({
    where: { id: paymentId },
    include: { booking: true },
  });
};

/**
 * GET ALL PAYMENTS (ADMIN)
 */
export const getAllPayments = async () => {
  return prisma.payment.findMany({
    include: {
      booking: {
        include: {
          yacht: true,
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });
};
