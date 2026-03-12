import rateLimit from "express-rate-limit";

export const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 1000, // Increased limit for internal service calls
  standardHeaders: true,
  legacyHeaders: false,
  skip: function (req, res) {
    // Skip rate limiting for internal service requests (API Gateway)
    const internalSecret = req.headers["x-internal-secret"];
    if (internalSecret === process.env.INTERNAL_SERVICE_SECRET) {
      return true;
    }
    // Skip for localhost requests
    if (req.ip === "127.0.0.1" || req.ip === "::1" || req.ip === "::ffff:127.0.0.1") {
      return true;
    }
    return false;
  },
});
