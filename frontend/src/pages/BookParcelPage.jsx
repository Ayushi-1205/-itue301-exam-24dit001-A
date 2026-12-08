import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { API_BASE_URL } from '../config';
import { useAuth } from '../context/AuthContext';

// Page for booking a new parcel with live client-side estimate and POST /api/v1/parcels
function BookParcelPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  // Hubs fetched from GET /api/v1/hubs
  const [hubs, setHubs] = useState([]);
  const [hubsLoading, setHubsLoading] = useState(true);

  // Controlled form state
  const [originHub, setOriginHub] = useState('');
  const [destinationCity, setDestinationCity] = useState('');
  const [weightKg, setWeightKg] = useState('2');
  const [serviceType, setServiceType] = useState('standard');

  // API submission states
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [bookedParcel, setBookedParcel] = useState(null);

  useEffect(() => {
    const fetchHubs = async () => {
      setHubsLoading(true);
      try {
        const response = await fetch(`${API_BASE_URL}/api/v1/hubs`);
        if (!response.ok) {
          throw new Error('Unable to load courier hubs.');
        }
        const data = await response.json();
        const hubList = data.hubs || [];
        setHubs(hubList);

        // Pre-select the first operational hub for convenience
        const firstOperational = hubList.find((hub) => hub.isOperational);
        if (firstOperational) {
          setOriginHub(firstOperational._id);
        }
      } catch {
        setError('Unable to load origin hubs from server.');
      } finally {
        setHubsLoading(false);
      }
    };

    fetchHubs();
  }, []);

  // Derive estimated charge directly from form state (not stored in separate useState)
  // Formula: Base = 50 + (20 * weight); Express = Base * 1.5; rounded to nearest rupee
  const parsedWeight = parseFloat(weightKg);
  const isValidWeight = !Number.isNaN(parsedWeight) && parsedWeight > 0;
  const baseCharge = isValidWeight ? 50 + 20 * parsedWeight : 0;
  const estimatedCharge = isValidWeight
    ? Math.round(serviceType === 'express' ? baseCharge * 1.5 : baseCharge)
    : 0;

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!originHub || !destinationCity.trim() || !isValidWeight) {
      setError(
        'Please select an origin hub, enter a destination city, and provide a valid weight greater than 0.'
      );
      setBookedParcel(null);
      return;
    }

    setLoading(true);
    setError('');
    setBookedParcel(null);

    try {
      // Send only shipment details; server calculates the authoritative charge
      const response = await fetch(`${API_BASE_URL}/api/v1/parcels`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          originHub,
          destinationCity: destinationCity.trim(),
          weightKg: parsedWeight,
          serviceType,
        }),
      });

      if (response.status === 401) {
        logout();
        navigate('/', { replace: true });
        return;
      }

      if (!response.ok) {
        let message = 'Unable to book parcel. Please try again.';
        try {
          const errorData = await response.json();
          if (errorData?.message) {
            message = errorData.message;
          }
        } catch {
          // Keep fallback error message if response body is not JSON
        }
        throw new Error(message);
      }

      const data = await response.json();
      const createdParcel = data.parcel || data.data || data;
      setBookedParcel(createdParcel);

      // Reset destination, weight, and service type while keeping an operational hub selected
      setDestinationCity('');
      setWeightKg('2');
      setServiceType('standard');
    } catch (err) {
      setError(err.message || 'Unable to book parcel. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="page-container">
      <div className="card form-card">
        <h1>Book a Parcel</h1>
        <p className="subtitle">
          Enter shipment details below to estimate charges and submit your booking.
        </p>

        {error && (
          <div className="alert alert-error" role="alert">
            {error}
          </div>
        )}

        {bookedParcel && (
          <div className="alert alert-success" role="status">
            <strong>Parcel booked successfully!</strong>
            <div className="booking-result-details">
              <span>
                Tracking ID: <strong>{bookedParcel.trackingId}</strong>
              </span>
              {bookedParcel.charge !== undefined && (
                <span>
                  Final Charge: <strong>₹{bookedParcel.charge}</strong>
                </span>
              )}
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="form-layout">
          <div className="form-group">
            <label htmlFor="origin-hub">Origin Hub</label>
            <select
              id="origin-hub"
              value={originHub}
              onChange={(e) => setOriginHub(e.target.value)}
              disabled={hubsLoading}
            >
              <option value="">
                {hubsLoading ? 'Loading hubs...' : '-- Select Origin Hub --'}
              </option>
              {hubs.map((hub) => (
                <option key={hub._id} value={hub._id}>
                  {hub.name} ({hub.city})
                  {hub.isOperational ? '' : ' [Not Operational]'}
                </option>
              ))}
            </select>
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
              max="30"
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

          <button
            type="submit"
            className="btn btn-primary btn-full"
            disabled={loading || hubsLoading}
          >
            {loading ? 'Booking Parcel...' : 'Book Parcel'}
          </button>
        </form>
      </div>
    </section>
  );
}

export default BookParcelPage;
