import {
  createBooking,
  getUserBookings,
  getAllBookings,
  getBookingById,
  updateBookingStatus,
  confirmBookingFromPayment,
  deleteBooking,
} from "../services/bookingService.js";

/* ========= USER ========= */

export const createBookingController = async (req, res, next) => {
  try {
    const userId = req.headers["x-user-id"];
    if (!userId) {
      return res.status(400).json({ error: "Missing user id" });
    }

    if (!req.body.yachtId || !req.body.startDate || !req.body.endDate) {
      return res.status(400).json({ 
        error: "Missing required fields: yachtId, startDate, and endDate are required" 
      });
    }

    const booking = await createBooking({
      userId: String(userId),
      yachtId: parseInt(req.body.yachtId, 10),
      startDate: req.body.startDate,
      endDate: req.body.endDate,
    });

    res.status(201).json(booking);
  } catch (err) {
    console.error("Error creating booking:", err);
    res.status(err.status || 500).json({ 
      error: err.message || "Failed to create booking" 
    });
  }
};

export const getMyBookingsController = async (req, res) => {
  const userId = req.headers["x-user-id"];
  const bookings = await getUserBookings(String(userId));
  res.json(bookings);
};

export const getBookingByIdController = async (req, res) => {
  try {
    const booking = await getBookingById(req.params.id);
    res.json(booking);
  } catch (err) {
    res.status(err.status || 404).json({ error: err.message });
  }
};

export const cancelBookingController = async (req, res) => {
  try {
    const bookingId = req.params.id;
    const userId = req.headers["x-user-id"]; // Get userId from API Gateway

    if (!userId) {
      return res.status(400).json({ error: "Missing user id" });
    }

    // Verify ownership - first get the booking to check ownership
    const booking = await getBookingById(bookingId);
    
    // Normalize userId for comparison (both could be strings or numbers)
    const bookingUserId = String(booking.userId);
    const requestUserId = String(userId);
    
    // Check if booking belongs to the user
    if (bookingUserId !== requestUserId) {
      const err = new Error("You can only cancel your own bookings");
      err.status = 403;
      throw err;
    }

    // If booking belongs to user, proceed with cancellation
    const cancelledBooking = await updateBookingStatus(bookingId, "CANCELLED");

    res.status(200).json(cancelledBooking);
  } catch (err) {
    res.status(err.status || 404).json({ error: err.message });
  }
};

/* ========= ADMIN ========= */

export const getAllBookingsController = async (req, res) => {
  const bookings = await getAllBookings(req.headers.authorization);
  res.json(bookings);
};

export const updateBookingStatusController = async (req, res) => {
  const booking = await updateBookingStatus(req.params.id, req.body.status);
  res.json(booking);
};

export const confirmBookingInternalController = async (req, res, next) => {
  try {
    const booking = await confirmBookingFromPayment(req.params.id);
    res.json({ message: "Booking confirmed", booking });
  } catch (err) {
    next(err);
  }
};

export const deleteBookingController = async (req, res) => {
  try {
    const result = await deleteBooking(req.params.id);
    res.status(200).json(result);
  } catch (err) {
    res.status(err.status || 500).json({ error: err.message });
  }
};
