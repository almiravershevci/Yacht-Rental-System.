/**
 * CREATE CONTACT
 * Accepts either: name OR firstName+lastName
 * Subject is optional (will be auto-generated if not provided)
 */
export const validateCreateContact = ({ name, firstName, lastName, email, subject, message }) => {
  // Validate name (either name or firstName+lastName)
  const fullName = name?.trim() || (firstName?.trim() && lastName?.trim() ? `${firstName.trim()} ${lastName.trim()}`.trim() : null);
  if (!fullName || fullName.length < 2) {
    throw new Error("Name must be provided and at least 2 characters long");
  }

  // Validate email
  if (!email || typeof email !== "string" || !email.trim()) {
    throw new Error("Email is required");
  }
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email.trim())) {
    throw new Error("Invalid email address");
  }

  // Subject is optional (controller will generate one if missing) - only validate if provided
  if (subject !== undefined && subject !== null) {
    if (typeof subject !== "string" || subject.trim().length < 3) {
      throw new Error("Subject must be at least 3 characters long");
    }
  }

  // Validate message
  if (!message || typeof message !== "string" || !message.trim() || message.trim().length < 10) {
    throw new Error("Message must be at least 10 characters long");
  }
};

/**
 * UPDATE CONTACT STATUS
 */
export const validateUpdateContactStatus = ({ status }) => {
  if (!status) {
    throw new Error("Status is required");
  }

  const validStatuses = ["PENDING", "IN_PROGRESS", "RESOLVED", "CLOSED"];
  if (!validStatuses.includes(status)) {
    throw new Error("Invalid contact status");
  }
};

/**
 * RESPOND TO CONTACT
 */
export const validateRespondToContact = ({ response }) => {
  if (!response) {
    throw new Error("Response is required");
  }

  if (typeof response !== "string" || response.trim().length < 5) {
    throw new Error("Response must be at least 5 characters long");
  }
};
