import express from "express";
import * as contactController from "../controllers/contactController.js";

const router = express.Router();

/**
 * CREATE CONTACT INQUIRY
 * (called by API Gateway)
 */
router.post("/", contactController.createContact);

/**
 * READ OPERATIONS (specific first!)
 */
router.get("/user/:userId", contactController.getContactsByUser);
router.get("/:id", contactController.getContactById);
router.get("/", contactController.getContacts);

/**
 * UPDATE OPERATIONS
 */
router.patch("/:id/status", contactController.updateContactStatus);
router.post("/:id/respond", contactController.respondToContact);

/**
 * DELETE OPERATION
 */
router.delete("/:id", contactController.deleteContact);

export default router;
