import * as paymentService from "../services/paymentService.js";
import * as bookingService from "../services/bookingService.js";
import {
  validateCreatePayment,
  validateFailPayment,
} from "../validators/paymentValidator.js";
import { logAudit } from "../middleware/auditLog.js";

/* ================= USER ================= */

export const pay = async (req, res, next) => {
  try {
    validateCreatePayment(req.body);

    const payment = await paymentService.createPayment(req.user.id, req.body);

    logAudit("CREATE", "Payment", {}, payment);

    res.status(201).json({
      message: "Payment created. Awaiting confirmation.",
      payment,
    });
  } catch (err) {
    next(err);
  }
};

export const getPaymentsByUser = async (req, res, next) => {
  try {
    const payments = await paymentService.getMyPayments(req.user.id);
    res.status(200).json(payments);
  } catch (err) {
    next(err);
  }
};

export const getPaymentByBooking = async (req, res, next) => {
  try {
    const payment = await paymentService.getPaymentByBooking(
      req.params.bookingId
    );

    if (!payment) {
      return res.status(404).json({
        error: "No payment found for this booking",
      });
    }

    res.status(200).json(payment);
  } catch (err) {
    next(err);
  }
};

/* ================= ADMIN ================= */

export const getAllPayments = async (req, res, next) => {
  try {
    const payments = await paymentService.getAllPayments();
    
    // Fetch all bookings once for better performance
    const allBookings = await bookingService.getAllBookings();
    const bookingMap = {};
    allBookings.forEach(booking => {
      bookingMap[booking.id] = booking;
    });
    
    // Get unique user IDs
    const userIds = [...new Set(allBookings.map(b => b.userId).filter(Boolean))];
    
    // Fetch all users at once (with rate limit handling)
    const userService = await import("../services/userService.js");
    const userPromises = userIds.map(async (userId) => {
      try {
        const user = await userService.getUserById(userId);
        return [userId, user];
      } catch (err) {
        // Handle rate limit errors gracefully - return placeholder data
        if (err.status === 429 || err.isRateLimit) {
          // Rate limit hit - return placeholder, don't log (too noisy)
          return [userId, { id: userId, fullName: null, email: null }];
        }
        // Only log actual errors (not rate limits)
        console.error(`Error fetching user ${userId}:`, err.message || err);
        return [userId, { id: userId, fullName: null, email: null }];
      }
    });
    const userResults = await Promise.all(userPromises);
    const userMap = Object.fromEntries(userResults);
    
    // Enrich payments with booking and user information
    const enrichedPayments = payments.map((payment) => {
      const booking = bookingMap[payment.bookingId];
      if (booking) {
        const user = userMap[booking.userId] || booking.user || {};
        return {
          ...payment,
          booking: {
            ...booking,
            user: {
              id: booking.userId,
              fullName: user.fullName || user.name || null,
              email: user.email || null,
            },
          },
        };
      }
      return payment;
    });
    
    res.status(200).json(enrichedPayments);
  } catch (err) {
    next(err);
  }
};

export const refundPayment = async (req, res, next) => {
  try {
    const payment = await paymentService.refundPayment(req.params.id);

    // Note: Booking cancellation is already handled by payment-service
    // But we'll try to update it here as well for consistency (in case payment-service call fails)
    try {
      if (payment && payment.bookingId) {
        await bookingService.updateBookingStatus(payment.bookingId, "CANCELLED");
      }
    } catch (bookingError) {
      // Log but don't fail - payment refund already succeeded
      console.error("[REFUND] Failed to update booking status:", bookingError.message);
    }

    logAudit("REFUND", "Payment → Booking", {}, payment);

    res.status(200).json({
      message: "Payment refunded and booking cancelled",
      payment,
    });
  } catch (err) {
    console.error("Refund Error:", err.message);
    next(err);
  }
};

/* ================= SYSTEM ================= */

export const confirmPayment = async (req, res, next) => {
  try {
    // 1️⃣ Confirm payment
    const payment = await paymentService.confirmPayment(req.params.id);

    // 2️⃣ Confirm booking automatically if payment is successful
    if (payment.status === "COMPLETED") {
      const booking = await bookingService.updateBookingStatus(
        payment.bookingId,
        "CONFIRMED"
      ); // automatically confirm the booking
    }

    logAudit("CONFIRM", "Payment → Booking", {}, payment);

    res.status(200).json({
      message: "Payment confirmed and booking activated",
      payment,
    });
  } catch (err) {
    next(err);
  }
};

export const failPayment = async (req, res, next) => {
  try {
    validateFailPayment(req.body);

    const payment = await paymentService.failPayment(
      req.params.id,
      req.body.reason
    );

    logAudit("FAIL", "Payment", {}, payment);

    res.status(200).json({
      message: "Payment failed",
      payment,
    });
  } catch (err) {
    next(err);
  }
};
