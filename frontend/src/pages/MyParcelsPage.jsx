import { useState } from 'react';
import ParcelCard from '../components/ParcelCard';

// Static sample parcels used only in Task 1 to preview ParcelCard states without API calls
const SAMPLE_PARCELS = [
  {
    trackingId: 'SP-1001',
    destinationCity: 'Mumbai',
    weightKg: 2,
    serviceType: 'standard',
    status: 'booked',
    charge: 90,
  },
  {
    trackingId: 'SP-1002',
    destinationCity: 'Delhi',
    weightKg: 2,
    serviceType: 'express',
    status: 'in-transit',
    charge: 135,
  },
  {
    trackingId: 'SP-1003',
    destinationCity: 'Bengaluru',
    weightKg: 3.5,
    serviceType: 'express',
    status: 'out-for-delivery',
    charge: 180,
  },
  {
    trackingId: 'SP-1004',
    destinationCity: 'Pune',
    weightKg: 1,
    serviceType: 'standard',
    status: 'delivered',
    charge: 70,
  },
  {
    trackingId: 'SP-1005',
    destinationCity: 'Surat',
    weightKg: 4,
    serviceType: 'standard',
    status: 'cancelled',
    charge: 130,
  },
];

// Customer parcels page (Task 1: heading + placeholder + local ParcelCard preview)
function MyParcelsPage() {
  const [parcels, setParcels] = useState(SAMPLE_PARCELS);
  const [lastCancelledId, setLastCancelledId] = useState('');

  // Callback passed to ParcelCard to demonstrate onCancel(trackingId)
  const handleCancelParcel = (trackingId) => {
    setParcels((prevParcels) =>
      prevParcels.map((parcel) =>
        parcel.trackingId === trackingId
          ? { ...parcel, status: 'cancelled' }
          : parcel
      )
    );
    setLastCancelledId(trackingId);
  };

  return (
    <section className="page-container">
      <div className="page-header">
        <h1>My Parcels</h1>
        <p className="subtitle">
          Track your shipments and manage active bookings.
        </p>
      </div>

      {/* Required Task 1 placeholder before Task 2 API fetching */}
      <div className="card placeholder-box">
        <h2>Parcel List Placeholder</h2>
        <p>
          Your booked parcel cards fetched from the SwiftParcel backend API will appear here once API integration is implemented in Task 2.
        </p>
      </div>

      {/* Local static preview of ParcelCard covering all status badges and onCancel */}
      <div className="preview-section">
        <div className="preview-header">
          <h2>ParcelCard Component Preview (Task 1 Demo)</h2>
          {lastCancelledId && (
            <span className="alert alert-info">
              Cancelled parcel: <strong>{lastCancelledId}</strong>
            </span>
          )}
        </div>

        <div className="parcel-grid">
          {parcels.map((parcel) => (
            <ParcelCard
              key={parcel.trackingId}
              trackingId={parcel.trackingId}
              destinationCity={parcel.destinationCity}
              weightKg={parcel.weightKg}
              serviceType={parcel.serviceType}
              status={parcel.status}
              charge={parcel.charge}
              onCancel={handleCancelParcel}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

export default MyParcelsPage;
