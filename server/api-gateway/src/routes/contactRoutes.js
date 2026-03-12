import express from "express";
import * as contactController from "../controllers/contactController.js";
import {
  authenticateJWT,
  optionalAuthenticateJWT,
} from "../middleware/authMiddleware.js";
import {
  authorizePermission,
  authorizeAnyPermission,
} from "../middleware/authorize.js";
import rateLimit, { ipKeyGenerator } from "express-rate-limit";
import { createAdminRateLimiter } from "../middleware/enhancedRateLimiter.js";
import { PERMISSIONS } from "../constants/permissions.js";

const router = express.Router();

// Admin rate limiters that skip for authenticated admin users
const adminContactLimiter = createAdminRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 1000,
  message: "Too many requests, please try again later.",
  prefix: "rl:admin:contact:",
});

const adminContactStrictLimiter = createAdminRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 500,
  message: "Too many requests, please try again later.",
  prefix: "rl:admin:contact:strict:",
});

// Public rate limiter for anonymous contact submissions (IP-based, no admin skip)
const publicContactLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: "Too many contact submissions, please try again later.",
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req) => {
    return `contact:ip:${ipKeyGenerator(req)}`;
  },
});

/* ================= USER ================= */

router.post(
  "/",
  publicContactLimiter, // IP-based limiting for anonymous submissions
  optionalAuthenticateJWT, // Optional: capture userId if authenticated, but allow anonymous
  contactController.createContact // Allow anonymous contact submissions
);

router.get(
  "/me",
  authenticateJWT, // Authenticate first
  authorizeAnyPermission(
    PERMISSIONS.CONTACT_READ_OWN,
    PERMISSIONS.CONTACT_READ_ALL
  ), // Users can read their own, admins can also use this endpoint
  adminContactLimiter, // Apply rate limiting AFTER auth (admins will be skipped)
  contactController.getMyContacts
);

/* ================= ADMIN ================= */

router.get(
  "/",
  authenticateJWT, // Authenticate first
  authorizePermission(PERMISSIONS.CONTACT_READ_ALL),
  adminContactLimiter, // Apply rate limiting AFTER auth (admins will be skipped)
  contactController.getAllContacts
);

router.get(
  "/:id",
  authenticateJWT, // Authenticate first
  authorizeAnyPermission(
    PERMISSIONS.CONTACT_READ_OWN,
    PERMISSIONS.CONTACT_READ_ALL
  ), // Users can read their own, admins can read any
  adminContactLimiter, // Apply rate limiting AFTER auth (admins will be skipped)
  contactController.getContactById
);

router.patch(
  "/:id/status",
  authenticateJWT, // Authenticate first
  authorizePermission(PERMISSIONS.CONTACT_UPDATE),
  adminContactStrictLimiter, // Apply rate limiting AFTER auth (admins will be skipped)
  contactController.updateContactStatus
);

router.post(
  "/:id/respond",
  authenticateJWT, // Authenticate first
  authorizePermission(PERMISSIONS.CONTACT_RESPOND),
  adminContactStrictLimiter, // Apply rate limiting AFTER auth (admins will be skipped)
  contactController.respondToContact
);

router.delete(
  "/:id",
  authenticateJWT, // Authenticate first
  authorizePermission(PERMISSIONS.CONTACT_DELETE),
  adminContactStrictLimiter, // Apply rate limiting AFTER auth (admins will be skipped)
  contactController.deleteContact
);

export default router;
