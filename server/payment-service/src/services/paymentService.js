import prisma from "../config/prisma.js";
import axios from "axios";

const BOOKING_SERVICE_URL =
  process.env.BOOKING_SERVICE_URL ||
  "http://yacht-service:3003/api/v1/bookings";
const INTERNAL_SECRET = process.env.INTERNAL_SERVICE_SECRET;

const handleError = (error) => {
  if (error.response) {
    console.error("[Payment Service Error Response]", {
      status: error.response.status,
      data: error.response.data,
      url: error.config?.url,
    });

    const errorMessage =
      error.response.data?.error ||
      error.response.data?.message ||
      "Payment service error";
    const err = new Error(errorMessage);
    err.status = error.response.status;
    throw err;
  }

  console.error("[Payment Service Network Error]", error.message);
  const err = new Error("Payment service unavailable");
  err.status = 503;
  throw err;
};

/**
 * CREATE PAYMENT
 * Automatically sets status to COMPLETED and confirms the booking
 */
export const createPayment = async (data) => {
  let booking;
  try {
    const { data: bookingData } = await axios.get(
      `${BOOKING_SERVICE_URL}/${data.bookingId}`,
      {
        headers: {
          "x-internal-secret": INTERNAL_SECRET,
        },
      }
    );
    booking = bookingData;

    if (booking.status !== "PENDING") {
      throw new Error("BOOKING_NOT_PAYABLE");
    }

    if (Number(data.amount) !== Number(booking.totalPrice)) {
      throw new Error("INVALID_PAYMENT_AMOUNT");
    }
  } catch (err) {
    if (err.response && err.response.status === 404) {
      throw new Error("BOOKING_NOT_FOUND");
    }
    console.error("[Payment Service] Error verifying booking:", err.message);
    throw err;
  }

  const existingPayment = await prisma.payment.findUnique({
    where: { bookingId: data.bookingId },
  });

  if (existingPayment) {
    throw new Error("PAYMENT_ALREADY_EXISTS");
  }

  // Create payment with COMPLETED status
  const payment = await prisma.payment.create({
    data: {
      bookingId: data.bookingId,
      userId: data.userId,
      amount: data.amount,
      currency: "EUR",
      paymentMethod: data.paymentMethod,
      status: "COMPLETED", // ✅ Automatically set to COMPLETED when payment is made
    },
  });

  // ✅ AUTOMATIC BOOKING CONFIRMATION: Confirm booking when payment is completed
  if (booking.status === "PENDING") {
    try {
      await axios.patch(
        `${BOOKING_SERVICE_URL}/${data.bookingId}/status`,
        { status: "CONFIRMED" },
        {
          headers: {
            "x-internal-secret": INTERNAL_SECRET,
          },
        }
      );
      console.log(
        `[PAYMENT] Payment ${payment.id} created and completed. Booking ${data.bookingId} automatically confirmed.`
      );
    } catch (error) {
      console.error(
        `[PAYMENT] Failed to auto-confirm booking ${data.bookingId}:`,
        error.message
      );
      // Don't throw - payment creation succeeded, booking confirmation is secondary
    }
  }

  return payment;
};

/**
 * GET ALL PAYMENTS
 */
export const getAllPayments = async () => {
  return prisma.payment.findMany({
    orderBy: { createdAt: "desc" },
  });
};

/**
 * GET PAYMENT BY ID
 */
export const getPaymentById = async (id) => {
  return prisma.payment.findUnique({
    where: { id },
  });
};

/**
 * GET PAYMENT BY BOOKING ID
 */
export const getPaymentByBookingId = async (bookingId) => {
  return prisma.payment.findUnique({
    where: { bookingId: String(bookingId) },
  });
};

/**
 * GET PAYMENTS BY USER ID
 */
export const getPaymentsByUser = async (userId) => {
  return prisma.payment.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
  });
};

/**
 * CONFIRM PAYMENT
 */
export const confirmPayment = async (paymentId) => {
  const payment = await prisma.payment.findUnique({
    where: { id: paymentId },
  });

  if (!payment) {
    throw new Error("PAYMENT_NOT_FOUND");
  }

  if (payment.status === "COMPLETED") {
    return payment;
  }

  if (payment.status !== "PENDING") {
    throw new Error("INVALID_PAYMENT_STATE");
  }

  const confirmedPayment = await prisma.payment.update({
    where: { id: paymentId },
    data: {
      status: "COMPLETED",
    },
  });

  // ✅ AUTOMATIC BOOKING CONFIRMATION: Confirm booking when payment is completed
  try {
    await axios.patch(
      `${BOOKING_SERVICE_URL}/${payment.bookingId}/status`,
      { status: "CONFIRMED" },
      {
        headers: {
          "x-internal-secret": INTERNAL_SECRET,
        },
      }
    );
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

  return confirmedPayment;
};

/**
 * FAIL PAYMENT
 */
export const failPayment = async (id, reason) => {
  const payment = await prisma.payment.findUnique({
    where: { id },
  });

  if (!payment) {
    throw new Error("PAYMENT_NOT_FOUND");
  }

  // Allow failing payments that are PENDING or COMPLETED (for admin actions)
  if (payment.status === "FAILED" || payment.status === "REFUNDED") {
    throw new Error("Cannot fail a payment that is already failed or refunded");
  }

  return prisma.payment.update({
    where: { id },
    data: {
      status: "FAILED",
      failureReason: reason || "Admin marked as failed",
    },
  });
};

/**
 * REFUND PAYMENT
 */
export const refundPayment = async (paymentId) => {
  const payment = await prisma.payment.findUnique({
    where: { id: paymentId },
  });

  if (!payment) {
    throw new Error("PAYMENT_NOT_FOUND");
  }

  if (payment.status !== "COMPLETED") {
    throw new Error("ONLY_COMPLETED_CAN_BE_REFUNDED");
  }

  const refundedPayment = await prisma.payment.update({
    where: { id: paymentId },
    data: {
      status: "REFUNDED",
      refundedAt: new Date(),
    },
  });

  // Cancel booking when payment is refunded
  try {
    await axios.patch(
      `${BOOKING_SERVICE_URL}/${payment.bookingId}/status`,
      { status: "CANCELLED" },
      {
        headers: {
          "x-internal-secret": INTERNAL_SECRET,
        },
      }
    );
    console.log(
      `[PAYMENT] Payment ${paymentId} refunded. Booking ${payment.bookingId} automatically cancelled.`
    );
  } catch (error) {
    console.error(
      `[PAYMENT] Failed to cancel booking ${payment.bookingId}:`,
      error.message
    );
    // Don't throw - payment refund succeeded, booking cancellation is secondary
  }

  return refundedPayment;
};
