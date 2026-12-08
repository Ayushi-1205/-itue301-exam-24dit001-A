const Hub = require('../models/Hub');
const { cache, HUBS_CACHE_KEY } = require('../config/cache');

// GET /api/v1/hubs (Public - cached for 60s via node-cache)
async function getHubs(req, res, next) {
  try {
    const cachedHubs = cache.get(HUBS_CACHE_KEY);

    if (cachedHubs !== undefined) {
      res.set('X-Cache', 'HIT');
      return res.status(200).json({
        success: true,
        hubs: cachedHubs,
      });
    }

    const hubs = await Hub.find().sort({ name: 1 }).lean();
    cache.set(HUBS_CACHE_KEY, hubs, 60);

    res.set('X-Cache', 'MISS');
    return res.status(200).json({
      success: true,
      hubs,
    });
  } catch (error) {
    next(error);
  }
}

// PATCH /api/v1/hubs/:id (Agent only - toggle hub isOperational and invalidate cache)
async function toggleHubOperational(req, res, next) {
  try {
    const hub = await Hub.findById(req.params.id);

    if (!hub) {
      return res.status(404).json({
        success: false,
        message: 'Hub not found.',
      });
    }

    hub.isOperational = !hub.isOperational;
    await hub.save();

    // Invalidate hubs cache so next GET fetches fresh data from MongoDB
    cache.del(HUBS_CACHE_KEY);

    return res.status(200).json({
      success: true,
      hub,
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  getHubs,
  toggleHubOperational,
};
