// Colour map for parcel status pill badges as required by Task 1
const STATUS_COLORS = {
  booked: '#2563eb',             // blue
  'in-transit': '#ea580c',       // orange
  'out-for-delivery': '#7c3aed', // purple
  delivered: '#16a34a',          // green
  cancelled: '#6b7280',          // grey
};

// Presentational component: displays parcel details without making API calls
function ParcelCard({
  trackingId,
  destinationCity,
  weightKg,
  serviceType,
  status,
  charge,
  onCancel,
}) {
  const badgeColor = STATUS_COLORS[status] || '#6b7280';

  const handleCancelClick = () => {
    if (onCancel) {
      onCancel(trackingId);
    }
  };

  return (
    <div className="parcel-card">
      <div className="parcel-card-header">
        <span className="tracking-id">{trackingId}</span>

        <div className="badge-group">
          {/* Show EXPRESS tag only when serviceType is express */}
          {serviceType === 'express' && (
            <span className="express-tag">EXPRESS</span>
          )}

          {/* Status pill badge coloured using STATUS_COLORS map */}
          <span
            className="status-badge"
            style={{ backgroundColor: badgeColor }}
          >
            {status}
          </span>
        </div>
      </div>

      <div className="parcel-card-body">
        <div className="parcel-detail">
          <span className="detail-label">Destination</span>
          <span className="detail-value">{destinationCity}</span>
        </div>
        <div className="parcel-detail">
          <span className="detail-label">Weight</span>
          <span className="detail-value">{weightKg} kg</span>
        </div>
        <div className="parcel-detail">
          <span className="detail-label">Service</span>
          <span className="detail-value capitalize">{serviceType}</span>
        </div>
        <div className="parcel-detail">
          <span className="detail-label">Charge</span>
          <span className="detail-value">₹{charge}</span>
        </div>
      </div>

      {/* Show Cancel button only when parcel status is 'booked' */}
      {status === 'booked' && (
        <div className="parcel-card-actions">
          <button
            type="button"
            className="btn btn-danger"
            onClick={handleCancelClick}
          >
            Cancel
          </button>
        </div>
      )}
    </div>
  );
}

export default ParcelCard;
