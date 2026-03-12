import express from "express";
import * as paymentController from "../controllers/paymentController.js";
import { authenticateJWT } from "../middleware/authMiddleware.js";
import { authorizePermission } from "../middleware/authorize.js";
import { generalRateLimiter, createAdminRateLimiter } from "../middleware/enhancedRateLimiter.js";
import { PERMISSIONS } from "../constants/permissions.js";

const router = express.Router();

// Admin rate limiters that skip for authenticated admin users
const adminPaymentLimiter = createAdminRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 1000,
  message: "Too many requests, please try again later.",
  prefix: "rl:admin:payment:",
});

const adminPaymentStrictLimiter = createAdminRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 500,
  message: "Too many requests, please try again later.",
  prefix: "rl:admin:payment:strict:",
});

/* ================= USER ================= */

router.post(
  "/pay",
  authenticateJWT, // Authenticate first
  authorizePermission(PERMISSIONS.PAYMENT_CREATE),
  generalRateLimiter, // Apply rate limiting AFTER auth (admins will be skipped via skip function)
  paymentController.pay
);

router.get(
  "/me",
  authenticateJWT, // Authenticate first
  generalRateLimiter, // Apply rate limiting AFTER auth (admins will be skipped via skip function)
  paymentController.getPaymentsByUser
);

router.get(
  "/booking/:bookingId",
  authenticateJWT, // Authenticate first
  generalRateLimiter, // Apply rate limiting AFTER auth (admins will be skipped via skip function)
  paymentController.getPaymentByBooking
);

/* ================= ADMIN ================= */

router.get(
  "/",
  authenticateJWT, // Authenticate first
  authorizePermission(PERMISSIONS.PAYMENT_READ_ALL), // Check permissions
  adminPaymentLimiter, // Then apply rate limiting (admins will be skipped)
  paymentController.getAllPayments
);

router.post(
  "/:id/refund",
  authenticateJWT, // Authenticate first
  authorizePermission(PERMISSIONS.PAYMENT_REFUND),
  adminPaymentStrictLimiter, // Apply rate limiting AFTER auth (admins will be skipped)
  paymentController.refundPayment
);

/* ================= SYSTEM ================= */

router.patch(
  "/:id/confirm",
  authenticateJWT, // Authenticate first
  authorizePermission(PERMISSIONS.PAYMENT_CONFIRM),
  adminPaymentStrictLimiter, // Apply rate limiting AFTER auth (admins will be skipped)
  paymentController.confirmPayment
);

router.patch(
  "/:id/fail",
  authenticateJWT, // Authenticate first
  authorizePermission(PERMISSIONS.PAYMENT_CONFIRM),
  adminPaymentStrictLimiter, // Apply rate limiting AFTER auth (admins will be skipped)
  paymentController.failPayment
);

export default router;
