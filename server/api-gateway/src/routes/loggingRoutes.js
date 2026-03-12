import express from "express";
import * as loggingController from "../controllers/loggingController.js";
import { authenticateJWT } from "../middleware/authMiddleware.js";
import { authorizePermission } from "../middleware/authorize.js";
import { createAdminRateLimiter } from "../middleware/enhancedRateLimiter.js";
import { PERMISSIONS } from "../constants/permissions.js";

const router = express.Router();

// Admin rate limiter that skips for authenticated admin users
const adminLogLimiter = createAdminRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 1000,
  message: "Too many requests, please try again later.",
  prefix: "rl:admin:log:",
});

/**
 * Get logs with filters (Admin only)
 */
router.get(
  "/query",
  authenticateJWT, // Authenticate first
  authorizePermission(PERMISSIONS.LOG_READ),
  adminLogLimiter, // Apply rate limiting AFTER auth (admins will be skipped)
  loggingController.getLogs
);

router.get(
  "/",
  authenticateJWT, // Authenticate first
  authorizePermission(PERMISSIONS.LOG_READ),
  adminLogLimiter, // Apply rate limiting AFTER auth (admins will be skipped)
  loggingController.getLogs
);

/**
 * Get log statistics (Admin only)
 */
router.get(
  "/statistics",
  authenticateJWT, // Authenticate first
  authorizePermission(PERMISSIONS.LOG_READ),
  adminLogLimiter, // Apply rate limiting AFTER auth (admins will be skipped)
  loggingController.getStatistics
);

/**
 * Health check endpoint (no auth required for monitoring)
 */
router.get(
  "/health",
  loggingController.getHealth
);

export default router;
