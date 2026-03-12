import * as service from "../services/yachtService.js";

// Get all yacht instances (for fleet page/admin)
export const getYachts = async (req, res, next) => {
  try {
    res.json(await service.getAllYachts(req.query));
  } catch (err) {
    next(err);
  }
};

// Get yacht models (one per modelName) - for listings/homepage
export const getYachtModels = async (req, res, next) => {
  try {
    const models = await service.getYachtModels();
    // Enrich each model with availability stats
    const enrichedModels = await Promise.all(
      models.map(async (model) => {
        const availability = await service.getModelAvailability(model.modelName || model.name);
        return {
          ...model,
          availability,
        };
      })
    );
    res.json(enrichedModels);
  } catch (err) {
    next(err);
  }
};

// Get all variants of a specific model
export const getYachtsByModel = async (req, res, next) => {
  try {
    const { modelName } = req.params;
    const yachts = await service.getYachtsByModel(modelName);
    res.json(yachts);
  } catch (err) {
    next(err);
  }
};

// Get availability stats for a model
export const getModelAvailabilityController = async (req, res, next) => {
  try {
    const { modelName } = req.params;
    const date = req.query.date ? new Date(req.query.date) : new Date();
    const availability = await service.getModelAvailability(modelName, date);
    res.json(availability);
  } catch (err) {
    next(err);
  }
};

export const getSingleYacht = async (req, res, next) => {
  try {
    res.json(await service.getYacht(req.params.id));
  } catch (err) {
    next(err);
  }
};

// Create yacht model (first yacht of a kind)
export const createYachtModel = async (req, res, next) => {
  try {
    res.status(201).json(await service.createYachtModel(req.body));
  } catch (err) {
    next(err);
  }
};

// Create yacht variant (additional yacht of existing model)
export const createYachtVariant = async (req, res, next) => {
  try {
    res.status(201).json(await service.createYachtVariant(req.body));
  } catch (err) {
    next(err);
  }
};

// Generic create (determines if model or variant)
export const createYachtController = async (req, res, next) => {
  try {
    res.status(201).json(await service.createYacht(req.body));
  } catch (err) {
    next(err);
  }
};

export const updateYachtController = async (req, res, next) => {
  try {
    res.json(await service.updateYacht(req.params.id, req.body));
  } catch (err) {
    next(err);
  }
};

export const updateYachtStatusController = async (req, res, next) => {
  try {
    const { status } = req.body;
    const yacht = await service.updateYacht(req.params.id, { status });
    res.json(yacht);
  } catch (err) {
    next(err);
  }
};

export const deleteYachtController = async (req, res, next) => {
  try {
    res.json(await service.deleteYacht(req.params.id));
  } catch (err) {
    next(err);
  }
};

// Delete entire model (all variants)
export const deleteYachtModel = async (req, res, next) => {
  try {
    const { modelName } = req.params;
    const result = await service.deleteYachtModel(modelName);
    res.json({ message: `Deleted ${result.count} yacht(s) of model "${modelName}"`, count: result.count });
  } catch (err) {
    next(err);
  }
};
