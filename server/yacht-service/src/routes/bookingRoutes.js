import express from "express";
import {
  createBookingController,
  getMyBookingsController,
  getBookingByIdController,
  cancelBookingController,
  getAllBookingsController,
  updateBookingStatusController,
  confirmBookingInternalController,
  deleteBookingController,
} from "../controllers/bookingController.js";
import { verifyInternal } from "../middleware/internalAuth.js";

const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: InternalBookings
 *   description: Internal booking service endpoints
 */

/**
 * @swagger
 * /api/v1/bookings:
 *   post:
 *     summary: Create booking (internal)
 *     tags: [InternalBookings]
 */
router.post("/", verifyInternal, createBookingController);

/**
 * @swagger
 * /api/v1/bookings/me:
 *   get:
 *     summary: Get user bookings (internal)
 *     tags: [InternalBookings]
 */
router.get("/me", verifyInternal, getMyBookingsController);

/**
 * @swagger
 * /api/v1/bookings/all:
 *   get:
 *     summary: Get all bookings (internal)
 *     tags: [InternalBookings]
 */
router.get("/all", verifyInternal, getAllBookingsController);

/**
 * @swagger
 * /api/v1/bookings/{id}:
 *   get:
 *     summary: Get booking by ID (internal)
 *     tags: [InternalBookings]
 */
router.get("/:id", verifyInternal, getBookingByIdController);

router.patch(
  "/internal/:id/confirm",
  verifyInternal,
  confirmBookingInternalController
);

/**
 * @swagger
 * /api/v1/bookings/{id}/cancel:
 *   patch:
 *     summary: Cancel booking (internal)
 *     tags: [InternalBookings]
 */
router.patch("/:id/cancel", verifyInternal, cancelBookingController);

/**
 * @swagger
 * /api/v1/bookings/{id}/status:
 *   patch:
 *     summary: Update booking status (internal)
 *     tags: [InternalBookings]
 */
router.patch("/:id/status", verifyInternal, updateBookingStatusController);

/**
 * @swagger
 * /api/v1/bookings/{id}:
 *   delete:
 *     summary: Delete booking permanently (internal)
 *     tags: [InternalBookings]
 */
router.delete("/:id", verifyInternal, deleteBookingController);

export default router;
