import winston from "winston";
import path from "path";
import { fileURLToPath } from "url";
import axios from "axios";

// Get the current directory (in ES Modules, __dirname is unavailable)
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Define the log format
const { combine, timestamp, printf, errors } = winston.format;
const logFormat = printf(({ level, message, timestamp, stack, service, ...metadata }) => {
  if (stack) {
    return `${timestamp} [${level}] ${message}\n${stack}`;
  }
  return `${timestamp} [${level}] ${message}`;
});

// Custom transport to send logs to logging-service
class LoggingServiceTransport extends winston.Transport {
  constructor(options) {
    super(options);
    this.loggingServiceUrl = options.loggingServiceUrl || "http://logging-service:3004/api/v1/logs";
    this.internalSecret = options.internalSecret || process.env.INTERNAL_SERVICE_SECRET;
    this.serviceName = options.serviceName || "api-gateway";
    this.isSending = false; // Prevent concurrent sends
    this.failureCount = 0; // Track failures to prevent spam
    this.lastFailureTime = 0;
  }

  log(info, callback) {
    setImmediate(() => {
      this.emit("logged", info);
    });

    // Skip sending if this is a log about logging-service failure (prevent loops)
    const message = info.message || "";
    if (
      message.includes("Failed to send log to logging-service") ||
      message.includes("logging-service") ||
      message.includes("Logging Service") ||
      info.level === "error" && message.includes("ECONNREFUSED") && message.includes("3004")
    ) {
      return callback();
    }

    // Skip if we're already sending or had too many recent failures
    const now = Date.now();
    if (this.isSending || (this.failureCount > 5 && now - this.lastFailureTime < 60000)) {
      return callback();
    }

    // Skip error level logs if we've had recent failures (to prevent error spam loops)
    if (info.level === "error" && this.failureCount > 3 && now - this.lastFailureTime < 30000) {
      return callback();
    }

    // Send log to logging-service asynchronously (non-blocking)
    this.sendToLoggingService(info).catch((err) => {
      // Silently fail - don't break the application if logging service is down
      this.failureCount++;
      this.lastFailureTime = Date.now();
      // Only log to console, don't send to logging-service
      if (this.failureCount <= 3) {
        console.error("[Logger] Failed to send log to logging-service:", err.message);
      }
    });

    callback();
  }

  async sendToLoggingService(logInfo) {
    if (this.isSending) return;
    this.isSending = true;

    try {
      const payload = {
        service: this.serviceName,
        level: logInfo.level,
        message: logInfo.message,
        metadata: {
          ...logInfo,
          level: undefined,
          message: undefined,
          service: undefined,
        },
        error: logInfo.stack || logInfo.error?.message,
        stack: logInfo.stack,
      };

      await axios.post(
        this.loggingServiceUrl,
        payload,
        {
          headers: {
            "x-internal-secret": this.internalSecret,
            "x-service-name": this.serviceName,
          },
          timeout: 2000, // 2 second timeout
          validateStatus: () => true, // Don't throw on any status code
        }
      );

      // Reset failure count on success
      this.failureCount = 0;
    } catch (error) {
      // Silently catch - don't propagate errors to prevent loops
      // Error is already handled in log() method
    } finally {
      this.isSending = false;
    }
  }
}

// Winston logger setup
const logger = winston.createLogger({
  level: process.env.LOG_LEVEL || "info",
  format: combine(errors({ stack: true }), timestamp(), logFormat),
  transports: [
    // Console output
    new winston.transports.Console({
      format: winston.format.combine(
        winston.format.colorize(),
        winston.format.simple()
      ),
    }),
    // File output (backup)
    new winston.transports.File({
      filename: path.join(__dirname, "../../logs/app.log"),
    }),
    // Send to logging-service
    new LoggingServiceTransport({
          loggingServiceUrl: process.env.LOGGING_SERVICE_URL || "http://logging-service:3004/api/v1/logs",
      internalSecret: process.env.INTERNAL_SERVICE_SECRET,
      serviceName: "api-gateway",
    }),
  ],
});

export default logger;
