import * as yachtService from "../services/yachtService.js";
import {
  validateCreateYacht,
  validateUpdateYacht,
  validateUpdateYachtStatus,
} from "../validators/yachtValidator.js";
import { logAudit } from "../middleware/auditLog.js";

/* ================= PUBLIC ================= */

export const getAllYachts = async (req, res, next) => {
  try {
    const yachts = await yachtService.getAllYachts(req.query);
    res.status(200).json(yachts);
  } catch (err) {
    next(err);
  }
};

// Get yacht models (one per modelName) - for listings/homepage
export const getYachtModels = async (req, res, next) => {
  try {
    const models = await yachtService.getYachtModels();
    res.status(200).json(models);
  } catch (err) {
    next(err);
  }
};

// Get all variants of a specific model
export const getYachtsByModel = async (req, res, next) => {
  try {
    const { modelName } = req.params;
    const yachts = await yachtService.getYachtsByModel(decodeURIComponent(modelName));
    res.status(200).json(yachts);
  } catch (err) {
    next(err);
  }
};

// Get availability stats for a model
export const getModelAvailability = async (req, res, next) => {
  try {
    const { modelName } = req.params;
    const date = req.query.date ? new Date(req.query.date) : new Date();
    const availability = await yachtService.getModelAvailability(decodeURIComponent(modelName), date);
    res.status(200).json(availability);
  } catch (err) {
    next(err);
  }
};

export const getYachtById = async (req, res, next) => {
  try {
    const yacht = await yachtService.getYachtById(req.params.id);
    res.status(200).json(yacht);
  } catch (err) {
    next(err);
  }
};

/* ================= ADMIN ================= */

export const createYacht = async (req, res, next) => {
  try {
    // Convert string fields to proper types (multer parses all fields as strings)
    const payload = {
      name: req.body.name,
      description: req.body.description || null,
      price: parseFloat(req.body.price) || 0,
      capacity: parseInt(req.body.capacity) || 0,
      location: req.body.location,
      type:
        req.body.type &&
        ["SAILING", "MOTOR", "LUXURY", "CATAMARAN"].includes(
          req.body.type.toUpperCase()
        )
          ? req.body.type.toUpperCase()
          : "MOTOR", // Default to MOTOR if not provided or invalid
      status: req.body.status || "AVAILABLE",
      imageUrl: req.body.imageUrl || null,
      // Features field is not in schema, but we'll store it in description or ignore it
      // features: req.body.features || null,
    };

    validateCreateYacht(payload);

    const yacht = await yachtService.createYacht(payload);

    logAudit("CREATE", "Yacht", {}, yacht);
    res.status(201).json(yacht);
  } catch (err) {
    next(err);
  }
};

export const updateYacht = async (req, res, next) => {
  try {
    // Build payload - handle both FormData (from multer) and JSON
    const payload = {};

    // Check if this is a multipart/form-data request (has file upload)
    const isMultipart = req.is("multipart/form-data") || req.file;

    if (isMultipart) {
      // Multer parses all fields as strings, convert to proper types
      if (req.body.name !== undefined && req.body.name !== "")
        payload.name = req.body.name;
      if (req.body.description !== undefined && req.body.description !== "")
        payload.description = req.body.description;
      if (req.body.price !== undefined && req.body.price !== "")
        payload.price = parseFloat(req.body.price);
      if (req.body.capacity !== undefined && req.body.capacity !== "")
        payload.capacity = parseInt(req.body.capacity, 10);
      if (req.body.location !== undefined && req.body.location !== "")
        payload.location = req.body.location;
      if (req.body.type !== undefined && req.body.type !== "")
        payload.type = req.body.type;
      if (req.body.status !== undefined && req.body.status !== "")
        payload.status = req.body.status;
      // imageUrl is set by uploadImageToCloud middleware if file was uploaded
      if (req.body.imageUrl !== undefined && req.body.imageUrl !== "")
        payload.imageUrl = req.body.imageUrl;
      if (req.body.features !== undefined && req.body.features !== "")
        payload.features = req.body.features;
    } else {
      // Regular JSON request (no file upload)
      if (req.body.name !== undefined) payload.name = req.body.name;
      if (req.body.description !== undefined)
        payload.description = req.body.description;
      if (req.body.price !== undefined)
        payload.price = parseFloat(req.body.price);
      if (req.body.capacity !== undefined)
        payload.capacity = parseInt(req.body.capacity, 10);
      if (req.body.location !== undefined) payload.location = req.body.location;
      if (req.body.type !== undefined) payload.type = req.body.type;
      if (req.body.status !== undefined) payload.status = req.body.status;
      if (req.body.imageUrl !== undefined) payload.imageUrl = req.body.imageUrl;
      if (req.body.features !== undefined) payload.features = req.body.features;
    }

    validateUpdateYacht(payload);

    const yacht = await yachtService.updateYacht(req.params.id, payload);

    logAudit("UPDATE", "Yacht", payload, yacht);
    res.status(200).json(yacht);
  } catch (err) {
    next(err);
  }
};

