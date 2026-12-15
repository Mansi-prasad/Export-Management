import api from "./api";

// Get all leads
export const fetchLeads = async (params = {}) => {
  const response = await api.get("/leads", { params });
  return response.data;
};

// Get a single lead
export const fetchLeadById = async (id) => {
  const response = await api.get(`/leads/${id}`);
  return response.data;
};

// Create a lead
export const createLead = async (leadData) => {
  const response = await api.post("/leads", leadData);
  return response.data;
};

// Update a lead
export const updateLead = async (id, leadData) => {
  const response = await api.put(`/leads/${id}`, leadData);
  return response.data;
};

// Delete a lead
export const deleteLead = async (id) => {
  const response = await api.delete(`/leads/${id}`);
  return response.data;
};

export const importLeadsFromCSV = async (file) => {
  const formData = new FormData();
  formData.append("file", file);

  const response = await api.post("/leads/import", formData);

  return response.data;
};

// Fetch leads for the Email Validation page
export const fetchLeadsForValidation = async () => {
  const response = await api.get("/leads", {
    params: {
      page: 1,
      limit: 1000,
    },
  });

  return response.data;
};

// Validate pending email addresses
export const validatePendingEmails = async () => {
  const response = await api.post("/email-validation/validate");
  return response.data;
};

export const classifyBulkLeads = async (limit = 10) => {
  const response = await api.post("/ai-classification/bulk", {
    limit,
  });

  return response.data;
};

export const classifySingleLead = async (leadId) => {
  const response = await api.post(`/ai-classification/${leadId}`);

  return response.data;
};

// Fetch leads for campaign recipient selection
export const fetchCampaignLeads = async () => {
  const response = await api.get("/leads", {
    params: { page: 1, limit: 1000 },
  });

  return response.data;
};

// Email Templates
export const fetchEmailTemplates = async () => {
  const response = await api.get("/email-templates");
  return response.data;
};

export const createEmailTemplate = async (data) => {
  const response = await api.post("/email-templates", data);
  return response.data;
};

export const updateEmailTemplate = async (id, data) => {
  const response = await api.put(`/email-templates/${id}`, data);
  return response.data;
};

export const deleteEmailTemplate = async (id) => {
  const response = await api.delete(`/email-templates/${id}`);
  return response.data;
};

// Campaigns
export const fetchCampaigns = async () => {
  const response = await api.get("/campaigns");
  return response.data;
};

export const createEmailCampaign = async (formData) => {
  const response = await api.post("/campaigns", formData);
  return response.data;
};

export const sendEmailCampaign = async (id) => {
  const response = await api.post(`/campaigns/${id}/send`);
  return response.data;
};

// Email History
export const fetchEmailHistory = async (params = {}) => {
  const response = await api.get("/campaigns/history", { params });
  return response.data;
};
