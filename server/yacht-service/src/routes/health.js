import express from "express";

const router = express.Router();

/**
 * @swagger
 * /health:
 *   get:
 *     summary: Health check for Yacht Service
 *     tags: [Health]
 *     responses:
 *       200:
 *         description: Service is healthy
 */
router.get("/", (req, res) => {
  res.status(200).json({
    status: "UP",
    service: "yacht-service",
    timestamp: new Date().toISOString(),
  });
});

export default router;
