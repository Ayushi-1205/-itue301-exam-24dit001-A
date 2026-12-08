const Hub = require('../models/Hub');

// GET /api/v1/hubs (Public - list all delivery hubs from MongoDB)
async function getHubs(req, res, next) {
  try {
    const hubs = await Hub.find().sort({ name: 1 });
    return res.status(200).json({
      success: true,
      hubs,
    });
  } catch (error) {
    next(error);
  }
}

// PATCH /api/v1/hubs/:id (Agent only - toggle hub isOperational flag)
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
