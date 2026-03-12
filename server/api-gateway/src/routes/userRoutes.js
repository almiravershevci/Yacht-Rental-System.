import express from "express";
import * as userController from "../controllers/userController.js";
import { authenticateJWT } from "../middleware/authMiddleware.js";
import { authorizePermission } from "../middleware/authorize.js";
import { createAdminRateLimiter } from "../middleware/enhancedRateLimiter.js";
import { PERMISSIONS } from "../constants/permissions.js";

const router = express.Router();

// Admin rate limiters that skip for authenticated admin users
const adminUserLimiter = createAdminRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 1000,
  message: "Too many requests, please try again later.",
  prefix: "rl:admin:user:",
});

const adminUserStrictLimiter = createAdminRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 500,
  message: "Too many requests, please try again later.",
  prefix: "rl:admin:user:strict:",
});

/**
 * USERS – AUTHENTICATED ROUTES
 * All routes below this line require authentication
 */
router.use(authenticateJWT);

router.get("/me", adminUserLimiter, userController.getMe);
router.put("/me", adminUserStrictLimiter, userController.updateMe);

/**
 * USERS – ADMIN (PERMISSION-BASED)
 * authenticateJWT is already applied via router.use() above
 */
router.get(
  "/",
  authorizePermission(PERMISSIONS.USERS_READ_ALL),
  adminUserLimiter, // Apply rate limiting AFTER auth (admins will be skipped)
  userController.listUsers
);

router.get(
  "/:id",
  authorizePermission(PERMISSIONS.USERS_READ_ALL),
  adminUserLimiter, // Apply rate limiting AFTER auth (admins will be skipped)
  userController.getUserById
);

router.patch(
  "/:id/role",
  authorizePermission(PERMISSIONS.USERS_UPDATE_ROLE),
  adminUserStrictLimiter, // Apply rate limiting AFTER auth (admins will be skipped)
  userController.updateUserRole
);

export default router;
