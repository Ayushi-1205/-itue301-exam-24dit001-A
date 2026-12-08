import { useState } from 'react';

// Page for booking a new parcel with live derived charge calculation
function BookParcelPage() {
  // Controlled form state
  const [originHub, setOriginHub] = useState('');
  const [destinationCity, setDestinationCity] = useState('');
  const [weightKg, setWeightKg] = useState('2');
  const [serviceType, setServiceType] = useState('standard');
  const [submittedMessage, setSubmittedMessage] = useState('');
  const [error, setError] = useState('');

  // Derive estimated charge directly from form state (not stored in separate useState)
  // Formula: Base = 50 + (20 * weight); Express = Base * 1.5; rounded to nearest rupee
  const parsedWeight = parseFloat(weightKg);
  const isValidWeight = !Number.isNaN(parsedWeight) && parsedWeight > 0;
  const baseCharge = isValidWeight ? 50 + 20 * parsedWeight : 0;
  const estimatedCharge = isValidWeight
    ? Math.round(serviceType === 'express' ? baseCharge * 1.5 : baseCharge)
    : 0;

  const handleSubmit = (event) => {
    event.preventDefault();

    if (!originHub.trim() || !destinationCity.trim() || !isValidWeight) {
      setError('Please enter origin hub, destination city, and a valid weight greater than 0.');
      setSubmittedMessage('');
      return;
    }

    setError('');
    setSubmittedMessage(
      `Booking preview ready: ${originHub.trim()} to ${destinationCity.trim()} (${parsedWeight} kg, ${serviceType}) — Estimated Charge: ₹${estimatedCharge}. Backend API integration will be added in Task 2.`
    );
  };

  return (
    <section className="page-container">
      <div className="card form-card">
        <h1>Book a Parcel</h1>
        <p className="subtitle">
          Enter shipment details below to calculate the live shipping charge.
        </p>

        {error && <div className="alert alert-error">{error}</div>}
        {submittedMessage && (
          <div className="alert alert-success">{submittedMessage}</div>
        )}

        <form onSubmit={handleSubmit} className="form-layout">
          <div className="form-group">
            <label htmlFor="origin-hub">Origin Hub</label>
            <input
              id="origin-hub"
              type="text"
              placeholder="e.g. Ahmedabad Hub"
              value={originHub}
              onChange={(e) => setOriginHub(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label htmlFor="destination-city">Destination City</label>
            <input
              id="destination-city"
              type="text"
              placeholder="e.g. Mumbai"
              value={destinationCity}
              onChange={(e) => setDestinationCity(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label htmlFor="weight-kg">Weight (kg)</label>
            <input
              id="weight-kg"
              type="number"
              min="0.1"
              step="0.1"
              placeholder="e.g. 2"
              value={weightKg}
              onChange={(e) => setWeightKg(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label htmlFor="service-type">Service Type</label>
            <select
              id="service-type"
              value={serviceType}
              onChange={(e) => setServiceType(e.target.value)}
            >
              <option value="standard">Standard</option>
              <option value="express">Express (1.5x speed priority)</option>
            </select>
          </div>

          {/* Live derived charge summary */}
          <div className="charge-box">
            <div>
              <span className="charge-label">Estimated Charge</span>
              <small className="charge-formula">
                Base: ₹50 + (₹20 × weight)
                {serviceType === 'express' ? ' × 1.5 (Express)' : ''}
              </small>
            </div>
            <span className="charge-amount" data-testid="estimated-charge">
              ₹{estimatedCharge}
            </span>
          </div>

          <button type="submit" className="btn btn-primary btn-full">
            Preview Booking
          </button>
        </form>
      </div>
    </section>
  );
}

export default BookParcelPage;
