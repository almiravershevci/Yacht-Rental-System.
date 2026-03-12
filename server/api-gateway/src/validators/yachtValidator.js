export const validateCreateYacht = ({
  name,
  capacity,
  price,
  type,
  location,
}) => {
  if (!name || !capacity || !price || !location) {
    throw new Error("Missing required yacht fields: name, capacity, price, location");
  }
  
  // Type is required but we'll default it if not provided
  const validTypes = ["SAILING", "MOTOR", "LUXURY", "CATAMARAN"];
  if (type && !validTypes.includes(type)) {
    throw new Error(`Invalid yacht type. Must be one of: ${validTypes.join(", ")}`);
  }
};

export const validateUpdateYacht = (data) => {
  if (!data || Object.keys(data).length === 0) {
    throw new Error("At least one field must be provided");
  }
};

export const validateUpdateYachtStatus = ({ status }) => {
  if (!status) {
    throw new Error("Status is required");
  }

  const allowed = ["AVAILABLE", "RENTED", "MAINTENANCE"];
  if (!allowed.includes(status)) {
    throw new Error("Invalid yacht status");
  }
};
