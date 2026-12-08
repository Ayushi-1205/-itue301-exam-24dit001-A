import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import ParcelCard from '../components/ParcelCard';
import { API_BASE_URL } from '../config';
import { useAuth } from '../context/AuthContext';

const STATUS_OPTIONS = [
  'All',
  'booked',
  'in-transit',
  'out-for-delivery',
  'delivered',
  'cancelled',
];

// Customer parcels page: fetches user's parcels from API, filters client-side, and handles cancellation
function MyParcelsPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  // Three required states for API consumption
  const [parcels, setParcels] = useState([]);
  const [loading, setLoading] = useState(Boolean(token));
  const [error, setError] = useState('');

  // Client-side filter and cancel feedback state
  const [statusFilter, setStatusFilter] = useState('All');
  const [cancelFeedback, setCancelFeedback] = useState('');

  useEffect(() => {
    if (!token) {
      return;
    }

    // Fetch logged-in customer's parcels on mount / token change
    const fetchMyParcels = async () => {
      setLoading(true);
      setError('');

      try {
        const response = await fetch(`${API_BASE_URL}/api/v1/parcels/my`, {
          method: 'GET',
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        // If token is invalid or expired, log out and redirect to Login
        if (response.status === 401) {
          logout();
          navigate('/', { replace: true });
          return;
        }

        if (!response.ok) {
          throw new Error('Request failed');
        }

        const data = await response.json();
        const parcelList = Array.isArray(data)
          ? data
          : data.parcels || data.data || [];

        setParcels(parcelList);
      } catch {
        setError('Unable to load your parcels. Please try again.');
      } finally {
        setLoading(false);
      }
    };

    fetchMyParcels();
  }, [token, logout, navigate]);

  // Connect ParcelCard's onCancel(trackingId) callback to PATCH /api/v1/parcels/:id/cancel
  const handleCancelParcel = async (trackingId) => {
    setError('');
    setCancelFeedback('');

    // Look up the API's parcel identifier (_id or id) using the trackingId
    const targetParcel = parcels.find(
      (parcel) => parcel.trackingId === trackingId
    );
    const parcelId = targetParcel?._id || targetParcel?.id || trackingId;

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/v1/parcels/${parcelId}/cancel`,
        {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (response.status === 401) {
        logout();
        navigate('/', { replace: true });
        return;
      }

      if (!response.ok) {
        throw new Error('Cancel request failed');
      }

      const data = await response.json();
      const updatedParcel = data.parcel || data.data || data;

      // Update only the cancelled parcel in state without re-fetching the whole list
      setParcels((prevParcels) =>
        prevParcels.map((parcel) => {
          const currentId = parcel._id || parcel.id || parcel.trackingId;
          if (currentId === parcelId || parcel.trackingId === trackingId) {
            return updatedParcel;
          }
          return parcel;
        })
      );

      setCancelFeedback(`Parcel ${trackingId} has been cancelled.`);
    } catch {
      setError(`Unable to cancel parcel ${trackingId}. Please try again.`);
    }
  };

  // Derive filtered parcels from full parcels array at render time (no extra API call)
  const filteredParcels =
    statusFilter === 'All'
      ? parcels
      : parcels.filter((parcel) => parcel.status === statusFilter);

  return (
    <section className="page-container">
      <div className="page-header-row">
        <div>
          <h1>My Parcels</h1>
          <p className="subtitle">
            Track your shipments, filter by status, or cancel booked parcels.
          </p>
        </div>

        {/* Client-side status filter dropdown */}
        <div className="filter-group">
          <label htmlFor="status-filter">Filter by Status</label>
          <select
            id="status-filter"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            {STATUS_OPTIONS.map((statusOption) => (
              <option key={statusOption} value={statusOption}>
                {statusOption}
              </option>
            ))}
          </select>
        </div>
      </div>

      {cancelFeedback && (
        <div className="alert alert-success">{cancelFeedback}</div>
      )}

      {/* Loading state */}
      {loading && (
        <div className="card loading-box" role="status">
          Loading your parcels...
        </div>
      )}

      {/* Error state */}
      {!loading && error && (
        <div className="alert alert-error" role="alert">
          {error}
        </div>
      )}

      {/* Empty states and rendered parcel cards */}
      {!loading && !error && parcels.length === 0 && (
        <div className="card placeholder-box">
          <h2>No Parcels Found</h2>
          <p>You have not booked any parcels yet.</p>
        </div>
      )}

      {!loading && !error && parcels.length > 0 && filteredParcels.length === 0 && (
        <div className="card placeholder-box">
          <h2>No Matching Parcels</h2>
          <p>No parcels found with status &ldquo;{statusFilter}&rdquo;.</p>
        </div>
      )}

      {!loading && !error && filteredParcels.length > 0 && (
        <div className="parcel-grid">
          {filteredParcels.map((parcel) => (
            <ParcelCard
              key={parcel._id || parcel.id || parcel.trackingId}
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
      )}
    </section>
  );
}

export default MyParcelsPage;
