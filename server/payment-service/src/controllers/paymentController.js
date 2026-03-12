import * as paymentService from "../services/paymentService.js";

/**
 * CREATE PAYMENT
 */
export const pay = async (req, res, next) => {
  try {
    const payment = await paymentService.createPayment(req.body);

    res.status(201).json({
      message: "Payment initiated",
      payment,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * READ OPERATIONS
 */
export const getPayments = async (req, res, next) => {
  try {
    const payments = await paymentService.getAllPayments();
    res.status(200).json(payments);
  } catch (err) {
    next(err);
  }
};

export const getPaymentById = async (req, res, next) => {
  try {
    const payment = await paymentService.getPaymentById(Number(req.params.id));
    if (!payment) return res.status(404).json({ error: "Payment not found" });

    res.status(200).json(payment);
  } catch (err) {
    next(err);
  }
};

export const getPaymentByBooking = async (req, res, next) => {
  try {
    const payment = await paymentService.getPaymentByBookingId(
      req.params.bookingId
    );
    if (!payment) return res.status(404).json({ error: "Payment not found" });

    res.status(200).json(payment);
  } catch (err) {
    next(err);
  }
};

export const getPaymentsByUser = async (req, res, next) => {
  try {
    const payments = await paymentService.getPaymentsByUser(
      Number(req.params.userId)
    );
    res.status(200).json(payments);
  } catch (err) {
    next(err);
  }
};

/**
 * PAYMENT LIFECYCLE
 */
export const confirmPayment = async (req, res, next) => {
  try {
    const payment = await paymentService.confirmPayment(Number(req.params.id));
    res.status(200).json({
      message: "Payment confirmed",
      payment,
    });
  } catch (err) {
    next(err);
  }
};

export const failPayment = async (req, res, next) => {
  try {
    const payment = await paymentService.failPayment(
      Number(req.params.id),
      req.body.reason
    );
    res.status(200).json({
      message: "Payment failed",
      payment,
    });
  } catch (err) {
    next(err);
  }
};

export const refundPayment = async (req, res, next) => {
  try {
    const payment = await paymentService.refundPayment(Number(req.params.id));
    res.status(200).json({
      message: "Payment refunded",
      payment,
    });
  } catch (err) {
    console.error("Refund Error:", err.message);
    next(err);
  }
};
