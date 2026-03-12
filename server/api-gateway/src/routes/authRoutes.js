import express from "express";
import * as authController from "../controllers/authController.js";
import { loginRateLimiter, strictRateLimiter } from "../middleware/enhancedRateLimiter.js";
import { authenticateJWT } from "../middleware/authMiddleware.js";

const router = express.Router();

/**
 * AUTH – PUBLIC ROUTES
 */
router.post("/register", strictRateLimiter, authController.register);
router.post("/login", loginRateLimiter, authController.login);
router.post("/verify-otp", strictRateLimiter, authController.verifyOtp);
router.post("/refresh", strictRateLimiter, authController.refresh);
router.post("/logout", strictRateLimiter, authController.logout);

/**
 * AUTH – PROTECTED ROUTES (require authentication)
 */
router.post("/change-password", authenticateJWT, strictRateLimiter, authController.changePassword);

export default router;
