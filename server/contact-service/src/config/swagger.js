import swaggerJSDoc from "swagger-jsdoc";

const swaggerOptions = {
  definition: {
    openapi: "3.0.0",
    info: {
      title: "Contact Service API",
      version: "1.0.0",
      description:
        "Contact microservice responsible for handling contact form submissions and inquiries in the Yacht Rental System",
    },
    servers: [
      {
        url: "http://localhost:5005",
        description: "Local development server",
      },
    ],
    tags: [
      {
        name: "Contact",
        description: "Contact form and inquiry operations",
      },
    ],
  },
  apis: ["./src/docs/contactSwagger.js"],
};

export const swaggerSpec = swaggerJSDoc(swaggerOptions);
