import prisma from "../config/prisma.js";

export const isYachtAvailable = async (yachtId, startDate, endDate) => {
  const from = new Date(startDate);
  const to = new Date(endDate);

  // ❌ Booking overlap
  const bookingConflict = await prisma.booking.findFirst({
    where: {
      yachtId,
      status: { not: "CANCELLED" },
      NOT: {
        OR: [{ endDate: { lt: from } }, { startDate: { gt: to } }],
      },
    },
  });

  if (bookingConflict) return false;

  // ❌ Maintenance / admin block overlap
  const blockConflict = await prisma.availabilityBlock.findFirst({
    where: {
      yachtId,
      NOT: {
        OR: [{ endDate: { lt: from } }, { startDate: { gt: to } }],
      },
    },
  });

  return !blockConflict;
};
