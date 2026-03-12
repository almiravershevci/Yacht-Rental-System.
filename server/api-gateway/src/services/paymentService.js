import axios from "axios";

const PAYMENT_SERVICE_URL =
  process.env.PAYMENT_SERVICE_URL ||
  "http://payment-service:5000/api/v1/payments";

const INTERNAL_SECRET = process.env.INTERNAL_SERVICE_SECRET;

const handleError = (error) => {
  if (error.response) {
    // Only log server errors (5xx) to reduce spam - client errors (4xx) are expected
    if (error.response.status >= 500) {
      console.error("[Payment Service Error]", {
        status: error.response.status,
        message: error.response.data?.error || error.response.data?.message,
        path: error.config?.url,
      });
    }

    // Handle different response formats
    const errorMessage =
      error.response.data?.error ||
      error.response.data?.message ||
      "Payment service error";
    const err = new Error(errorMessage);
    err.status = error.response.status;
    throw err;
  }

  // Network error or service unavailable - log these
  console.error("[Payment Service Network Error]", error.message);
  const err = new Error("Payment service unavailable");
  err.status = 503;
  throw err;
};

/* ================= USER ================= */

export const createPayment = async (userId, data) => {
  try {
    const res = await axios.post(
      `${PAYMENT_SERVICE_URL}/pay`,
      { ...data, userId },
      {
        headers: {
          "x-user-id": userId,
          "x-internal-secret": INTERNAL_SECRET,
        },
      }
    );
    return res.data;
  } catch (err) {
    handleError(err);
  }
};

export const getMyPayments = async (userId) => {
  try {
    const res = await axios.get(`${PAYMENT_SERVICE_URL}/user/${userId}`, {
      headers: {
        "x-user-id": userId,
        "x-internal-secret": INTERNAL_SECRET,
      },
    });
    return res.data;
  } catch (err) {
    handleError(err);
  }
};

export const getPaymentByBooking = async (bookingId) => {
  try {
    const res = await axios.get(`${PAYMENT_SERVICE_URL}/booking/${bookingId}`, {
      headers: {
        "x-internal-secret": INTERNAL_SECRET,
      },
    });
    return res.data;
  } catch (err) {
    // If 404, return null instead of throwing (payment doesn't exist yet)
    if (err.response && err.response.status === 404) {
      return null;
    }
    handleError(err);
  }
};

/* ================= ADMIN ================= */

export const getAllPayments = async () => {
  try {
    const res = await axios.get(`${PAYMENT_SERVICE_URL}`, {
      headers: {
        "x-internal-secret": INTERNAL_SECRET,
      },
    });
    return res.data;
  } catch (err) {
    handleError(err);
  }
};

export const refundPayment = async (paymentId) => {
  try {
    const res = await axios.post(
      `${PAYMENT_SERVICE_URL}/${paymentId}/refund`,
      {},
      {
        headers: {
          "x-internal-secret": INTERNAL_SECRET,
        },
      }
    );
    // Payment-service returns { message, payment }, extract just the payment object
    return res.data.payment || res.data;
  } catch (err) {
    handleError(err);
  }
};

/* ================= SYSTEM ================= */

export const confirmPayment = async (paymentId) => {
  try {
    const res = await axios.patch(
      `${PAYMENT_SERVICE_URL}/${paymentId}/confirm`,
      {},
      {
        headers: {
          "x-internal-secret": INTERNAL_SECRET,
        },
      }
    );
    return res.data;
  } catch (err) {
    handleError(err);
  }
};

export const failPayment = async (paymentId, reason) => {
  try {
    const res = await axios.patch(
      `${PAYMENT_SERVICE_URL}/${paymentId}/fail`,
      { reason },
      {
        headers: {
          "x-internal-secret": INTERNAL_SECRET,
        },
      }
    );
    return res.data;
  } catch (err) {
    handleError(err);
  }
};
