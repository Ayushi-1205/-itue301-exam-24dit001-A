import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

// Top navigation bar using React Router Link (no full-page reloads)
function NavBar() {
  const { customer, token, role, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <header className="navbar">
      <div className="navbar-container">
        <Link to={token ? '/book' : '/'} className="navbar-brand">
          SwiftParcel
        </Link>

        <nav className="navbar-links">
          {!token ? (
            <Link to="/" className="nav-link">
              Login
            </Link>
          ) : (
            <>
              <Link to="/book" className="nav-link">
                Book Parcel
              </Link>
              <Link to="/my-parcels" className="nav-link">
                My Parcels
              </Link>

              {/* Show Agent Panel link only to users logged in with the agent role */}
              {role === 'agent' && (
                <Link to="/agent" className="nav-link">
                  Agent Panel
                </Link>
              )}

              <div className="nav-user-section">
                <span className="nav-user-badge">
                  {customer?.name} ({role})
                </span>
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  onClick={handleLogout}
                >
                  Logout
                </button>
              </div>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}

export default NavBar;
