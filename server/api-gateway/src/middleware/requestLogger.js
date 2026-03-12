import logger from "../utils/logger.js";

// Endpoints to exclude from logging (to prevent loops and reduce noise)
const EXCLUDED_PATHS = [
  "/metrics",
  "/health",
  "/api-docs",
  "/api/v1/logs", // Don't log log submissions
];

export const requestLogger = (req, res, next) => {
  // Skip logging for excluded paths
  if (EXCLUDED_PATHS.some((path) => req.originalUrl.startsWith(path))) {
    return next();
  }

  const start = Date.now();

  res.on("finish", () => {
    const duration = Date.now() - start;
    const logMessage = `${req.method} ${req.originalUrl} ${res.statusCode} - ${duration}ms`;

    // Enhanced logging with metadata
    logger.info(logMessage, {
      method: req.method,
      endpoint: req.originalUrl,
      statusCode: res.statusCode,
      duration,
      ipAddress: req.ip || req.headers["x-forwarded-for"] || req.connection.remoteAddress,
      userAgent: req.headers["user-agent"],
      userId: req.user?.id,
    });
  });

  next();
};
