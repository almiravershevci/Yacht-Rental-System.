import express from "express";
import cors from "cors";
import yachtRoutes from "./routes/yachtRoutes.js";
import bookingRoutes from "./routes/bookingRoutes.js";
import paymentRoutes from "./routes/paymentRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import healthRoutes from "./routes/health.js";
import { apiLimiter } from "./middleware/rateLimiter.js";
import morgan from "morgan";
import { swaggerUi, swaggerSpec } from "./config/swagger.js";
import { errorHandler } from "./middleware/errorMiddleware.js";
import { collectMetrics, monitoringRouter } from "./monitoring/metrics.js";

const app = express();
app.use(cors());
app.use(express.json());
app.use(apiLimiter);
app.use(morgan("dev"));

app.set("trust proxy", 1); // Trust the first proxy (Nginx)

// Apply metrics collection middleware
app.use(collectMetrics);

app.use("/api/v1/yachts", yachtRoutes);
app.use("/api/v1/bookings", bookingRoutes);
app.use("/api/v1/payments", paymentRoutes);
app.use("/api/v1", userRoutes);
app.use("/health", healthRoutes);
app.use("/", monitoringRouter); // Prometheus metrics endpoint at /metrics

app.use("/docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));

app.use(errorHandler);

export default app;
