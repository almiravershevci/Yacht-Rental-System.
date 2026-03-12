import * as contactService from "../services/contactService.js";
import {
  validateCreateContact,
  validateUpdateContactStatus,
  validateRespondToContact,
} from "../validators/contactValidator.js";
import { logAudit } from "../middleware/auditLog.js";
import { PERMISSIONS } from "../constants/permissions.js";

/* ================= USER ================= */

export const createContact = async (req, res, next) => {
  try {
    // Transform frontend data to match validator/database schema
    // Frontend sends: firstName, lastName, email, phone, message
    // Backend expects: name, email, subject, message
    
    const firstName = (req.body.firstName || '').trim();
    const lastName = (req.body.lastName || '').trim();
    const name = req.body.name?.trim() || (firstName && lastName ? `${firstName} ${lastName}`.trim() : null) || 'Guest';
    const email = (req.body.email || '').trim();
    const message = (req.body.message || '').trim();
    
    // Generate subject from message (first 50 chars) or use provided subject
    let subject = req.body.subject?.trim();
    if (!subject && message) {
      subject = message.length > 50 ? `${message.substring(0, 50).trim()}...` : message.trim();
    }
    if (!subject) {
      subject = 'General Inquiry'; // Fallback
    }

    // Validate the transformed data
    validateCreateContact({ name, firstName, lastName, email, subject, message });

    // Prepare data for contact service (only fields in schema: name, email, subject, message)
    // Note: userId is passed separately as first parameter, not in data object
    const dataForService = {
      name,
      email,
      subject,
      message,
    };

    const userId = req.user?.id || null;
    const contact = await contactService.createContact(userId, dataForService);

    logAudit("CREATE", "Contact", {}, contact);

    res.status(201).json({
      message: "Contact inquiry submitted successfully",
      contact,
    });
  } catch (err) {
    next(err);
  }
};

export const getMyContacts = async (req, res, next) => {
  try {
    const contacts = await contactService.getMyContacts(req.user.id);
    res.status(200).json(contacts);
  } catch (err) {
    next(err);
  }
};

export const getContactById = async (req, res, next) => {
  try {
    const contact = await contactService.getContactById(req.params.id);

    if (!contact) {
      return res.status(404).json({
        error: "Contact inquiry not found",
      });
    }

    // Check if user has permission to read all contacts, or if it's their own contact
    const hasReadAll = req.user.permissions?.includes(PERMISSIONS.CONTACT_READ_ALL);
    const isOwnContact = contact.userId === req.user.id;

    if (!hasReadAll && !isOwnContact) {
      return res.status(403).json({
        error: "You can only view your own contact inquiries",
      });
    }

    res.status(200).json(contact);
  } catch (err) {
    next(err);
  }
};

/* ================= ADMIN ================= */

export const getAllContacts = async (req, res, next) => {
  try {
    const contacts = await contactService.getAllContacts();
    res.status(200).json(contacts);
  } catch (err) {
    next(err);
  }
};

export const updateContactStatus = async (req, res, next) => {
  try {
    validateUpdateContactStatus(req.body);

    const contact = await contactService.updateContactStatus(
      req.params.id,
      req.body.status,
      req.body.response,
      req.body.respondedBy || req.user.id
    );

    logAudit("UPDATE", "Contact", {}, contact);

    res.status(200).json({
      message: "Contact status updated successfully",
      contact,
    });
  } catch (err) {
    next(err);
  }
};

export const respondToContact = async (req, res, next) => {
  try {
    validateRespondToContact(req.body);

    const contact = await contactService.respondToContact(
      req.params.id,
      req.body.response,
      req.body.respondedBy || req.user.id
    );

    logAudit("RESPOND", "Contact", {}, contact);

    res.status(200).json({
      message: "Response sent successfully",
      contact,
    });
  } catch (err) {
    next(err);
  }
};

export const deleteContact = async (req, res, next) => {
  try {
    await contactService.deleteContact(req.params.id);

    logAudit("DELETE", "Contact", { id: req.params.id }, {});

    res.status(200).json({
      message: "Contact inquiry deleted successfully",
    });
  } catch (err) {
    next(err);
  }
};
