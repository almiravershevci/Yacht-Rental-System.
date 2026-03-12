import api from "./api";

export const bookingService = {
  // Create a booking (authenticated user)
  createBooking: async (bookingData) => {
    const response = await api.post("/bookings", {
      yachtId: bookingData.yachtId,
      startDate: bookingData.startDate,
      endDate: bookingData.endDate,
      guests: bookingData.guests || 1,
      specialRequests: bookingData.specialRequests,
    });
    return response.data;
  },

  // Get user's bookings (authenticated user)
  getMyBookings: async () => {
    const response = await api.get("/bookings/me");
    return response.data;
  },

  // Cancel a booking (authenticated user)
  cancelBooking: async (bookingId) => {
    const response = await api.patch(`/bookings/${bookingId}/cancel`);
    return response.data;
  },

  // Get all bookings (admin only)
  getAllBookings: async () => {
    const response = await api.get("/bookings/all");
    return response.data;
  },

  // Update booking status (admin only)
  updateBookingStatus: async (bookingId, status) => {
    const response = await api.patch(`/bookings/${bookingId}/status`, {
      status,
    });
    return response.data;
  },

  // Delete booking permanently (admin only)
  deleteBooking: async (bookingId) => {
    const response = await api.delete(`/bookings/${bookingId}`);
    return response.data;
  },
};
