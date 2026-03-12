import express from "express";
import { verifyInternal } from "../middleware/internalAuth.js";
import {
  getYachts,
  getYachtModels,
  getYachtsByModel,
  getModelAvailabilityController,
  getSingleYacht,
  createYachtController,
  createYachtModel,
  createYachtVariant,
  updateYachtController,
  deleteYachtController,
  deleteYachtModel,
  updateYachtStatusController,
} from "../controllers/yachtController.js";

const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: Yachts (Internal)
 *   description: Internal yacht management service (called only by API Gateway)
 */

/* ======================================================
   PUBLIC ROUTES (NO AUTH – SAFE TO EXPOSE VIA GATEWAY)
   ====================================================== */

/**
 * @swagger
 * /api/v1/yachts:
 *   get:
 *     summary: Get all yachts
 *     description: Public endpoint used by API Gateway to fetch yachts
 *     tags: [Yachts (Internal)]
 *     parameters:
 *       - in: query
 *         name: page
 *         required: false
 *         schema:
 *           type: integer
 *           default: 1
 *       - in: query
 *         name: limit
 *         required: false
 *         schema:
 *           type: integer
 *           default: 10
 *     responses:
 *       200:
 *         description: List of yachts
 *       500:
 *         description: Internal server error
 */
router.get("/", getYachts);

// Get yacht models (one per modelName) - for listings/homepage
router.get("/models", getYachtModels);

// Get all variants of a specific model
router.get("/model/:modelName", getYachtsByModel);

// Get availability stats for a model
router.get("/model/:modelName/availability", getModelAvailabilityController);

/**
 * @swagger
 * /api/v1/yachts/{id}:
 *   get:
 *     summary: Get yacht by ID
 *     description: Public endpoint used by API Gateway
 *     tags: [Yachts (Internal)]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Yacht details
 *       404:
 *         description: Yacht not found
 */
router.get("/:id", getSingleYacht);

/* ======================================================
   INTERNAL ROUTES (API GATEWAY ONLY)
   Protected by x-internal-secret
   ====================================================== */

/**
 * @swagger
 * /api/v1/yachts:
 *   post:
 *     summary: Create a new yacht
 *     description: Internal endpoint – only API Gateway may call this
 *     tags: [Yachts (Internal)]
 *     security:
 *       - internalAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - capacity
 *               - price
 *               - type
 *               - location
 *             properties:
 *               name:
 *                 type: string
 *               description:
 *                 type: string
 *               capacity:
 *                 type: integer
 *               price:
 *                 type: number
 *               type:
 *                 type: string
 *                 enum: [SAILING, MOTOR, LUXURY, CATAMARAN]
 *               location:
 *                 type: string
 *               imageUrl:
 *                 type: string
 *     responses:
 *       201:
 *         description: Yacht created
 *       401:
 *         description: Unauthorized internal request
 */
router.post("/", verifyInternal, createYachtController);

// Create yacht model (first yacht of a kind)
router.post("/models", verifyInternal, createYachtModel);

// Create yacht variant (additional yacht of existing model)
router.post("/variants", verifyInternal, createYachtVariant);

/**
 * @swagger
 * /api/v1/yachts/{id}:
 *   put:
 *     summary: Update yacht
 *     description: Internal endpoint – only API Gateway may call this
 *     tags: [Yachts (Internal)]
 *     security:
 *       - internalAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *               description:
 *                 type: string
 *               capacity:
 *                 type: integer
 *               price:
 *                 type: number
 *               status:
 *                 type: string
 *                 enum: [AVAILABLE, RENTED, MAINTENANCE]
 *               imageUrl:
 *                 type: string
 *     responses:
 *       200:
 *         description: Yacht updated
 *       401:
 *         description: Unauthorized internal request
 */
router.put("/:id", verifyInternal, updateYachtController);

/**
 * @swagger
 * /api/v1/yachts/{id}/status:
 *   patch:
 *     summary: Update yacht status
 *     description: Internal endpoint – only API Gateway may call this
 *     tags: [Yachts (Internal)]
 *     security:
 *       - internalAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - status
 *             properties:
 *               status:
 *                 type: string
 *                 enum: [AVAILABLE, RENTED, MAINTENANCE]
 *     responses:
 *       200:
 *         description: Yacht status updated
 */
router.patch("/:id/status", verifyInternal, updateYachtStatusController);

/**
 * @swagger
 * /api/v1/yachts/{id}:
 *   delete:
 *     summary: Delete yacht (soft delete)
 *     description: Internal endpoint – only API Gateway may call this
 *     tags: [Yachts (Internal)]
 *     security:
 *       - internalAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Yacht deleted
 */
router.delete("/:id", verifyInternal, deleteYachtController);

// Delete entire model (all variants)
router.delete("/model/:modelName", verifyInternal, deleteYachtModel);

export default router;
