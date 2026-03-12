import express from "express";
import * as bookingController from "../controllers/bookingController.js";
import { authenticateJWT } from "../middleware/authMiddleware.js";
import { authorizePermission } from "../middleware/authorize.js";
import { createAdminRateLimiter, generalRateLimiter } from "../middleware/enhancedRateLimiter.js";
import { PERMISSIONS } from "../constants/permissions.js";

const router = express.Router();

// Admin rate limiter that skips for authenticated admin users
const adminBookingLimiter = createAdminRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 1000,
  message: "Too many requests, please try again later.",
  prefix: "rl:admin:booking:",
});

const adminBookingStrictLimiter = createAdminRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 500,
  message: "Too many requests, please try again later.",
  prefix: "rl:admin:booking:strict:",
});

/* ========= USER ========= */

router.post(
  "/",
  authenticateJWT, // Authenticate first
  authorizePermission(PERMISSIONS.BOOKING_CREATE),
  generalRateLimiter, // Apply rate limiting AFTER auth (admins will be skipped via skip function)
  bookingController.createBooking
);

router.get(
  "/me", 
  authenticateJWT, // Authenticate first
  generalRateLimiter, // Apply rate limiting AFTER auth (admins will be skipped via skip function)
  bookingController.getMyBookings
);

router.patch(
  "/:id/cancel",
  authenticateJWT, // Authenticate first
  generalRateLimiter, // Apply rate limiting AFTER auth (admins will be skipped via skip function)
  bookingController.cancelBooking // Ownership verification happens in controller/service
);

/* ========= ADMIN ========= */

router.get(
  "/all",
  authenticateJWT, // Authenticate first
  authorizePermission(PERMISSIONS.BOOKING_READ_ALL),
  adminBookingLimiter, // Apply rate limiting AFTER auth (admins will be skipped)
  bookingController.getAllBookings
);

router.patch(
  "/:id/status",
  authenticateJWT, // Authenticate first
  authorizePermission(PERMISSIONS.BOOKING_UPDATE_STATUS),
  adminBookingStrictLimiter, // Apply rate limiting AFTER auth (admins will be skipped)
  bookingController.updateBookingStatus
);

router.delete(
  "/:id",
  authenticateJWT, // Authenticate first
  authorizePermission(PERMISSIONS.BOOKING_DELETE),
  adminBookingStrictLimiter, // Apply rate limiting AFTER auth (admins will be skipped)
  bookingController.deleteBooking
);

export default router;
