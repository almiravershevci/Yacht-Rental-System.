// src/app.js
import dotenv from "dotenv";
import express from "express";
import swaggerUi from "swagger-ui-express";
import { swaggerSpec } from "./config/swagger.js";
import apiRoutes from "./routes/apiRoutes.js";
import helmet from "helmet"; // Security headers
import cors from "cors"; // Cross-origin resource sharing
import errorHandler from "./middleware/errorHandler.js"; // Custom error handler
import { requestLogger } from "./middleware/requestLogger.js";
import { errorLogger } from "./middleware/errorLogger.js";
import { collectMetrics, monitoringRouter } from "./monitoring/metrics.js";
import { xssSanitizer } from "./middleware/xssSanitizer.js";
import { wafMiddleware } from "./middleware/waf.js";
// Import from shared folder (should be at /app/shared when mounted)
// Using file URL to ensure correct path resolution
import { initStorageProvider } from "/app/shared/cloud-storage/index.js";
import hpp from "hpp";

dotenv.config();
const app = express();

// Initialize cloud storage provider (Cloudinary, S3, etc.)
initStorageProvider().catch((err) => {
  console.warn("⚠️  Failed to initialize cloud storage provider:", err.message);
  console.warn("Image uploads will not work until configured properly.");
});

app.set("trust proxy", 1);

// Apply metrics collection middleware
app.use(collectMetrics);

// Add logging middleware (for request logging)
app.use(requestLogger);

// Middleware for JSON parsing with size limit
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));

// Use helmet for secure HTTP headers with CSP
app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        styleSrc: ["'self'", "'unsafe-inline'"],
        scriptSrc: ["'self'"],
        imgSrc: [
          "'self'",
          "data:",
          "https:",
          "http://res.cloudinary.com",
          "https://res.cloudinary.com",
        ],
      },
    },
    crossOriginEmbedderPolicy: false, // Disable if causing issues with external resources
  })
);

// HTTP Parameter Pollution protection (must come before body parsing)
app.use(hpp());

// NoSQL Injection protection
// Note: express-mongo-sanitize has compatibility issues with Express 5.x
// Using a custom sanitization approach instead
// app.use(mongoSanitize()); // Disabled due to Express 5.x compatibility

// WAF - Web Application Firewall (malicious pattern detection)
app.use(wafMiddleware);

// XSS Protection - Input sanitization
app.use(xssSanitizer);

// Enable CORS (you can specify origins here for tighter security)
app.use(
  cors({
    origin: process.env.ALLOWED_ORIGINS
      ? process.env.ALLOWED_ORIGINS.split(",")
      : [
          "http://localhost:5173",
          "http://localhost:3000",
          "http://127.0.0.1:5173",
        ],
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// Prometheus metrics endpoint
app.use(monitoringRouter);

// Routes for API Gateway
app.use("/api/v1", apiRoutes);

// Health check route
app.get("/health", (req, res) => {
  res.status(200).json({
    status: "UP",
    message: "API Gateway is healthy!",
  });
});

// Error handler middleware (validation, async errors, etc.)
app.use(errorHandler);

app.use(errorLogger);

// Catch-all 404 handler
app.use((req, res, next) => {
  res.status(404).json({
    error: `Not Found - ${req.originalUrl}`,
  });
});

const PORT = process.env.PORT || 8080;
app.listen(PORT, () => {
  console.log(`API Gateway listening on port ${PORT}`);
});

export default app;
