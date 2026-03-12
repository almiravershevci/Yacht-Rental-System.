import rateLimit from "express-rate-limit";

// Rate limiter that skips internal service requests and has higher limits
export const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 1000, // Increased limit for internal service calls
  standardHeaders: true,
  legacyHeaders: false,
  skip: function (req, res) {
    // Skip rate limiting for:
    // 1. Internal service requests (from API Gateway)
    const internalSecret = req.headers["x-internal-secret"];
    if (internalSecret === process.env.INTERNAL_SERVICE_SECRET) {
      return true;
    }
    // 2. Local requests
    if (req.ip === "127.0.0.1" || req.ip === "::1" || req.ip === "::ffff:127.0.0.1") {
      return true;
    }
    return false;
  },
});
