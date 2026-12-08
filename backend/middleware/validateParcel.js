const ALLOWED_SERVICE_TYPES = ['standard', 'express'];

// Validates POST /api/v1/parcels request body before controller/database logic
function validateParcel(req, res, next) {
  const { destinationCity, weightKg, serviceType } = req.body || {};

  if (typeof destinationCity !== 'string' || destinationCity.trim().length === 0) {
    return res.status(400).json({
      success: false,
      message: 'destinationCity is required and must not be empty.',
    });
  }

  if (typeof weightKg !== 'number' || Number.isNaN(weightKg) || weightKg <= 0) {
    return res.status(400).json({
      success: false,
      message: 'weightKg must be a valid positive number.',
    });
  }

  if (!ALLOWED_SERVICE_TYPES.includes(serviceType)) {
    return res.status(400).json({
      success: false,
      message: 'serviceType must be either "standard" or "express".',
    });
  }

  next();
}

module.exports = validateParcel;
