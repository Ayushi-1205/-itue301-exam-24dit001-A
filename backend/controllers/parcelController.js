const crypto = require('crypto');
const Customer = require('../models/Customer');
const Hub = require('../models/Hub');
const Parcel = require('../models/Parcel');
const parcelEvents = require('../events/parcelEvents');
const { calculateParcelCharge } = require('../config/store');

const PARCEL_STATUS_FLOW = [
  'booked',
  'in-transit',
  'out-for-delivery',
  'delivered',
];

// Generate a unique tracking ID in the format SP-XXXXXXXX
function generateTrackingId() {
  const randomCode = crypto.randomBytes(4).toString('hex').toUpperCase();
  return `SP-${randomCode}`;
}

// POST /api/v1/parcels (Customer only - book a parcel in MongoDB)
async function bookParcel(req, res, next) {
  try {
    const { originHub, destinationCity, weightKg, serviceType } = req.body;

    // 1. Fetch origin hub and logged-in customer's email
    const [hub, customer] = await Promise.all([
      Hub.findById(originHub),
      Customer.findById(req.user.id).select('email'),
    ]);

    if (!hub) {
      return res.status(404).json({
        success: false,
        message: 'Origin hub not found.',
      });
    }

    // 2. Check that origin hub is operational
    if (!hub.isOperational) {
      return res.status(400).json({
        success: false,
        message: 'Selected origin hub is currently not operational.',
      });
    }

    // 3. Calculate authoritative charge strictly on the server (ignore client charge)
    const charge = calculateParcelCharge(weightKg, serviceType);
    const trackingId = generateTrackingId();

    const parcel = await Parcel.create({
      trackingId,
      customerId: req.user.id,
      originHub: hub._id,
      destinationCity: destinationCity.trim(),
      weightKg,
      serviceType,
      charge,
      status: 'booked',
    });

    // 4. Emit parcel-booked asynchronously without delaying HTTP 201 response
    parcelEvents.emit('parcel-booked', {
      trackingId: parcel.trackingId,
      destinationCity: parcel.destinationCity,
      customerEmail: customer ? customer.email : '',
    });

    return res.status(201).json({
      success: true,
      parcel,
    });
  } catch (error) {
    next(error);
  }
}

// GET /api/v1/parcels/my (Customer only - newest first with populated originHub)
async function getMyParcels(req, res, next) {
  try {
    const parcels = await Parcel.find({ customerId: req.user.id })
      .sort({ createdAt: -1 })
      .populate('originHub', 'name city');

    return res.status(200).json({
      success: true,
      parcels,
    });
  } catch (error) {
    next(error);
  }
}

// PATCH /api/v1/parcels/:id/cancel (Owner customer only - only booked parcels)
async function cancelParcel(req, res, next) {
  try {
    const parcel = await Parcel.findById(req.params.id);

    if (!parcel) {
      return res.status(404).json({
        success: false,
        message: 'Parcel not found.',
      });
    }

    // Ownership check
    if (parcel.customerId.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Access denied: you can only cancel your own parcels.',
      });
    }

    if (parcel.status !== 'booked') {
      return res.status(400).json({
        success: false,
        message: 'Only parcels with status "booked" can be cancelled.',
      });
    }

    parcel.status = 'cancelled';
    await parcel.save();

    return res.status(200).json({
      success: true,
      parcel,
    });
  } catch (error) {
    next(error);
  }
}

// PATCH /api/v1/parcels/:id/status (Agent only - forward exactly one step)
async function advanceParcelStatus(req, res, next) {
  try {
    const parcel = await Parcel.findById(req.params.id);

    if (!parcel) {
      return res.status(404).json({
        success: false,
        message: 'Parcel not found.',
      });
    }

    const currentIndex = PARCEL_STATUS_FLOW.indexOf(parcel.status);

    if (currentIndex === -1 || currentIndex === PARCEL_STATUS_FLOW.length - 1) {
      return res.status(400).json({
        success: false,
        message: `Parcel with status "${parcel.status}" cannot be moved forward.`,
      });
    }

    const nextStatus = PARCEL_STATUS_FLOW[currentIndex + 1];

    // If client explicitly specifies a target status, enforce exact next step (reject skips/backward moves)
    if (req.body && req.body.status !== undefined && req.body.status !== nextStatus) {
      return res.status(400).json({
        success: false,
        message: `Invalid status transition from "${parcel.status}" to "${req.body.status}". Next allowed status is "${nextStatus}".`,
      });
    }

    parcel.status = nextStatus;
    await parcel.save();

    return res.status(200).json({
      success: true,
      parcel,
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  bookParcel,
  getMyParcels,
  cancelParcel,
  advanceParcelStatus,
};
