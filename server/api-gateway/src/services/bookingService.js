import axios from "axios";

const BOOKING_SERVICE_URL =
  process.env.BOOKING_SERVICE_URL ||
  "http://yacht-service:3003/api/v1/bookings";

const INTERNAL_SECRET = process.env.INTERNAL_SERVICE_SECRET;

const internalHeaders = {
  "x-internal-secret": INTERNAL_SECRET,
};

/* ========= USER ========= */

export const createBooking = async (userId, data) => {
  const res = await axios.post(`${BOOKING_SERVICE_URL}`, data, {
    headers: {
      ...internalHeaders,
      "x-user-id": userId,
    },
  });
  return res.data;
};

export const getMyBookings = async (userId) => {
  const res = await axios.get(`${BOOKING_SERVICE_URL}/me`, {
    headers: {
      ...internalHeaders,
      "x-user-id": userId,
    },
  });
  return res.data;
};

export const cancelBooking = async (userId, bookingId) => {
  const res = await axios.patch(
    `${BOOKING_SERVICE_URL}/${bookingId}/cancel`,
    {},
    {
      headers: {
        ...internalHeaders,
        "x-user-id": userId,
      },
    }
  );
  return res.data;
};

/* ========= ADMIN / SYSTEM ========= */

export const getAllBookings = async () => {
  const res = await axios.get(`${BOOKING_SERVICE_URL}/all`, {
    headers: internalHeaders,
  });
  return res.data;
};

export const getBookingById = async (bookingId) => {
  const res = await axios.get(`${BOOKING_SERVICE_URL}/${bookingId}`, {
    headers: internalHeaders,
  });
  return res.data;
};

export const updateBookingStatus = async (bookingId, status) => {
  const res = await axios.patch(
    `${BOOKING_SERVICE_URL}/${bookingId}/status`,
    { status },
    { headers: internalHeaders }
  );
  return res.data;
};

export const confirmBookingInternal = async (bookingId) => {
  const res = await axios.patch(
    `${BOOKING_SERVICE_URL}/internal/${bookingId}/confirm`,
    {},
    {
      headers: {
        "x-internal-secret": INTERNAL_SECRET,
      },
    }
  );
  return res.data;
};

export const deleteBooking = async (bookingId) => {
  const res = await axios.delete(`${BOOKING_SERVICE_URL}/${bookingId}`, {
    headers: internalHeaders,
  });
  return res.data;
};