const { parcels, calculateParcelCharge } = require('../config/store');

const PARCEL_STATUS_FLOW = [
  'booked',
  'in-transit',
  'out-for-delivery',
  'delivered',
];

// POST /api/v1/parcels (Customer only - book a new parcel)
function bookParcel(req, res) {
  const { originHub, destinationCity, weightKg, serviceType } = req.body;

  // Authoritative charge calculated strictly on the server
  const charge = calculateParcelCharge(weightKg, serviceType);
  const nextNumber = 1000 + parcels.length + 1;

  const newParcel = {
    _id: `parcel-${parcels.length + 1}`,
    trackingId: `SP-${nextNumber}`,
    customerId: req.user.id,
    originHub:
      typeof originHub === 'string' && originHub.trim().length > 0
        ? originHub.trim()
        : 'Main Hub',
    destinationCity: destinationCity.trim(),
    weightKg,
    serviceType,
    status: 'booked',
    charge,
    createdAt: new Date().toISOString(),
  };

  parcels.push(newParcel);

  return res.status(201).json({
    success: true,
    parcel: newParcel,
  });
}

// GET /api/v1/parcels/my (Customer only - list logged-in customer's parcels)
function getMyParcels(req, res) {
  const customerParcels = parcels.filter(
    (parcel) => parcel.customerId === req.user.id
  );

  return res.status(200).json({
    success: true,
    parcels: customerParcels,
  });
}

// PATCH /api/v1/parcels/:id/cancel (Owner customer only - cancel own booked parcel)
function cancelParcel(req, res) {
  const parcel = parcels.find(
    (item) => item._id === req.params.id || item.trackingId === req.params.id
  );

  if (!parcel) {
    return res.status(404).json({
      success: false,
      message: 'Parcel not found.',
    });
  }

  // Ownership check: prevent one customer from cancelling another customer's parcel
  if (parcel.customerId !== req.user.id) {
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

  return res.status(200).json({
    success: true,
    parcel,
  });
}

// PATCH /api/v1/parcels/:id/status (Agent only - advance parcel to next status)
function advanceParcelStatus(req, res) {
  const parcel = parcels.find(
    (item) => item._id === req.params.id || item.trackingId === req.params.id
  );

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
      message: `Parcel with status "${parcel.status}" cannot be moved to a next status.`,
    });
  }

  parcel.status = PARCEL_STATUS_FLOW[currentIndex + 1];

  return res.status(200).json({
    success: true,
    parcel,
  });
}

module.exports = {
  bookParcel,
  getMyParcels,
  cancelParcel,
  advanceParcelStatus,
};
