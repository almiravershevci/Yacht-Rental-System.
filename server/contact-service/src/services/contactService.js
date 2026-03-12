import prisma from "../config/prisma.js";

/**
 * CREATE CONTACT INQUIRY
 */
export const createContact = async (data) => {
  const contact = await prisma.contact.create({
    data: {
      userId: data.userId || null,
      name: data.name,
      email: data.email,
      subject: data.subject,
      message: data.message,
      status: "PENDING",
    },
  });

  return contact;
};

/**
 * GET ALL CONTACTS
 */
export const getAllContacts = async () => {
  return prisma.contact.findMany({
    orderBy: { createdAt: "desc" },
  });
};

/**
 * GET CONTACT BY ID
 */
export const getContactById = async (id) => {
  return prisma.contact.findUnique({
    where: { id },
  });
};

/**
 * GET CONTACTS BY USER ID
 */
export const getContactsByUser = async (userId) => {
  return prisma.contact.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
  });
};

/**
 * UPDATE CONTACT STATUS
 */
export const updateContactStatus = async (id, status, response = null, respondedBy = null) => {
  const contact = await prisma.contact.findUnique({
    where: { id },
  });

  if (!contact) {
    throw new Error("CONTACT_NOT_FOUND");
  }

  const validStatuses = ["PENDING", "IN_PROGRESS", "RESOLVED", "CLOSED"];
  if (!validStatuses.includes(status)) {
    throw new Error("INVALID_CONTACT_STATUS");
  }

  const updateData = {
    status,
    updatedAt: new Date(),
  };

  if (response) {
    updateData.response = response;
    updateData.respondedAt = new Date();
    if (respondedBy) {
      updateData.respondedBy = respondedBy;
    }
  }

  return prisma.contact.update({
    where: { id },
    data: updateData,
  });
};

/**
 * RESPOND TO CONTACT
 */
export const respondToContact = async (id, response, respondedBy) => {
  const contact = await prisma.contact.findUnique({
    where: { id },
  });

  if (!contact) {
    throw new Error("CONTACT_NOT_FOUND");
  }

  return prisma.contact.update({
    where: { id },
    data: {
      status: "RESOLVED",
      response,
      respondedAt: new Date(),
      respondedBy,
    },
  });
};

/**
 * DELETE CONTACT
 */
export const deleteContact = async (id) => {
  const contact = await prisma.contact.findUnique({
    where: { id },
  });

  if (!contact) {
    throw new Error("CONTACT_NOT_FOUND");
  }

  return prisma.contact.delete({
    where: { id },
  });
};
