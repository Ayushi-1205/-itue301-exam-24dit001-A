const bcrypt = require('bcrypt');

// Temporary in-memory data store for Task 3 (will be replaced by MongoDB/Mongoose in Task 4)
const users = [];
const hubs = [];
const parcels = [];

// Reads JWT_SECRET from environment variables with a development-only fallback
function getJwtSecret() {
  return process.env.JWT_SECRET || 'swiftparcel-dev-secret-change-in-env';
}

// Seeds initial hubs and one controlled agent account for testing
function seedInitialData() {
  if (hubs.length === 0) {
    hubs.push(
      { _id: 'hub-1', name: 'Ahmedabad Hub', city: 'Ahmedabad', isOperational: true },
      { _id: 'hub-2', name: 'Mumbai Central Hub', city: 'Mumbai', isOperational: true },
      { _id: 'hub-3', name: 'Delhi North Hub', city: 'Delhi', isOperational: true },
      { _id: 'hub-4', name: 'Bengaluru South Hub', city: 'Bengaluru', isOperational: false }
    );
  }

  const existingAgent = users.find((user) => user.role === 'agent');
  if (!existingAgent) {
    const agentPassword = process.env.DEV_AGENT_PASSWORD || 'Agent@123';
    const passwordHash = bcrypt.hashSync(agentPassword, 10);

    users.push({
      _id: 'agent-1',
      name: 'Agent Raj',
      email: 'agent@swiftparcel.com',
      passwordHash,
      role: 'agent',
      createdAt: new Date().toISOString(),
    });
  }
}

// Server-side authoritative parcel charge calculation
// Base charge = 50 + (20 * weightKg); Express = Base * 1.5; rounded to nearest rupee
function calculateParcelCharge(weightKg, serviceType) {
  const baseCharge = 50 + 20 * weightKg;
  const finalCharge = serviceType === 'express' ? baseCharge * 1.5 : baseCharge;
  return Math.round(finalCharge);
}

module.exports = {
  users,
  hubs,
  parcels,
  getJwtSecret,
  seedInitialData,
  calculateParcelCharge,
};
