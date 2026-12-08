// Shared helper functions for JWT configuration and server-side parcel charge rules

// Reads JWT_SECRET from environment variables with a development-only fallback
function getJwtSecret() {
  return process.env.JWT_SECRET || 'swiftparcel-dev-secret-change-in-env';
}

// Server-side authoritative parcel charge calculation
// Base charge = 50 + (20 * weightKg); Express = Base * 1.5; rounded to nearest rupee
function calculateParcelCharge(weightKg, serviceType) {
  const baseCharge = 50 + 20 * weightKg;
  const finalCharge = serviceType === 'express' ? baseCharge * 1.5 : baseCharge;
  return Math.round(finalCharge);
}

module.exports = {
  getJwtSecret,
  calculateParcelCharge,
};
