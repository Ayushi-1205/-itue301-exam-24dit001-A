import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

// Login page for frontend demo authentication in Task 1
function LoginPage() {
  const { customer, token, role: activeRole, login, logout } = useAuth();
  const navigate = useNavigate();

  // Controlled form inputs
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState('customer');
  const [error, setError] = useState('');

  const handleSubmit = (event) => {
    event.preventDefault();

    if (!name.trim() || !email.trim()) {
      setError('Please enter both your name and email address.');
      return;
    }

    setError('');
    login({ name, email, role });

    // Navigate user based on the selected role
    if (role === 'agent') {
      navigate('/agent');
    } else {
      navigate('/book');
    }
  };

  // If already logged in, display current session details and quick navigation links
  if (token) {
    return (
      <section className="page-container">
        <div className="card form-card">
          <h1>Welcome to SwiftParcel</h1>
          <p className="subtitle">
            Signed in as <strong>{customer?.name}</strong> ({customer?.email}) — Role:{' '}
            <strong className="capitalize">{activeRole}</strong>
          </p>

          <div className="quick-links">
            <Link to="/book" className="btn btn-primary">
              Book a Parcel
            </Link>
            <Link to="/my-parcels" className="btn btn-outline">
              My Parcels
            </Link>
            {activeRole === 'agent' && (
              <Link to="/agent" className="btn btn-outline">
                Agent Panel
              </Link>
            )}
            <button type="button" className="btn btn-danger" onClick={logout}>
              Logout
            </button>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="page-container">
      <div className="card form-card">
        <h1>SwiftParcel Login</h1>
        <p className="subtitle">
          Sign in to book parcels or access the courier agent panel (Task 1 Demo).
        </p>

        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleSubmit} className="form-layout">
          <div className="form-group">
            <label htmlFor="login-name">Full Name</label>
            <input
              id="login-name"
              type="text"
              placeholder="e.g. Ayushi Patel"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label htmlFor="login-email">Email Address</label>
            <input
              id="login-email"
              type="email"
              placeholder="e.g. ayushi@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label htmlFor="login-role">Select Role</label>
            <select
              id="login-role"
              value={role}
              onChange={(e) => setRole(e.target.value)}
            >
              <option value="customer">Customer</option>
              <option value="agent">Agent</option>
            </select>
          </div>

          <button type="submit" className="btn btn-primary btn-full">
            Sign In
          </button>
        </form>
      </div>
    </section>
  );
}

export default LoginPage;
