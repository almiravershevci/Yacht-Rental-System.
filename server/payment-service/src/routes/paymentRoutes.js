import express from "express";
import * as paymentController from "../controllers/paymentController.js";

const router = express.Router();

/**
 * CREATE PAYMENT
 * (called by API Gateway)
 */
router.post("/pay", paymentController.pay);

/**
 * READ OPERATIONS (specific first!)
 */
router.get("/booking/:bookingId", paymentController.getPaymentByBooking);
router.get("/user/:userId", paymentController.getPaymentsByUser);
router.get("/:id", paymentController.getPaymentById);
router.get("/", paymentController.getPayments);

/**
 * PAYMENT LIFECYCLE
 */
router.patch("/:id/confirm", paymentController.confirmPayment);
router.patch("/:id/fail", paymentController.failPayment);
router.post("/:id/refund", paymentController.refundPayment);

export default router;
