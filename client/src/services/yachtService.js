import api from "./api";

export const yachtService = {
  // Get all yachts (public endpoint) - all instances
  getAllYachts: async (params = {}) => {
    const response = await api.get("/yachts", { params });
    return response.data;
  },

  // Get yacht models (one per modelName) - for listings/homepage
  getYachtModels: async () => {
    const response = await api.get("/yachts/models");
    return response.data;
  },

  // Get all variants of a specific model
  getYachtsByModel: async (modelName) => {
    const response = await api.get(`/yachts/model/${encodeURIComponent(modelName)}`);
    return response.data;
  },

  // Get availability stats for a model
  getModelAvailability: async (modelName, date) => {
    const params = date ? { date: date.toISOString() } : {};
    const response = await api.get(`/yachts/model/${encodeURIComponent(modelName)}/availability`, { params });
    return response.data;
  },

  // Get yacht by ID (public endpoint)
  getYachtById: async (id) => {
    const response = await api.get(`/yachts/${id}`);
    return response.data;
  },

  // Create yacht model (first yacht of a kind) - admin only
  createYachtModel: async (yachtData) => {
    const formData = new FormData();

    // Add text fields
    formData.append("name", yachtData.name);
    formData.append("modelName", yachtData.modelName || yachtData.name);
    formData.append("description", yachtData.description || "");
    formData.append("price", yachtData.price);
    formData.append("capacity", yachtData.capacity);
    formData.append("location", yachtData.location);
    formData.append("type", yachtData.type || "MOTOR");
    formData.append("status", yachtData.status || "AVAILABLE");
    formData.append("isMainModel", "true");

    // Add image if provided (File object)
    if (yachtData.image && yachtData.image instanceof File) {
      formData.append("image", yachtData.image);
    }
    // Or use imageUrl if provided (already uploaded URL)
    if (yachtData.imageUrl && !yachtData.image) {
      formData.append("imageUrl", yachtData.imageUrl);
    }

    const response = await api.post("/yachts/models", formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });
    return response.data;
  },

  // Create yacht variant (additional yacht of existing model) - admin only
  createYachtVariant: async (yachtData) => {
    const formData = new FormData();

    // Add text fields
    formData.append("name", yachtData.name);
    formData.append("modelName", yachtData.modelName);
    formData.append("description", yachtData.description || "");
    formData.append("price", yachtData.price);
    formData.append("capacity", yachtData.capacity);
    formData.append("location", yachtData.location);
    formData.append("type", yachtData.type || "MOTOR");
    formData.append("status", yachtData.status || "AVAILABLE");
    formData.append("isMainModel", "false");

    // Add image if provided (File object)
    if (yachtData.image && yachtData.image instanceof File) {
      formData.append("image", yachtData.image);
    }
    // Or use imageUrl if provided (already uploaded URL)
    if (yachtData.imageUrl && !yachtData.image) {
      formData.append("imageUrl", yachtData.imageUrl);
    }

    const response = await api.post("/yachts/variants", formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });
    return response.data;
  },

  // Create yacht (generic - determines if model or variant) - admin only
  createYacht: async (yachtData) => {
    const formData = new FormData();

    // Add text fields
    formData.append("name", yachtData.name);
    formData.append("modelName", yachtData.modelName || yachtData.name);
    formData.append("description", yachtData.description || "");
    formData.append("price", yachtData.price);
    formData.append("capacity", yachtData.capacity);
    formData.append("location", yachtData.location);
    formData.append("type", yachtData.type || "MOTOR");
    formData.append("status", yachtData.status || "AVAILABLE");

    // Add image if provided (File object)
    if (yachtData.image && yachtData.image instanceof File) {
      formData.append("image", yachtData.image);
    }
    // Or use imageUrl if provided (already uploaded URL)
    if (yachtData.imageUrl && !yachtData.image) {
      formData.append("imageUrl", yachtData.imageUrl);
    }

    const response = await api.post("/yachts", formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });
    return response.data;
  },

  // Update yacht (admin only)
  updateYacht: async (id, yachtData) => {
    const formData = new FormData();

    // If there's an image File, we send FormData, otherwise send JSON
    const hasImageFile = yachtData.image && yachtData.image instanceof File;

    if (hasImageFile) {
      // Send as FormData if there's an image file
      Object.keys(yachtData).forEach((key) => {
        if (yachtData[key] !== null && yachtData[key] !== undefined) {
          if (key === "features" && Array.isArray(yachtData[key])) {
            formData.append(key, yachtData[key].join(","));
          } else if (key === "image" && yachtData[key] instanceof File) {
            // Only append image if it's a File
            formData.append("image", yachtData[key]);
          } else if (key !== "image") {
            // Append all other fields except 'image' (unless it's a File, handled above)
            formData.append(key, yachtData[key]);
          }
        }
      });

      const response = await api.put(`/yachts/${id}`, formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });
      return response.data;
    } else {
      // Send as JSON if no image file (just regular updates)
      // Remove 'image' key if it's not a File
      const jsonData = { ...yachtData };
      if (jsonData.image && !(jsonData.image instanceof File)) {
        delete jsonData.image;
      }

      const response = await api.put(`/yachts/${id}`, jsonData);
      return response.data;
    }
  },

  // Update yacht status (admin only)
  updateYachtStatus: async (id, status) => {
    const response = await api.patch(`/yachts/${id}/status`, { status });
    return response.data;
  },

  // Delete yacht (admin only)
  deleteYacht: async (id) => {
    const response = await api.delete(`/yachts/${id}`);
    return response.data;
  },

  // Delete entire yacht model (all variants) - admin only
  deleteYachtModel: async (modelName) => {
    const response = await api.delete(`/yachts/model/${encodeURIComponent(modelName)}`);
    return response.data;
  },
};
