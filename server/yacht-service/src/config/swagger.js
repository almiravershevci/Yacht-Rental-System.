import swaggerJsdoc from "swagger-jsdoc";
import swaggerUi from "swagger-ui-express";

const options = {
  definition: {
    openapi: "3.0.0",
    info: {
      title: "Yacht Service API",
      version: "1.0.0",
      description: "API documentation for Yacht Rental System",
    },
    servers: [
      {
        url: "http://localhost:3003",
      },
    ],
    components: {
      securitySchemes: {
        internalAuth: {
          type: "apiKey",
          in: "header",
          name: "x-internal-secret",
          description: "Internal service authentication (API Gateway only)",
        },
      },
    },
    security: [
      {
        bearerAuth: [],
      },
    ],
  },
  apis: ["./src/routes/*.js"],
};

const swaggerSpec = swaggerJsdoc(options);

export { swaggerUi, swaggerSpec };
