import express from "express";
import cors from "cors";
import swaggerUi from "swagger-ui-express";
import { swaggerSpec } from "./config/swagger.js";
import authRoutes from "./routes/authRoutes.js";
import userAdminRoutes from "./routes/userAdminRoutes.js";
import healthRoutes from "./routes/health.js";
import { apiLimiter } from "./middleware/rateLimiter.js";

const app = express();
app.use(cors());
app.use(express.json());
app.use(apiLimiter);

app.set("trust proxy", 1); // Trust the first proxy (Nginx)

app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/users", userAdminRoutes);
app.use("/health", healthRoutes);
app.use("/docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));

export default app;
