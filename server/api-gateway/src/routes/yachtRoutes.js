import express from "express";
import * as controller from "../controllers/yachtController.js";
import { authenticateJWT } from "../middleware/authMiddleware.js";
import { authorizePermission } from "../middleware/authorize.js";
import { createAdminRateLimiter } from "../middleware/enhancedRateLimiter.js";
import { upload, uploadImageToCloud } from "../middleware/upload.js";
import { PERMISSIONS } from "../constants/permissions.js";

const router = express.Router();

// PUBLIC
router.get("/", controller.getAllYachts);
router.get("/models", controller.getYachtModels); // Get yacht models (one per modelName)
router.get("/model/:modelName", controller.getYachtsByModel); // Get all variants of a model
router.get("/model/:modelName/availability", controller.getModelAvailability); // Get availability stats
router.get("/:id", controller.getYachtById);

// Admin rate limiter with high limits (applied AFTER authentication)
const adminYachtLimiter = createAdminRateLimiter({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 1000, // 1000 requests per 15 minutes (admins are exempt anyway)
  message: "Too many requests, please try again later.",
  prefix: "rl:admin:yacht:",
});

// ADMIN (rate limiter applied AFTER authentication so req.user is available)
router.post(
  "/",
  authenticateJWT, // Authenticate first
  authorizePermission(PERMISSIONS.YACHT_CREATE), // Check permissions
  adminYachtLimiter, // Then apply rate limiting (admins will be skipped)
  upload.single("image"), // Handle file upload (stores in req.file)
  uploadImageToCloud, // Upload to Cloudinary and set req.body.imageUrl
  controller.createYacht
);

// Middleware to conditionally apply multer only for multipart/form-data requests
const optionalMulter = (req, res, next) => {
  const contentType = req.get("content-type") || "";
  if (contentType.includes("multipart/form-data")) {
    // Apply multer for file uploads
    return upload.single("image")(req, res, (err) => {
      if (err) {
        return res.status(400).json({
          error: "File upload error",
          message: err.message,
        });
      }
      next();
    });
  }
  // Skip multer for JSON requests
  next();
};

router.put(
  "/:id",
  authenticateJWT,
  authorizePermission(PERMISSIONS.YACHT_UPDATE),
  optionalMulter, // Conditionally apply multer only for file uploads
  uploadImageToCloud, // Upload to Cloudinary if file exists
  controller.updateYacht
);

router.patch(
  "/:id/status",
  authenticateJWT,
  authorizePermission(PERMISSIONS.YACHT_UPDATE),
  controller.updateYachtStatus
);

router.delete(
  "/:id",
  authenticateJWT,
  authorizePermission(PERMISSIONS.YACHT_DELETE),
  controller.deleteYacht
);

// Create yacht model (first yacht of a kind)
router.post(
  "/models",
  authenticateJWT,
  authorizePermission(PERMISSIONS.YACHT_CREATE),
  adminYachtLimiter,
  upload.single("image"),
  uploadImageToCloud,
  controller.createYachtModel
);

// Create yacht variant (additional yacht of existing model)
router.post(
  "/variants",
  authenticateJWT,
  authorizePermission(PERMISSIONS.YACHT_CREATE),
  adminYachtLimiter,
  upload.single("image"),
  uploadImageToCloud,
  controller.createYachtVariant
);

// Delete entire model (all variants)
router.delete(
  "/model/:modelName",
  authenticateJWT,
  authorizePermission(PERMISSIONS.YACHT_DELETE),
  controller.deleteYachtModel
);

export default router;
