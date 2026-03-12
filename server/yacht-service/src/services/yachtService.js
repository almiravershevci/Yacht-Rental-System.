import prisma from "../config/prisma.js";
import AppError from "../utils/appError.js";

/**
 * Get yacht models (one per modelName) - for listings/homepage
 * Returns only the main model yacht (isMainModel = true) for each modelName
 */
export const getYachtModels = async () => {
  // Get all unique model names and their main yacht
  const allYachts = await prisma.yacht.findMany({
    where: { isDeleted: false },
    include: {
      bookings: {
        where: {
          status: { not: "CANCELLED" },
        },
      },
    },
    orderBy: [
      { createdAt: "asc" }, // Order by creation date first
    ],
  });

  // Group by modelName and select main model or first yacht if no main model
  const modelMap = new Map();
  allYachts.forEach((yacht) => {
    // Use modelName if set, otherwise fallback to name (for backward compatibility)
    const modelName = yacht.modelName || yacht.name;

    // Ensure yacht has modelName set (for display purposes)
    if (!yacht.modelName) {
      yacht.modelName = yacht.name;
    }

    if (!modelMap.has(modelName)) {
      modelMap.set(modelName, yacht);
    } else {
      // If this yacht is marked as main model, use it instead
      if (yacht.isMainModel) {
        modelMap.set(modelName, yacht);
      }
    }
  });

  return Array.from(modelMap.values());
};

/**
 * Get all yacht instances for a specific model (modelName)
 * Handles both yachts with modelName set and yachts where name matches (backward compatibility)
 */
export const getYachtsByModel = async (modelName) => {
  return prisma.yacht.findMany({
    where: {
      AND: [
        {
          OR: [
            { modelName },
            { AND: [{ name: modelName }, { modelName: null }] }, // For backward compatibility
          ],
        },
        { isDeleted: false },
      ],
    },
    include: {
      bookings: {
        where: {
          status: { not: "CANCELLED" },
        },
      },
    },
    orderBy: { createdAt: "asc" },
  });
};

/**
 * Get all yacht instances - for fleet page or admin
 */
export const getAllYachts = async ({ page = 1, limit = 10 }) => {
  return prisma.yacht.findMany({
    where: { isDeleted: false },
    include: {
      bookings: {
        where: {
          status: { not: "CANCELLED" },
        },
      },
    },
    skip: (page - 1) * limit,
    take: Number(limit),
    orderBy: { createdAt: "desc" },
  });
};

export const getYacht = async (id) => {
  const yacht = await prisma.yacht.findFirst({
    where: { id: Number(id), isDeleted: false },
    include: {
      bookings: {
        where: {
          status: { not: "CANCELLED" },
        },
      },
    },
  });

  if (!yacht) throw new AppError("Yacht not found", 404);
  return yacht;
};

/**
 * Create a yacht model (first yacht of a kind)
 */
export const createYachtModel = async (data) => {
  // Ensure modelName is set and isMainModel is true
  const modelData = {
    ...data,
    modelName: data.modelName || data.name,
    isMainModel: true,
  };

  // Check if this model already exists
  const existingModel = await prisma.yacht.findFirst({
    where: {
      modelName: modelData.modelName,
      isDeleted: false,
    },
  });

  if (existingModel) {
    throw new AppError(
      `Yacht model "${modelData.modelName}" already exists. Create a variant instead.`,
      409
    );
  }

  return prisma.yacht.create({ data: modelData });
};

/**
 * Create a yacht variant/instance (additional yacht of existing model)
 */
export const createYachtVariant = async (data) => {
  const modelName = data.modelName || data.name;

  // Verify model exists
  const modelExists = await prisma.yacht.findFirst({
    where: {
      modelName,
      isDeleted: false,
    },
  });

  if (!modelExists) {
    throw new AppError(
      `Yacht model "${modelName}" does not exist. Create the model first.`,
      404
    );
  }

  // Generate variant name if not provided
  const variantCount = await prisma.yacht.count({
    where: {
      modelName,
      isDeleted: false,
    },
  });

  const variantData = {
    ...data,
    modelName,
    name: data.name || `${modelName} #${variantCount + 1}`,
    isMainModel: false,
  };

  return prisma.yacht.create({ data: variantData });
};

/**
 * Generic create yacht - determines if it's a model or variant
 */
export const createYacht = async (data) => {
  // If isMainModel is explicitly set to true, create as model
  if (data.isMainModel === true) {
    return createYachtModel(data);
  }

  // If modelName exists and is different from name, create as variant
  if (data.modelName && data.modelName !== data.name) {
    return createYachtVariant(data);
  }

  // Default: create as model if modelName not provided or same as name
  if (!data.modelName || data.modelName === data.name) {
    return createYachtModel(data);
  }

  // Otherwise create as variant
  return createYachtVariant(data);
};

export const updateYacht = async (id, data) => {
  await getYacht(id);
  return prisma.yacht.update({ where: { id: Number(id) }, data });
};

export const deleteYacht = async (id) => {
  await getYacht(id);
  return prisma.yacht.update({
    where: { id: Number(id) },
    data: { isDeleted: true },
  });
};

/**
 * Delete all variants of a model (soft delete)
 */
export const deleteYachtModel = async (modelName) => {
  return prisma.yacht.updateMany({
    where: {
      modelName,
      isDeleted: false,
    },
    data: { isDeleted: true },
  });
};

/**
 * Calculate availability statistics for a yacht model
 * Returns: { total, available, occupied }
 * Based on today's date
 */
export const getModelAvailability = async (modelName, date = new Date()) => {
  const today = new Date(date);
  today.setHours(0, 0, 0, 0);
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  // Get all yachts of this model (handle NULL modelName for backward compatibility)
  const yachts = await prisma.yacht.findMany({
    where: {
      AND: [
        {
          OR: [
            { modelName },
            { AND: [{ name: modelName }, { modelName: null }] }, // For backward compatibility
          ],
        },
        { isDeleted: false },
      ],
    },
    include: {
      bookings: {
        where: {
          status: { not: "CANCELLED" },
          // Booking overlaps with today if: startDate <= today AND endDate >= today
          startDate: { lte: tomorrow },
          endDate: { gte: today },
        },
      },
      availabilityBlocks: {
        where: {
          // Block overlaps with today if: startDate <= today AND endDate >= today
          startDate: { lte: tomorrow },
          endDate: { gte: today },
        },
      },
    },
  });

  const total = yachts.length;
  let occupied = 0;
  let available = 0;

  yachts.forEach((yacht) => {
    // Yacht is occupied if:
    // 1. Has active bookings that overlap with today, OR
    // 2. Has availability blocks that overlap with today, OR
    // 3. Status is RENTED or MAINTENANCE
    const hasActiveBooking = yacht.bookings.length > 0;
    const hasBlock = yacht.availabilityBlocks.length > 0;
    const isUnavailable =
      yacht.status === "RENTED" || yacht.status === "MAINTENANCE";

    if (hasActiveBooking || hasBlock || isUnavailable) {
      occupied++;
    } else {
      available++;
    }
  });

  return { total, available, occupied };
};
