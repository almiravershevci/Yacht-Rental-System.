import express from "express";
import cors from "cors";
import swaggerUi from "swagger-ui-express";
import contactRoutes from "./routes/contactRoutes.js";
import { swaggerSpec } from "./config/swagger.js";
import { errorHandler } from "./middlewares/errorHandler.js";
import { verifyInternal } from "./middlewares/internalAuth.js";

const app = express();

// Middleware setup
app.use(cors());
app.use(express.json());

app.set("trust proxy", 1); // Trust the first proxy (Nginx)

app.use(verifyInternal);

// Routes
app.use("/api/v1/contacts", contactRoutes);

app.use("/docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// 404 handler for unmatched routes
app.use((req, res, next) => {
  res.status(404).json({
    error: "Route not found",
    path: req.path,
  });
});

app.use(errorHandler);

export default app;
