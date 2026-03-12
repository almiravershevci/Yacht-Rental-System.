import express from "express";
import cors from "cors";
import logRoutes from "./routes/logRoutes.js";
import { errorHandler } from "./middleware/errorHandler.js";
import { monitoringRouter } from "./monitoring/metrics.js";

const app = express();

// Middleware setup
app.use(cors());
app.use(express.json());
app.set("trust proxy", 1);

// Routes
app.use("/api/v1/logs", logRoutes);

// Prometheus metrics endpoint
app.use(monitoringRouter);

// Health check
app.get("/health", (req, res) => {
  res.status(200).json({
    status: "UP",
    message: "Logging Service is healthy!",
  });
});

// 404 handler
app.use((req, res, next) => {
  res.status(404).json({
    error: "Route not found",
    path: req.path,
  });
});

app.use(errorHandler);

export default app;
