import * as logService from "../services/logService.js";
import logger from "../config/logger.js";
import { logsReceivedCounter, logProcessingDuration } from "../monitoring/metrics.js";

/**
 * Receive log from microservice
 */
export const receiveLog = async (req, res, next) => {
  try {
    const startTime = Date.now();
    const logData = {
      service: req.body.service || req.headers["x-service-name"] || "unknown",
      level: req.body.level || "info",
      message: req.body.message || "",
      metadata: req.body.metadata || {},
      userId: req.body.userId || null,
      ipAddress: req.ip || req.headers["x-forwarded-for"] || req.connection.remoteAddress,
      userAgent: req.headers["user-agent"] || null,
      endpoint: req.body.endpoint || null,
      method: req.body.method || null,
      statusCode: req.body.statusCode || null,
      duration: req.body.duration || null,
      error: req.body.error || null,
      stack: req.body.stack || null,
    };

    // Increment metrics
    logsReceivedCounter.inc({
      service: logData.service,
      level: logData.level,
    });

    // Process log asynchronously (fire and forget)
    // Don't await - respond immediately to prevent blocking
    setImmediate(() => {
      logService.processLog(logData).catch((err) => {
        // Only log to console to prevent loops
        console.error("[Logging Service] Error processing log:", err.message);
      });
    });

    // Record processing duration
    const duration = (Date.now() - startTime) / 1000;
    logProcessingDuration.observe(duration);

    res.status(200).json({
      message: "Log received successfully",
    });
  } catch (err) {
    // Use console.error to prevent potential loops (don't send to logging-service)
    console.error("[Logging Service] Error receiving log:", err.message);
    next(err);
  }
};

/**
 * Get logs with filters
 */
export const getLogs = async (req, res, next) => {
  try {
    const filters = {
      service: req.query.service,
      level: req.query.level,
      userId: req.query.userId ? parseInt(req.query.userId) : undefined,
      startDate: req.query.startDate,
      endDate: req.query.endDate,
      limit: req.query.limit ? parseInt(req.query.limit) : 100,
      skip: req.query.skip ? parseInt(req.query.skip) : 0,
    };

    const logs = await logService.getLogs(filters);
    res.status(200).json(logs);
  } catch (err) {
    next(err);
  }
};

/**
 * Get log statistics
 */
export const getStatistics = async (req, res, next) => {
  try {
    const filters = {
      service: req.query.service,
      startDate: req.query.startDate,
      endDate: req.query.endDate,
    };

    const stats = await logService.getLogStatistics(filters);
    res.status(200).json(stats);
  } catch (err) {
    next(err);
  }
};
