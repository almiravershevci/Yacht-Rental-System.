import axios from "axios";

const client = axios.create({
  baseURL: process.env.YACHT_SERVICE_URL || "http://yacht-service:3003/api/v1/yachts",
  headers: {
    "x-internal-secret": process.env.INTERNAL_SERVICE_SECRET,
  },
  timeout: 5000,
});

export const getAllYachts = async (query) => {
  const res = await client.get("/", { params: query });
  return res.data;
};

// Get yacht models (one per modelName) - for listings/homepage
export const getYachtModels = async () => {
  const res = await client.get("/models");
  return res.data;
};

// Get all variants of a specific model
export const getYachtsByModel = async (modelName) => {
  const res = await client.get(`/model/${encodeURIComponent(modelName)}`);
  return res.data;
};

// Get availability stats for a model
export const getModelAvailability = async (modelName, date) => {
  const params = date ? { date: date.toISOString() } : {};
  const res = await client.get(`/model/${encodeURIComponent(modelName)}/availability`, { params });
  return res.data;
};

export const getYachtById = async (id) => {
  const res = await client.get(`/${id}`);
  return res.data;
};

export const createYacht = async (data) => {
  const res = await client.post("/", data);
  return res.data;
};

// Create yacht model (first yacht of a kind)
export const createYachtModel = async (data) => {
  const res = await client.post("/models", data);
  return res.data;
};

// Create yacht variant (additional yacht of existing model)
export const createYachtVariant = async (data) => {
  const res = await client.post("/variants", data);
  return res.data;
};

export const updateYacht = async (id, data) => {
  const res = await client.put(`/${id}`, data);
  return res.data;
};

export const updateYachtStatus = async (id, status) => {
  const res = await client.patch(`/${id}/status`, { status });
  return res.data;
};

export const deleteYacht = async (id) => {
  const res = await client.delete(`/${id}`);
  return res.data;
};

// Delete entire model (all variants)
export const deleteYachtModel = async (modelName) => {
  const res = await client.delete(`/model/${encodeURIComponent(modelName)}`);
  return res.data;
};
