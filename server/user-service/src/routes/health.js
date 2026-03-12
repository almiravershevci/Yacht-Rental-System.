import express from "express";

const router = express.Router();

/**
 * @swagger
 * /health:
 *   get:
 *     summary: Health check for User Service
 *     tags: [Health]
 *     responses:
 *       200:
 *         description: User Service is healthy
 */
router.get("/", (req, res) => {
  res.status(200).json({
    status: "UP",
    service: "user-service",
    timestamp: new Date().toISOString(),
  });
});

export default router;
