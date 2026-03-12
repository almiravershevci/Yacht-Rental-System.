export const validateCreateBooking = ({ yachtId, startDate, endDate }) => {
  if (!yachtId || !startDate || !endDate) {
    throw new Error("Missing booking fields");
  }

  if (new Date(startDate) >= new Date(endDate)) {
    throw new Error("Invalid booking date range");
  }
};

export const validateUpdateBookingStatus = (body = {}) => {
  const { status } = body;

  if (!status) {
    throw new Error("Status is required");
  }

  const allowedStatuses = ["PENDING", "CONFIRMED", "CANCELLED"];

  if (!allowedStatuses.includes(status)) {
    throw new Error("Invalid booking status");
  }
};
