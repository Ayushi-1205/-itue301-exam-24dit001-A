const ALLOWED_SERVICE_TYPES = ['standard', 'express'];

// Validates POST /api/v1/parcels request body before database logic
function validateParcel(req, res, next) {
  const { originHub, destinationCity, weightKg, serviceType } = req.body || {};

  if (typeof originHub !== 'string' || originHub.trim().length === 0) {
    return res.status(400).json({
      success: false,
      message: 'originHub is required and must not be empty.',
    });
  }

  if (typeof destinationCity !== 'string' || destinationCity.trim().length === 0) {
    return res.status(400).json({
      success: false,
      message: 'destinationCity is required and must not be empty.',
    });
  }

  if (typeof weightKg !== 'number' || Number.isNaN(weightKg)) {
    return res.status(400).json({
      success: false,
      message: 'weightKg must be a valid number.',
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
