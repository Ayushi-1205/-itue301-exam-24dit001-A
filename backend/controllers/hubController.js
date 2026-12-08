const { hubs } = require('../config/store');

// GET /api/v1/hubs (Public - list all delivery hubs)
function getHubs(req, res) {
  return res.status(200).json({
    success: true,
    hubs,
  });
}

// PATCH /api/v1/hubs/:id (Agent only - toggle hub isOperational flag)
function toggleHubOperational(req, res) {
  const hub = hubs.find((item) => item._id === req.params.id);

  if (!hub) {
    return res.status(404).json({
      success: false,
      message: 'Hub not found.',
    });
  }

  hub.isOperational = !hub.isOperational;

  return res.status(200).json({
    success: true,
    hub,
  });
}

module.exports = {
  getHubs,
  toggleHubOperational,
};
