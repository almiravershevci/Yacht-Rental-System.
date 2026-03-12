import express from "express";
import {
  listUsers,
  updateUserRole,
} from "../controllers/userAdminController.js";
import { verifyToken } from "../middleware/authMiddleware.js";
import { requireRole } from "../middleware/roleMiddleware.js";

const router = express.Router();

/**
 * ADMIN USER MANAGEMENT
 * Only ADMINs can access
 */
router.use(verifyToken);
router.use(requireRole("ADMIN"));

router.get(
  "/",
  (req, res, next) => {
    console.log("[AUTH-SERVICE] ADMIN → GET /users");
    console.log("User ID:", req.user?.id);
    console.log("User role:", req.user?.role);
    next();
  },
  listUsers
);

router.patch(
  "/:id/role",
  (req, res, next) => {
    console.log("[AUTH-SERVICE] ADMIN → PATCH /users/:id/role");
    console.log("Target user ID:", req.params.id);
    console.log("Requested role:", req.body.role);
    console.log("Actor user:", req.user);
    next();
  },
  updateUserRole
);

export default router;
