const express = require('express');
const { getHubs, toggleHubOperational } = require('../controllers/hubController');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');

const router = express.Router();

// Public hub listing
router.get('/', getHubs);

// Agent-only hub operational status toggle
router.patch('/:id', authGuard, authorize('agent'), toggleHubOperational);

module.exports = router;
