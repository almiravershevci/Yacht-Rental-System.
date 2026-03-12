import api from './api';

export const paymentService = {
  // Process payment (authenticated user)
  pay: async (paymentData) => {
    const response = await api.post('/payments/pay', {
      bookingId: paymentData.bookingId,
      amount: paymentData.amount,
      paymentMethod: paymentData.paymentMethod || paymentData.method, // Backend expects paymentMethod
      currency: paymentData.currency || 'USD',
      cardDetails: paymentData.cardDetails, // If method is CARD
    });
    return response.data;
  },

  // Get user's payments (authenticated user)
  getMyPayments: async () => {
    const response = await api.get('/payments/me');
    return response.data;
  },

  // Get payment by booking ID (authenticated user)
  getPaymentByBooking: async (bookingId) => {
    const response = await api.get(`/payments/booking/${bookingId}`);
    return response.data;
  },

  // Get all payments (admin only)
  getAllPayments: async () => {
    const response = await api.get('/payments');
    return response.data;
  },

  // Refund payment (admin only)
  refundPayment: async (paymentId, reason) => {
    const response = await api.post(`/payments/${paymentId}/refund`, { reason });
    return response.data;
  },

  // Confirm payment (system/admin)
  confirmPayment: async (paymentId) => {
    const response = await api.patch(`/payments/${paymentId}/confirm`);
    return response.data;
  },

  // Fail payment (system/admin) - requires reason
  failPayment: async (paymentId, reason) => {
    const response = await api.patch(`/payments/${paymentId}/fail`, { reason });
    return response.data;
  },
};
