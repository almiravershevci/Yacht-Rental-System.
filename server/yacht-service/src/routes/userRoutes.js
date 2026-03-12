import express from "express";
import axios from "axios";
import redis from "../config/redis.js";

const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: User
 *   description: User profile management from Yacht Service
 */

/**
 * @swagger
 * /api/v1/users/{id}:
 *   get:
 *     summary: Get user data from User Service by ID (with Redis cache)
 *     tags: [User]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: User ID
 *         schema:
 *           type: integer
 *           example: 2
 *     responses:
 *       200:
 *         description: User data fetched successfully
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: User not found
 *       500:
 *         description: Error fetching user data
 */
router.get("/users/:id", async (req, res) => {
  const userId = req.params.id;
  const cacheKey = `user:${userId}`;

  try {
    const token = req.headers.authorization;

    if (!token) {
      return res.status(401).json({ message: "Missing authorization token" });
    }

    /* =======================
       1️⃣ CHECK REDIS CACHE
       ======================= */
    const cachedUser = await redis.get(cacheKey);

    if (cachedUser) {
      console.log(`🟢 Redis CACHE HIT for user ${userId}`);
      return res.status(200).json(JSON.parse(cachedUser));
    }

    console.log(`🟡 Redis CACHE MISS for user ${userId}`);

    /* =======================
       2️⃣ CALL USER SERVICE
       ======================= */
    const response = await axios.get(
      `http://user-service:3002/api/v1/users/${userId}`,
      {
        headers: {
          Authorization: token,
        },
      }
    );

    /* =======================
       3️⃣ STORE IN REDIS
       ======================= */
    await redis.setex(
      cacheKey,
      60 * 5, // TTL = 5 minutes
      JSON.stringify(response.data)
    );

    return res.status(200).json(response.data);
  } catch (error) {
    console.error("❌ Yacht Service → User Service error:", error.message);

    if (error.response) {
      return res.status(error.response.status).json(error.response.data);
    }

    return res.status(500).json({ message: "Error fetching user data" });
  }
});

export default router;
