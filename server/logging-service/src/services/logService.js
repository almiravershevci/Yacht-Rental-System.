import prisma from "../config/prisma.js";
import axios from "axios";

const LOGSTASH_URL = process.env.LOGSTASH_URL || "http://logstash:5044";
const ELASTICSEARCH_URL = process.env.ELASTICSEARCH_URL || "http://elasticsearch:9200";

/**
 * Store log in database
 */
export const storeLog = async (logData) => {
  try {
    const log = await prisma.log.create({
      data: {
        service: logData.service || "unknown",
        level: logData.level || "info",
        message: logData.message || "",
        metadata: logData.metadata || null,
        userId: logData.userId || null,
        ipAddress: logData.ipAddress || null,
        userAgent: logData.userAgent || null,
        endpoint: logData.endpoint || null,
        method: logData.method || null,
        statusCode: logData.statusCode || null,
        duration: logData.duration || null,
        error: logData.error || null,
        stack: logData.stack || null,
      },
    });
    return log;
  } catch (error) {
    console.error("[Logging Service] Error storing log:", error);
    throw error;
  }
};

/**
 * Forward log to Logstash (ELK Stack)
 */
export const forwardToLogstash = async (logData) => {
  try {
    const payload = {
      "@timestamp": new Date().toISOString(),
      service: logData.service || "unknown",
      level: logData.level || "info",
      message: logData.message || "",
      ...logData.metadata,
      userId: logData.userId,
      ipAddress: logData.ipAddress,
      userAgent: logData.userAgent,
      endpoint: logData.endpoint,
      method: logData.method,
      statusCode: logData.statusCode,
      duration: logData.duration,
      error: logData.error,
      stack: logData.stack,
    };

    await axios.post(`${LOGSTASH_URL}`, payload, {
      headers: { "Content-Type": "application/json" },
      timeout: 5000,
    });
  } catch (error) {
    // Don't throw - logging failures shouldn't break the application
    // Only log if it's not a connection error (to prevent spam)
    if (!error.code || (error.code !== "ECONNREFUSED" && error.code !== "ETIMEDOUT")) {
      console.error("[Logging Service] Error forwarding to Logstash:", error.message);
    }
  }
};

/**
 * Process and store log (fully non-blocking)
 */
export const processLog = async (logData) => {
  // Store in database (non-blocking, fire and forget)
  storeLog(logData).catch((err) => {
    // Only log connection errors occasionally to prevent spam
    if (!err.code || (err.code !== "ECONNREFUSED" && err.code !== "ETIMEDOUT")) {
      console.error("[Logging Service] Error storing log in DB:", err.message);
    }
  });

  // Forward to ELK Stack (non-blocking, fire and forget)
  forwardToLogstash(logData).catch(() => {
    // Already handled in forwardToLogstash with connection error filtering
  });
};

/**
 * Get logs with filters
 */
export const getLogs = async (filters = {}) => {
  const where = {};

  if (filters.service) {
    where.service = filters.service;
  }

  if (filters.level) {
    where.level = filters.level;
  }

  if (filters.userId) {
    where.userId = filters.userId;
  }

  if (filters.startDate || filters.endDate) {
    where.createdAt = {};
    if (filters.startDate) {
      where.createdAt.gte = new Date(filters.startDate);
    }
    if (filters.endDate) {
      where.createdAt.lte = new Date(filters.endDate);
    }
  }

  return prisma.log.findMany({
    where,
    orderBy: { createdAt: "desc" },
    take: filters.limit || 100,
    skip: filters.skip || 0,
  });
};

/**
 * Get log statistics
 */
export const getLogStatistics = async (filters = {}) => {
  const where = {};

  if (filters.service) {
    where.service = filters.service;
  }

  if (filters.startDate || filters.endDate) {
    where.createdAt = {};
    if (filters.startDate) {
      where.createdAt.gte = new Date(filters.startDate);
    }
    if (filters.endDate) {
      where.createdAt.lte = new Date(filters.endDate);
    }
  }

  const logs = await prisma.log.findMany({
    where,
    select: {
      level: true,
      service: true,
      statusCode: true,
    },
  });

  const stats = {
    total: logs.length,
    byLevel: {},
    byService: {},
    byStatusCode: {},
  };

  logs.forEach((log) => {
    stats.byLevel[log.level] = (stats.byLevel[log.level] || 0) + 1;
    stats.byService[log.service] = (stats.byService[log.service] || 0) + 1;
    if (log.statusCode) {
      stats.byStatusCode[log.statusCode] =
        (stats.byStatusCode[log.statusCode] || 0) + 1;
    }
  });

  return stats;
};
