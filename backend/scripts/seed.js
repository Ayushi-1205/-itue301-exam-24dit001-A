const bcrypt = require('bcrypt');
const dotenv = require('dotenv');
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const Customer = require('../models/Customer');
const Hub = require('../models/Hub');

dotenv.config();

// Initial hubs (at least 3 hubs, with at least 1 having isOperational: false)
const INITIAL_HUBS = [
  {
    name: 'Ahmedabad Hub',
    city: 'Ahmedabad',
    pincode: '380001',
    isOperational: true,
  },
  {
    name: 'Mumbai Central Hub',
    city: 'Mumbai',
    pincode: '400001',
    isOperational: true,
  },
  {
    name: 'Delhi North Hub',
    city: 'Delhi',
    pincode: '110001',
    isOperational: true,
  },
  {
    name: 'Bengaluru South Hub',
    city: 'Bengaluru',
    pincode: '560001',
    isOperational: false,
  },
];

// Idempotent seeding helper: skips records that already exist to prevent duplicates
async function seedDatabase() {
  for (const hubData of INITIAL_HUBS) {
    const existingHub = await Hub.findOne({ name: hubData.name });
    if (!existingHub) {
      await Hub.create(hubData);
      console.log(`Seeded hub: ${hubData.name}`);
    }
  }

  // Seed one controlled agent account for testing agent-only routes
  const agentEmail = 'agent@swiftparcel.com';
  const existingAgent = await Customer.findOne({ email: agentEmail });
  if (!existingAgent) {
    const agentPassword = process.env.DEV_AGENT_PASSWORD || 'Agent@123';
    const hashedPassword = await bcrypt.hash(agentPassword, 10);

    await Customer.create({
      name: 'Agent Raj',
      email: agentEmail,
      password: hashedPassword,
      phone: '9876543210',
      role: 'agent',
    });
    console.log(`Seeded agent account: ${agentEmail}`);
  }
}

// Run standalone when invoked directly via `npm run seed`
if (require.main === module) {
  connectDB()
    .then(() => seedDatabase())
    .then(() => {
      console.log('Database seeding completed.');
      return mongoose.connection.close();
    })
    .catch((error) => {
      console.error('Seeding failed:', error.message);
      process.exit(1);
    });
}

module.exports = {
  seedDatabase,
};
