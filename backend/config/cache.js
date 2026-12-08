const NodeCache = require('node-cache');

// Shared in-memory cache instance with 60-second default TTL
const cache = new NodeCache({ stdTTL: 60 });

// Cache key for the full hubs list
const HUBS_CACHE_KEY = 'hubs:all';

module.exports = {
  cache,
  HUBS_CACHE_KEY,
};
