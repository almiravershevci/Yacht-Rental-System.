import express from "express";
import authRoutes from "./authRoutes.js";
import userRoutes from "./userRoutes.js";
import yachtRoutes from "./yachtRoutes.js";
import bookingRoutes from "./bookingRoutes.js";
import paymentRoutes from "./paymentRoutes.js";
import contactRoutes from "./contactRoutes.js";
import loggingRoutes from "./loggingRoutes.js";

const router = express.Router();

router.use("/auth", authRoutes);
router.use("/users", userRoutes);
router.use("/yachts", yachtRoutes);
router.use("/bookings", bookingRoutes);
router.use("/payments", paymentRoutes);
router.use("/contacts", contactRoutes);
router.use("/logs", loggingRoutes);
export default router;
