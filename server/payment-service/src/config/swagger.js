import swaggerJSDoc from "swagger-jsdoc";

const swaggerOptions = {
  definition: {
    openapi: "3.0.0",
    info: {
      title: "Payment Service API",
      version: "1.0.0",
      description:
        "Payment microservice responsible for handling payment lifecycle in the Yacht Rental System",
    },
    servers: [
      {
        url: "http://localhost:5000",
        description: "Local development server",
      },
    ],
    tags: [
      {
        name: "Payment",
        description: "Payment lifecycle operations",
      },
    ],
  },
  apis: ["./src/docs/paymentSwagger.js"],
};

export const swaggerSpec = swaggerJSDoc(swaggerOptions);
