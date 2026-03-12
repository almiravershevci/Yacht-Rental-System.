import promClient from "prom-client";
import express from "express";

const register = promClient.register;

// Create a counter metric
const requestCounter = new promClient.Counter({
  name: "http_requests_total",
  help: "Total number of HTTP requests",
  labelNames: ["method", "status", "endpoint"],
});

// Create a histogram metric to track request duration
const requestDuration = new promClient.Histogram({
  name: "http_request_duration_seconds",
  help: "HTTP request duration in seconds",
  labelNames: ["method", "endpoint"],
  buckets: [0.1, 0.3, 1.5, 5, 10], // Bucket durations in seconds
});

const collectMetrics = (req, res, next) => {
  const end = requestDuration.startTimer();

  res.on("finish", () => {
    // Increment request count with status code
    requestCounter.inc({ 
      method: req.method, 
      status: res.statusCode,
      endpoint: req.route?.path || req.path || "unknown"
    });
    
    // Record duration
    end({ method: req.method, endpoint: req.route?.path || req.path || "unknown" });
  });

  next();
};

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

export { collectMetrics, monitoringRouter };
