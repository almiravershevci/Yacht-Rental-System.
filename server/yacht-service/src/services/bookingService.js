import prisma from "../config/prisma.js";
import { userService } from "../utils/serviceClients.js";
import { isYachtAvailable } from "./availabilityService.js";

const allowedTransitions = {
  PENDING: ["CONFIRMED", "CANCELLED"],
  CONFIRMED: ["CANCELLED"],
  CANCELLED: [],
};

/**
 * CREATE BOOKING
 */
export const createBooking = async ({
  userId,
  yachtId,
  startDate,
  endDate,
}) => {
  // Validate yachtId is a number
  const yachtIdNum = typeof yachtId === "string" ? parseInt(yachtId, 10) : yachtId;
  if (isNaN(yachtIdNum) || yachtIdNum <= 0) {
    const err = new Error("Invalid yacht ID");
    err.status = 400;
    throw err;
  }

  const from = new Date(startDate);
  const to = new Date(endDate);

  // Date validation
  if (isNaN(from) || isNaN(to)) {
    const err = new Error("Invalid booking dates");
    err.status = 400;
    throw err;
  }

  if (from >= to) {
    const err = new Error("End date must be after start date");
    err.status = 400;
    throw err;
  }

  const yacht = await prisma.yacht.findUnique({
    where: { id: yachtIdNum },
  });

  if (!yacht || yacht.isDeleted) {
    const err = new Error("Yacht not available");
    err.status = 404;
    throw err;
  }

  const available = await isYachtAvailable(yachtIdNum, from, to);

  if (!available) {
    const err = new Error("Selected dates are not available for this yacht");
    err.status = 409;
    throw err;
  }

  const days = Math.ceil(
    (to.getTime() - from.getTime()) / (1000 * 60 * 60 * 24)
  );
  const totalPrice = days * yacht.price;

  return prisma.booking.create({
    data: {
      userId,
      yachtId: yachtIdNum,
      startDate: from,
      endDate: to,
      totalPrice,
      status: "PENDING",
    },
  });
};

/**
 * GET BOOKINGS FOR LOGGED-IN USER
 */
export const getUserBookings = async (userId) => {
  return prisma.booking.findMany({
    where: { userId },
    include: { yacht: true },
    orderBy: { createdAt: "desc" },
  });
};

/**
 * GET ALL BOOKINGS (ADMIN) + USER ENRICHMENT
 */
export const getAllBookings = async (authHeader) => {
  const bookings = await prisma.booking.findMany({
    include: { yacht: true },
    orderBy: { createdAt: "desc" },
  });

  const enrichedBookings = await Promise.all(
    bookings.map(async (booking) => {
      try {
        const { data: user } = await userService.get(
          `/users/${booking.userId}`,
          { headers: { Authorization: authHeader } }
        );
        return { ...booking, user };
      } catch {
        return { ...booking, user: null };
      }
    })
  );

  return enrichedBookings;
};

/**
 * GET BOOKING BY ID
 */
export const getBookingById = async (bookingId) => {
  const booking = await prisma.booking.findUnique({
    where: { id: bookingId },
    include: { yacht: true },
  });

  if (!booking) {
    const err = new Error("Booking not found");
    err.status = 404;
    throw err;
  }

  return booking;
};

/**
 * UPDATE BOOKING STATUS
 */
export const updateBookingStatus = async (bookingId, newStatus) => {
  const booking = await prisma.booking.findUnique({
    where: { id: bookingId },
  });

  if (!booking) {
    const err = new Error("Booking not found");
    err.status = 404;
    throw err;
  }

  if (!allowedTransitions[booking.status].includes(newStatus)) {
    const err = new Error(
      `Invalid status transition from ${booking.status} to ${newStatus}`
    );
    err.status = 400;
    throw err;
  }

  const updated = await prisma.booking.update({
    where: { id: bookingId },
    data: { status: newStatus },
  });

  console.log(
    `[BOOKING] ${updated.id} status changed from ${booking.status} to ${newStatus}`
  );

  return updated;
};

export const confirmBookingFromPayment = async (bookingId) => {
  const booking = await prisma.booking.findUnique({
    where: { id: bookingId },
  });

  if (!booking) {
    throw new Error("Booking not found");
  }

  if (booking.status === "CONFIRMED") {
    return booking;
  }

  if (booking.status !== "PENDING") {
    throw new Error("Invalid booking state for confirmation");
  }

  return prisma.booking.update({
    where: { id: bookingId },
    data: { status: "CONFIRMED" },
  });
};

/**
 * DELETE BOOKING PERMANENTLY (ADMIN ONLY)
 * This will also cascade delete associated payments
 */
export const deleteBooking = async (bookingId) => {
  const booking = await prisma.booking.findUnique({
    where: { id: bookingId },
  });

  if (!booking) {
    const err = new Error("Booking not found");
    err.status = 404;
    throw err;
  }

  // Delete booking (payments will be cascade deleted due to onDelete: Cascade)
  await prisma.booking.delete({
    where: { id: bookingId },
  });

  console.log(`[BOOKING] ${bookingId} permanently deleted from database`);

  return { message: "Booking deleted successfully", id: bookingId };
};