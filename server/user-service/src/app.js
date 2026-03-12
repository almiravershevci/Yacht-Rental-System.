import express from "express";
import cors from "cors";
import swaggerUi from "swagger-ui-express";
import internalRoutes from "./routes/internal.js";
import { swaggerSpec } from "./config/swagger.js";
import userRoutes from "./routes/userRoutes.js";
import healthRoutes from "./routes/health.js";
import { apiLimiter } from "./middleware/rateLimiter.js";

const app = express();

app.use(cors());
app.use(express.json());

app.set("trust proxy", 1); // Trust the first proxy (Nginx)

// Rate limiting with skip function that checks for internal requests
// The skip function in rateLimiter.js will skip for x-internal-secret header
app.use(apiLimiter);

app.use("/docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));
app.use("/api/v1", userRoutes);
app.use("/health", healthRoutes);

app.use("/internal", internalRoutes);

export default app;
