const express = require('express');
const {
  bookParcel,
  getMyParcels,
  cancelParcel,
  advanceParcelStatus,
} = require('../controllers/parcelController');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');
const validateParcel = require('../middleware/validateParcel');

const router = express.Router();

// Customer parcel booking and listing
router.post('/', authGuard, authorize('customer'), validateParcel, bookParcel);
router.get('/my', authGuard, authorize('customer'), getMyParcels);

// Owner-only cancellation
router.patch('/:id/cancel', authGuard, authorize('customer'), cancelParcel);

// Agent-only status progression
router.patch('/:id/status', authGuard, authorize('agent'), advanceParcelStatus);

module.exports = router;
