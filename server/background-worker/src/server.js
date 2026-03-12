import dotenv from "dotenv";
import { createEmailWorker } from "./workers/emailWorker.js";
import { createFileProcessingWorker } from "./workers/fileProcessingWorker.js";
import { createAnalyticsWorker } from "./workers/analyticsWorker.js";

dotenv.config();

console.log("🚀 Starting Background Worker Service...");

// Initialize workers
const emailWorker = createEmailWorker();
const fileProcessingWorker = createFileProcessingWorker();
const analyticsWorker = createAnalyticsWorker();

console.log("✅ All workers started successfully");
console.log("- Email Worker: Active");
console.log("- File Processing Worker: Active");
console.log("- Analytics Worker: Active");

// Graceful shutdown
process.on("SIGTERM", async () => {
  console.log("SIGTERM received, shutting down gracefully...");
  await emailWorker.close();
  await fileProcessingWorker.close();
  await analyticsWorker.close();
  process.exit(0);
});

process.on("SIGINT", async () => {
  console.log("SIGINT received, shutting down gracefully...");
  await emailWorker.close();
  await fileProcessingWorker.close();
  await analyticsWorker.close();
  process.exit(0);
});
