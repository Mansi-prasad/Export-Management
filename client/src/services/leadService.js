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