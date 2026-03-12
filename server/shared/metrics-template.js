/**
 * Prometheus Metrics Template
 * 
 * Copy this file to your microservice and customize as needed.
 * This provides a standard metrics endpoint for Prometheus scraping.
 */

import promClient from "prom-client";
import express from "express";

const register = promClient.register;

// Create a counter metric for HTTP requests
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
  buckets: [0.1, 0.3, 1.5, 5, 10],
});

// Middleware to collect metrics
const collectMetrics = (req, res, next) => {
  const end = requestDuration.startTimer();
  const endpoint = req.route?.path || req.path || "unknown";

  res.on("finish", () => {
    requestCounter.inc({
      method: req.method,
      status: res.statusCode,
      endpoint: endpoint,
    });

    end({ method: req.method, endpoint: endpoint });
  });

  next();
};

// Setup monitoring endpoint for Prometheus scraping
const monitoringRouter = express.Router();

monitoringRouter.get("/metrics", (req, res) => {
  res.set("Content-Type", register.contentType);
  res.end(register.metrics());
});

export { collectMetrics, monitoringRouter };
