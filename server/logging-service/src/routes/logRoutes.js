import express from "express";
import * as logController from "../controllers/logController.js";
import { verifyInternal } from "../middleware/internalAuth.js";

const router = express.Router();

/**
 * Receive logs from microservices (internal only)
 */
router.post("/", verifyInternal, logController.receiveLog);

/**
 * Get logs (for admin/analytics)
 */
router.get("/", verifyInternal, logController.getLogs);

/**
 * Query logs with filters (alias for GET /)
 */
router.get("/query", verifyInternal, logController.getLogs);

/**
 * Get log statistics
 */
router.get("/statistics", verifyInternal, logController.getStatistics);

export default router;
