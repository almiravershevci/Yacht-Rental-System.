import { getProfile, updateProfile } from "../services/userService.js";
import prisma from "../config/prisma.js";

/**
 * GET /api/v1/me
 * Returns the authenticated user's profile
 */
export const getUserProfile = async (req, res) => {
  try {
    const userId = req.user.id;

    const profile = await getProfile(userId);

    if (!profile) {
      return res.status(404).json({ message: "User profile not found" });
    }

    return res.status(200).json(profile);
  } catch (err) {
    console.error("[GET /me]", err);
    return res.status(500).json({
      error: "Failed to fetch user profile",
    });
  }
};

/**
 * PUT /api/v1/me
 * Updates the authenticated user's profile
 */
export const updateUserProfile = async (req, res) => {
  try {
    const userId = req.user.id;
    const { fullName, phone, address } = req.body;

    const updatedProfile = await updateProfile(userId, {
      fullName,
      phone,
      address,
    });

    return res.status(200).json(updatedProfile);
  } catch (err) {
    console.error("[PUT /me]", err);
    return res.status(500).json({
      error: "Failed to update user profile",
    });
  }
};

/**
 * INTERNAL SERVICE ONLY
 * GET /api/v1/users/:id
 * Used by other services (yacht-service, booking enrichment)
 *
 * IMPORTANT:
 * This service owns ONLY user profiles,
 * NOT auth users (email, password, role).
 */
export const getUserByIdController = async (req, res) => {
  try {
    const userId = Number(req.params.id);

    if (isNaN(userId)) {
      return res.status(400).json({ message: "Invalid user ID" });
    }

    const profile = await prisma.userProfile.findUnique({
      where: { userId },
      select: {
        userId: true,
        fullName: true,
        phone: true,
        address: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    if (!profile) {
      return res.status(404).json({ message: "User profile not found" });
    }

    return res.status(200).json(profile);
  } catch (error) {
    console.error("[GET /users/:id]", error);
    return res.status(500).json({ message: "Failed to fetch user profile" });
  }
};
