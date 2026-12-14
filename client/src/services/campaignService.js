import api from "./api";

export const fetchCampaigns = async () =>
  (await api.get("/campaigns")).data;

export const createCampaign = async (campaign) =>
  (await api.post("/campaigns", campaign)).data;

export const deleteCampaign = async (id) =>
  (await api.delete(`/campaigns/${id}`)).data;
