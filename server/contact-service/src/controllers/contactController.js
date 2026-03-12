import * as contactService from "../services/contactService.js";

/**
 * CREATE CONTACT INQUIRY
 */
export const createContact = async (req, res, next) => {
  try {
    const contact = await contactService.createContact(req.body);

    res.status(201).json({
      message: "Contact inquiry submitted successfully",
      contact,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * READ OPERATIONS
 */
export const getContacts = async (req, res, next) => {
  try {
    const contacts = await contactService.getAllContacts();
    res.status(200).json(contacts);
  } catch (err) {
    next(err);
  }
};

export const getContactById = async (req, res, next) => {
  try {
    const contact = await contactService.getContactById(Number(req.params.id));
    if (!contact) return res.status(404).json({ error: "Contact not found" });

    res.status(200).json(contact);
  } catch (err) {
    next(err);
  }
};

export const getContactsByUser = async (req, res, next) => {
  try {
    const contacts = await contactService.getContactsByUser(
      Number(req.params.userId),
    );
    res.status(200).json(contacts);
  } catch (err) {
    next(err);
  }
};

/**
 * UPDATE OPERATIONS
 */
export const updateContactStatus = async (req, res, next) => {
  try {
    const contact = await contactService.updateContactStatus(
      Number(req.params.id),
      req.body.status,
      req.body.response,
      req.body.respondedBy,
    );
    res.status(200).json({
      message: "Contact status updated",
      contact,
    });
  } catch (err) {
    next(err);
  }
};

export const respondToContact = async (req, res, next) => {
  try {
    const contact = await contactService.respondToContact(
      Number(req.params.id),
      req.body.response,
      req.body.respondedBy,
    );
    res.status(200).json({
      message: "Response sent successfully",
      contact,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * DELETE OPERATION
 */
export const deleteContact = async (req, res, next) => {
  try {
    await contactService.deleteContact(Number(req.params.id));
    res.status(200).json({
      message: "Contact inquiry deleted successfully",
    });
  } catch (err) {
    next(err);
  }
};
