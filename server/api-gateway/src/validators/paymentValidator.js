/**
 * CREATE PAYMENT
 */
export const validateCreatePayment = ({ bookingId, amount, paymentMethod }) => {
  if (!bookingId || !amount || !paymentMethod) {
    throw new Error("Missing required payment fields");
  }

  if (typeof bookingId !== "string" || bookingId.trim() === "") {
    throw new Error("Invalid bookingId");
  }

  if (amount <= 0) {
    throw new Error("Payment amount must be greater than zero");
  }

  const allowedMethods = ["CARD", "PAYPAL", "BANK_TRANSFER"];
  if (!allowedMethods.includes(paymentMethod)) {
    throw new Error("Invalid payment method");
  }
};

/**
 * FAIL PAYMENT
 */
export const validateFailPayment = (body) => {
  // Handle case where body is undefined or null
  if (!body || typeof body !== "object") {
    throw new Error("Request body is required");
  }

  const { reason } = body || {};
  
  if (!reason) {
    throw new Error("Failure reason is required");
  }

  if (typeof reason !== "string" || reason.trim().length < 3) {
    throw new Error("Failure reason must be at least 3 characters long");
  }
};

/**
 * REFUND PAYMENT
 * (No body, but keep for consistency & future-proofing)
 */
export const validateRefundPayment = () => {
  // intentionally empty – route-level validation
};
