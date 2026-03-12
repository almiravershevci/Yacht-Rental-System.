import * as bookingService from "../services/bookingService.js";
import {
  validateCreateBooking,
  validateUpdateBookingStatus,
} from "../validators/bookingValidator.js";

/* ========= USER ========= */

export const createBooking = async (req, res, next) => {
  try {
    validateCreateBooking(req.body);
    const booking = await bookingService.createBooking(req.user.id, req.body);
    res.status(201).json(booking);
  } catch (err) {
    if (err.response) {
      return res.status(err.response.status || 500).json({
        error: err.response.data.error || err.message || "An error occurred",
      });
    }
    res
      .status(err.status || 500)
      .json({ error: err.message || "An error occurred" });
  }
};

export const getMyBookings = async (req, res, next) => {
  try {
    const bookings = await bookingService.getMyBookings(req.user.id);
    res.json(bookings);
  } catch (err) {
    next(err);
  }
};

export const cancelBooking = async (req, res, next) => {
  try {
    const booking = await bookingService.cancelBooking(
      req.user.id,
      req.params.id
    );
    res.json(booking);
  } catch (err) {
    next(err);
  }
};

/* ========= ADMIN ========= */

export const getAllBookings = async (req, res, next) => {
  try {
    const bookings = await bookingService.getAllBookings(
      req.headers.authorization
    );
    res.json(bookings);
  } catch (err) {
    next(err);
  }
};

export const updateBookingStatus = async (req, res, next) => {
  try {
    validateUpdateBookingStatus(req.body);
    const booking = await bookingService.updateBookingStatus(
      req.params.id,
      req.body.status,
      req.headers.authorization
    );
    res.json(booking);
  } catch (err) {
    next(err);
  }
};

export const deleteBooking = async (req, res, next) => {
  try {
    const result = await bookingService.deleteBooking(req.params.id);
    res.json(result);
  } catch (err) {
    if (err.response) {
      return res.status(err.response.status || 500).json({
        error: err.response.data.error || err.message || "An error occurred",
      });
    }
    res
      .status(err.status || 500)
      .json({ error: err.message || "An error occurred" });
  }
};