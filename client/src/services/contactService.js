import api from './api';

export const contactService = {
  // Create contact message (public, but can be authenticated)
  createContact: async (contactData) => {
    const response = await api.post('/contacts', {
      firstName: contactData.firstName,
      lastName: contactData.lastName,
      email: contactData.email,
      phone: contactData.phone,
      message: contactData.message,
      subject: contactData.subject || 'General Inquiry',
    });
    return response.data;
  },

  // Get user's own contact messages (authenticated user)
  getMyContacts: async () => {
    const response = await api.get('/contacts/me');
    return response.data;
  },

  // Get all contacts (admin only)
  getAllContacts: async () => {
    const response = await api.get('/contacts');
    return response.data;
  },

  // Get contact by ID (admin or owner)
  getContactById: async (contactId) => {
    const response = await api.get(`/contacts/${contactId}`);
    return response.data;
  },

  // Update contact status (admin only)
  updateContactStatus: async (contactId, status) => {
    const response = await api.patch(`/contacts/${contactId}/status`, { status });
    return response.data;
  },

  // Respond to contact (admin only)
  // Backend expects: { response: string }
  // Frontend passes: { message: string, subject: string }
  respondToContact: async (contactId, responseData) => {
    // Extract the message text - could be in 'message' or 'response' field
    const responseText = responseData.message || responseData.response || "";
    
    if (!responseText || !responseText.trim()) {
      throw new Error("Response message cannot be empty");
    }
    
    const response = await api.post(`/contacts/${contactId}/respond`, {
      response: responseText.trim(), // Backend expects 'response' field, not 'message'
    });
    return response.data;
  },

  // Delete contact (admin only)
  deleteContact: async (contactId) => {
    const response = await api.delete(`/contacts/${contactId}`);
    return response.data;
  },
};
