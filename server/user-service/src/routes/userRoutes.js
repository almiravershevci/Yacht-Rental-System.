import express from "express";
import {
  getUserProfile,
  updateUserProfile,
  getUserByIdController,
} from "../controllers/userController.js";
import { verifyInternalService } from "../middleware/internalServiceMiddleware.js";

const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: User
 *   description: Internal user profile service (API Gateway only)
 */

/**
 * @swagger
 * /api/v1/me:
 *   get:
 *     summary: Get current user profile (internal)
 *     tags: [User]
 *     responses:
 *       200:
 *         description: User profile retrieved successfully
 *       403:
 *         description: Forbidden
 */
router.get("/me", verifyInternalService, getUserProfile);

/**
 * @swagger
 * /api/v1/me:
 *   put:
 *     summary: Update current user profile (internal)
 *     tags: [User]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               fullName:
 *                 type: string
 *               phone:
 *                 type: string
 *               address:
 *                 type: string
 *     responses:
 *       200:
 *         description: User profile updated successfully
 */
router.put("/me", verifyInternalService, updateUserProfile);

/**
 * @swagger
 * /api/v1/users/{id}:
 *   get:
 *     summary: Get user by ID (internal)
 *     tags: [User]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: User found
 *       404:
 *         description: User not found
 */
router.get("/users/:id", verifyInternalService, getUserByIdController);

export default router;
