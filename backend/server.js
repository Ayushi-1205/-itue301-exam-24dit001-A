const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');

// Load environment variables from .env before reading config
dotenv.config();

const { seedInitialData } = require('./config/store');
const requestLogger = require('./middleware/requestLogger');
const notFoundHandler = require('./middleware/notFoundHandler');
const errorHandler = require('./middleware/errorHandler');
const authRoutes = require('./routes/authRoutes');
const hubRoutes = require('./routes/hubRoutes');
const parcelRoutes = require('./routes/parcelRoutes');

const app = express();
const PORT = process.env.PORT || 5000;

// Seed initial hubs and demo agent account for Task 3 testing
seedInitialData();

// Middleware pipeline in required order:
// 1. Global request logger
app.use(requestLogger);

// CORS for Vite frontend communication
app.use(cors());

// 2. JSON body parser
app.use(express.json());

// 3. API v1 Routers
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/hubs', hubRoutes);
app.use('/api/v1/parcels', parcelRoutes);

// 4. 404 handler for unknown routes
app.use(notFoundHandler);

// 5. Global error handler (registered last)
app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`SwiftParcel backend server running on http://localhost:${PORT}`);
});
