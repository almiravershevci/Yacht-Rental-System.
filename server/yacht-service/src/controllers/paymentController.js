import {
  createPayment,
  updatePaymentStatus,
  getPaymentsByBooking,
  getPaymentById,
  getAllPayments,
} from "../services/paymentService.js";

export const createPaymentController = async (req, res) => {
  try {
    const { bookingId, amount, method } = req.body;

    if (!bookingId || !amount) {
      return res.status(400).json({
        message: "Booking ID and amount are required",
      });
    }

    const payment = await createPayment({ bookingId, amount, method });

    res.status(201).json({
      message: "Payment created successfully",
      payment,
    });
  } catch (error) {
    console.error("Error creating payment:", error);
    res.status(400).json({ message: error.message });
  }
};

export const updatePaymentStatusController = async (req, res) => {
  try {
    const { status } = req.body;
    const paymentId = req.params.id;

    if (!status) {
      return res.status(400).json({
        message: "Payment status is required",
      });
    }

    const payment = await updatePaymentStatus(paymentId, status);

    res.status(200).json({
      message: "Payment status updated successfully",
      payment,
    });
  } catch (error) {
    console.error("Error updating payment status:", error);
    res.status(400).json({ message: error.message });
  }
};

export const getPaymentsByBookingController = async (req, res) => {
  try {
    const { bookingId } = req.params;
    const payments = await getPaymentsByBooking(bookingId);
    res.json(payments);
  } catch (error) {
    console.error("Error fetching payments:", error);
    res.status(500).json({ message: "Failed to fetch payments" });
  }
};

export const getPaymentByIdController = async (req, res) => {
  try {
    const { id } = req.params;
    const payment = await getPaymentById(id);

    if (!payment) {
      return res.status(404).json({ message: "Payment not found" });
    }

    res.json(payment);
  } catch (error) {
    console.error("Error fetching payment:", error);
    res.status(500).json({ message: "Failed to fetch payment" });
  }
};

export const getAllPaymentsController = async (req, res) => {
  try {
    const payments = await getAllPayments();
    res.json(payments);
  } catch (error) {
    console.error("Error fetching all payments:", error);
    res.status(500).json({ message: "Failed to fetch payments" });
  }
};
