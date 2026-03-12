import promClient from "prom-client";
import express from "express";

const register = promClient.register;

// Create a counter metric for logs received
const logsReceivedCounter = new promClient.Counter({
  name: "logs_received_total",
  help: "Total number of logs received",
  labelNames: ["service", "level"],
});

// Create a histogram metric for log processing duration
const logProcessingDuration = new promClient.Histogram({
  name: "log_processing_duration_seconds",
  help: "Log processing duration in seconds",
  buckets: [0.01, 0.05, 0.1, 0.5, 1],
});

// Setup monitoring endpoint for Prometheus scraping
const monitoringRouter = express.Router();

monitoringRouter.get("/metrics", async (req, res) => {
  try {
    res.set("Content-Type", register.contentType);
    const metrics = await register.metrics();
    res.end(metrics);
  } catch (err) {
    res.status(500).end(err.message);
  }
});

export { logsReceivedCounter, logProcessingDuration, monitoringRouter };
