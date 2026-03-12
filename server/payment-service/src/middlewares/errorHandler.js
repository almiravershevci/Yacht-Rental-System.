export const errorHandler = (err, req, res, next) => {
  console.error("[Payment Service Error]", err);

  switch (err.message) {
    case "BOOKING_NOT_FOUND":
      return res.status(404).json({
        error: "Booking not found",
      });

    case "PAYMENT_ALREADY_EXISTS":
      return res.status(409).json({
        error: "Payment already exists for this booking",
      });

    case "PAYMENT_NOT_FOUND":
      return res.status(404).json({
        error: "Payment not found",
      });

    case "INVALID_PAYMENT_STATE":
      return res.status(400).json({
        error: "Invalid payment state for this operation",
      });

    case "ONLY_COMPLETED_CAN_BE_REFUNDED":
      return res.status(400).json({
        error: "Only completed payments can be refunded",
      });

    case "INVALID_PAYMENT_AMOUNT":
      return res.status(400).json({
        error: "Payment amount does not match booking total",
      });

    case "BOOKING_NOT_PAYABLE":
      return res.status(400).json({
        error: "Booking is not in a payable state",
      });

    default:
      return res.status(500).json({
        error: "Internal server error",
      });
  }
};
