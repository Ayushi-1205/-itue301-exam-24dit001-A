import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { API_BASE_URL } from '../config';
import { useAuth } from '../context/AuthContext';

// Lazy-loaded Agent Panel page restricted to users with the 'agent' role
function AgentPanel() {
  const { customer, role, token, logout } = useAuth();
  const navigate = useNavigate();

  // Hub management state
  const [hubs, setHubs] = useState([]);
  const [hubsLoading, setHubsLoading] = useState(true);
  const [cacheHeader, setCacheHeader] = useState('');
  const [error, setError] = useState('');
  const [actionMessage, setActionMessage] = useState('');

  // Parcel status update state
  const [parcelId, setParcelId] = useState('');
  const [targetStatus, setTargetStatus] = useState('in-transit');
  const [statusLoading, setStatusLoading] = useState(false);

  const fetchHubsList = useCallback(async () => {
    const response = await fetch(`${API_BASE_URL}/api/v1/hubs`);
    if (!response.ok) {
      throw new Error('Unable to load hubs.');
    }
    const xCache = response.headers.get('X-Cache');
    if (xCache) {
      setCacheHeader(xCache);
    }
    const data = await response.json();
    setHubs(data.hubs || []);
  }, []);

  const handleRefreshHubs = async () => {
    setHubsLoading(true);
    setError('');
    try {
      await fetchHubsList();
    } catch (err) {
      setError(err.message || 'Unable to load hubs.');
    } finally {
      setHubsLoading(false);
    }
  };

  useEffect(() => {
    let isMounted = true;
    fetchHubsList()
      .catch((err) => {
        if (isMounted) {
          setError(err.message || 'Unable to load hubs.');
        }
      })
      .finally(() => {
        if (isMounted) {
          setHubsLoading(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, [fetchHubsList]);

  const handleToggleHub = async (hubId) => {
    setError('');
    setActionMessage('');

    try {
      const response = await fetch(`${API_BASE_URL}/api/v1/hubs/${hubId}`, {
        method: 'PATCH',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.status === 401) {
        logout();
        navigate('/', { replace: true });
        return;
      }

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || 'Unable to update hub.');
      }

      const updatedHub = data.hub;
      setHubs((prevHubs) =>
        prevHubs.map((hub) => (hub._id === hubId ? updatedHub : hub))
      );
      setActionMessage(
        `${updatedHub.name} is now ${
          updatedHub.isOperational ? 'Operational' : 'Not Operational'
        } (hubs cache invalidated).`
      );
    } catch (err) {
      setError(err.message || 'Unable to update hub.');
    }
  };

  const handleAdvanceStatus = async (event) => {
    event.preventDefault();
    if (!parcelId.trim()) {
      setError('Please enter a Parcel ID.');
      return;
    }

    setStatusLoading(true);
    setError('');
    setActionMessage('');

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/v1/parcels/${parcelId.trim()}/status`,
        {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ status: targetStatus }),
        }
      );

      if (response.status === 401) {
        logout();
        navigate('/', { replace: true });
        return;
      }

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || 'Unable to update parcel status.');
      }

      setActionMessage(
        `Parcel ${data.parcel.trackingId} updated to "${data.parcel.status}".`
      );
      setParcelId('');
    } catch (err) {
      setError(err.message || 'Unable to update parcel status.');
    } finally {
      setStatusLoading(false);
    }
  };

  return (
    <section className="page-container">
      <div className="page-header-row">
        <div>
          <h1>Agent Panel</h1>
          <p className="subtitle">
            Signed in as <strong>{customer?.name}</strong> (Role: {role})
          </p>
        </div>

        <div className="agent-toolbar">
          {cacheHeader && (
            <span className="nav-user-badge">X-Cache: {cacheHeader}</span>
          )}
          <button
            type="button"
            className="btn btn-outline btn-sm"
            onClick={handleRefreshHubs}
            disabled={hubsLoading}
          >
            {hubsLoading ? 'Refreshing...' : 'Refresh Hubs'}
          </button>
        </div>
      </div>

      {error && (
        <div className="alert alert-error" role="alert">
          {error}
        </div>
      )}
      {actionMessage && (
        <div className="alert alert-success" role="status">
          {actionMessage}
        </div>
      )}

      {/* Hub Operational Control */}
      <div className="card">
        <h2>Courier Hubs Management</h2>
        <p className="subtitle">
          Toggle operational status of hubs (invalidates the 60s hubs cache).
        </p>

        {hubsLoading ? (
          <div className="loading-box">Loading hubs...</div>
        ) : (
          <div className="hub-list">
            {hubs.map((hub) => (
              <div key={hub._id} className="hub-item">
                <div>
                  <strong>{hub.name}</strong>
                  <div className="hub-meta">
                    {hub.city} — Pincode: {hub.pincode}
                  </div>
                </div>
                <div className="hub-actions">
                  <span
                    className="status-badge"
                    style={{
                      backgroundColor: hub.isOperational
                        ? '#16a34a'
                        : '#6b7280',
                    }}
                  >
                    {hub.isOperational ? 'Operational' : 'Inactive'}
                  </span>
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    onClick={() => handleToggleHub(hub._id)}
                  >
                    Toggle Status
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Parcel Status Progression */}
      <div className="card">
        <h2>Update Parcel Status</h2>
        <p className="subtitle">
          Move a parcel forward one step: booked → in-transit → out-for-delivery → delivered.
        </p>

        <form onSubmit={handleAdvanceStatus} className="form-layout">
          <div className="form-group">
            <label htmlFor="agent-parcel-id">Parcel MongoDB ID</label>
            <input
              id="agent-parcel-id"
              type="text"
              placeholder="Paste parcel _id"
              value={parcelId}
              onChange={(e) => setParcelId(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label htmlFor="agent-next-status">Next Status</label>
            <select
              id="agent-next-status"
              value={targetStatus}
              onChange={(e) => setTargetStatus(e.target.value)}
            >
              <option value="in-transit">in-transit</option>
              <option value="out-for-delivery">out-for-delivery</option>
              <option value="delivered">delivered</option>
            </select>
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            disabled={statusLoading}
          >
            {statusLoading ? 'Updating...' : 'Update Status'}
          </button>
        </form>
      </div>
    </section>
  );
}

export default AgentPanel;
