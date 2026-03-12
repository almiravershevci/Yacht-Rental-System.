import express from "express";
import {
  createPaymentController,
  updatePaymentStatusController,
  getPaymentsByBookingController,
  getPaymentByIdController,
  getAllPaymentsController,
} from "../controllers/paymentController.js";

import { verifyInternal } from "../middleware/internalAuth.js";

const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: Payments
 *   description: Payment management
 */

/**
 * @swagger
 * /payments:
 *   post:
 *     summary: Create a payment for a booking
 *     tags: [Payments]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - bookingId
 *               - amount
 *             properties:
 *               bookingId:
 *                 type: string
 *               amount:
 *                 type: number
 *               method:
 *                 type: string
 *                 enum: [card, paypal, bank_transfer]
 *     responses:
 *       201:
 *         description: Payment created successfully
 *       400:
 *         description: Invalid input
 */
router.post("/", verifyInternal, createPaymentController);

/**
 * @swagger
 * /payments/{id}/status:
 *   patch:
 *     summary: Update payment status (automatically confirms booking when payment is completed)
 *     tags: [Payments]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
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
 *                 enum: [PENDING, COMPLETED, FAILED, REFUNDED]
 *     responses:
 *       200:
 *         description: Payment status updated. Booking automatically confirmed if payment is completed.
 *       400:
 *         description: Invalid status
 */
router.patch("/:id/status", verifyInternal, updatePaymentStatusController);

/**
 * @swagger
 * /payments/booking/{bookingId}:
 *   get:
 *     summary: Get all payments for a booking
 *     tags: [Payments]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: bookingId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: List of payments for the booking
 */
router.get(
  "/booking/:bookingId",
  verifyInternal,
  getPaymentsByBookingController
);

/**
 * @swagger
 * /payments/{id}:
 *   get:
 *     summary: Get a payment by ID
 *     tags: [Payments]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Payment details
 *       404:
 *         description: Payment not found
 */
router.get("/:id", verifyInternal, getPaymentByIdController);

/**
 * @swagger
 * /payments/admin/all:
 *   get:
 *     summary: Get all payments (admin only)
 *     tags: [Payments]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of all payments
 *       403:
 *         description: Admin access required
 */
router.get("/admin/all", verifyInternal, getAllPaymentsController);

export default router;
