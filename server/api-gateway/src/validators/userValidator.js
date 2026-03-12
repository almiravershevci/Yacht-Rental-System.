export const validateUpdateMe = (body) => {
  // 🚫 Prevent privilege escalation
  if ("role" in body || "status" in body) {
    throw new Error("Forbidden field update");
  }

  const allowedFields = ["firstName", "lastName", "phone", "address"];

  const hasAtLeastOneAllowedField = allowedFields.some(
    (field) => field in body
  );

  if (!hasAtLeastOneAllowedField) {
    throw new Error("At least one valid field must be provided");
  }
};

export const validateUpdateRole = ({ role }) => {
  if (!role) {
    throw new Error("Role is required");
  }

  const allowedRoles = ["USER", "ADMIN"];
  if (!allowedRoles.includes(role)) {
    throw new Error("Invalid role value");
  }
};