export const updateYachtStatus = async (req, res, next) => {
  try {
    validateUpdateYachtStatus(req.body);

    const yacht = await yachtService.updateYachtStatus(
      req.params.id,
      req.body.status
    );

    logAudit("UPDATE", "Yacht Status", { status: req.body.status }, yacht);

    res.status(200).json(yacht);
  } catch (err) {
    next(err);
  }
};

export const deleteYacht = async (req, res, next) => {
  try {
    const result = await yachtService.deleteYacht(req.params.id);

    logAudit("DELETE", "Yacht", { id: req.params.id }, {});
    res.status(200).json(result);
  } catch (err) {
    next(err);
  }
};

// Create yacht model (first yacht of a kind)
export const createYachtModel = async (req, res, next) => {
  try {
    const isMultipart = req.is("multipart/form-data") || req.file;
    const payload = {
      name: req.body.name,
      modelName: req.body.modelName || req.body.name,
      description: req.body.description || null,
      price: isMultipart ? parseFloat(req.body.price) : (req.body.price || 0),
      capacity: isMultipart ? parseInt(req.body.capacity) : (req.body.capacity || 0),
      location: req.body.location,
      type: req.body.type && ["SAILING", "MOTOR", "LUXURY", "CATAMARAN"].includes(req.body.type.toUpperCase())
        ? req.body.type.toUpperCase()
        : "MOTOR",
      status: req.body.status || "AVAILABLE",
      imageUrl: req.body.imageUrl || null,
      isMainModel: true,
    };

    validateCreateYacht(payload);

    const yacht = await yachtService.createYachtModel(payload);
    logAudit("CREATE", "YachtModel", {}, yacht);
    res.status(201).json(yacht);
  } catch (err) {
    next(err);
  }
};

// Create yacht variant (additional yacht of existing model)
export const createYachtVariant = async (req, res, next) => {
  try {
    const isMultipart = req.is("multipart/form-data") || req.file;
    const payload = {
      name: req.body.name,
      modelName: req.body.modelName,
      description: req.body.description || null,
      price: isMultipart ? parseFloat(req.body.price) : (req.body.price || 0),
      capacity: isMultipart ? parseInt(req.body.capacity) : (req.body.capacity || 0),
      location: req.body.location,
      type: req.body.type && ["SAILING", "MOTOR", "LUXURY", "CATAMARAN"].includes(req.body.type.toUpperCase())
        ? req.body.type.toUpperCase()
        : "MOTOR",
      status: req.body.status || "AVAILABLE",
      imageUrl: req.body.imageUrl || null,
      isMainModel: false,
    };

    if (!payload.modelName) {
      return res.status(400).json({ error: "modelName is required for variants" });
    }

    validateCreateYacht(payload);

    const yacht = await yachtService.createYachtVariant(payload);
    logAudit("CREATE", "YachtVariant", {}, yacht);
    res.status(201).json(yacht);
  } catch (err) {
    next(err);
  }
};

// Delete entire model (all variants)
export const deleteYachtModel = async (req, res, next) => {
  try {
    const { modelName } = req.params;
    const result = await yachtService.deleteYachtModel(decodeURIComponent(modelName));
    logAudit("DELETE", "YachtModel", { modelName: decodeURIComponent(modelName) }, {});
    res.status(200).json(result);
  } catch (err) {
    next(err);
  }
};
