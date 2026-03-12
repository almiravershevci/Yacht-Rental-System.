import axios from "axios";

const CONTACT_SERVICE_URL =
  process.env.CONTACT_SERVICE_URL ||
  "http://contact-service:5005/api/v1/contacts";

const INTERNAL_SECRET = process.env.INTERNAL_SERVICE_SECRET;

const handleError = (error) => {
  if (error.response) {
    // Only log server errors (5xx) to reduce spam - client errors (4xx) are expected
    if (error.response.status >= 500) {
      console.error("[Contact Service Error]", {
        status: error.response.status,
        message: error.response.data?.error || error.response.data?.message,
        path: error.config?.url,
      });
    }

    // Handle different response formats
    const errorMessage =
      error.response.data?.error ||
      error.response.data?.message ||
      "Contact service error";
    const err = new Error(errorMessage);
    err.status = error.response.status;
    throw err;
  }

  // Network error or service unavailable - log these
  console.error("[Contact Service Network Error]", error.message);
  const err = new Error("Contact service unavailable");
  err.status = 503;
  throw err;
};

/* ================= USER ================= */

export const createContact = async (userId, data) => {
  try {
    const res = await axios.post(
      `${CONTACT_SERVICE_URL}`,
      { ...data, userId },
      {
        headers: {
          "x-user-id": userId,
          "x-internal-secret": INTERNAL_SECRET,
        },
      }
    );
    return res.data;
  } catch (err) {
    handleError(err);
  }
};

export const getMyContacts = async (userId) => {
  try {
    const res = await axios.get(`${CONTACT_SERVICE_URL}/user/${userId}`, {
      headers: {
        "x-user-id": userId,
        "x-internal-secret": INTERNAL_SECRET,
      },
    });
    return res.data;
  } catch (err) {
    handleError(err);
  }
};

export const getContactById = async (contactId) => {
  try {
    const res = await axios.get(`${CONTACT_SERVICE_URL}/${contactId}`, {
      headers: {
        "x-internal-secret": INTERNAL_SECRET,
      },
    });
    return res.data;
  } catch (err) {
    handleError(err);
  }
};

/* ================= ADMIN ================= */

export const getAllContacts = async () => {
  try {
    const res = await axios.get(`${CONTACT_SERVICE_URL}`, {
      headers: {
        "x-internal-secret": INTERNAL_SECRET,
      },
    });
    return res.data;
  } catch (err) {
    handleError(err);
  }
};

export const updateContactStatus = async (contactId, status, response = null, respondedBy = null) => {
  try {
    const res = await axios.patch(
      `${CONTACT_SERVICE_URL}/${contactId}/status`,
      { status, response, respondedBy },
      {
        headers: {
          "x-internal-secret": INTERNAL_SECRET,
        },
      }
    );
    return res.data;
  } catch (err) {
    handleError(err);
  }
};

export const respondToContact = async (contactId, response, respondedBy) => {
  try {
    const res = await axios.post(
      `${CONTACT_SERVICE_URL}/${contactId}/respond`,
      { response, respondedBy },
      {
        headers: {
          "x-internal-secret": INTERNAL_SECRET,
        },
      }
    );
    return res.data;
  } catch (err) {
    handleError(err);
  }
};

export const deleteContact = async (contactId) => {
  try {
    const res = await axios.delete(`${CONTACT_SERVICE_URL}/${contactId}`, {
      headers: {
        "x-internal-secret": INTERNAL_SECRET,
      },
    });
    return res.data;
  } catch (err) {
    handleError(err);
  }
};
