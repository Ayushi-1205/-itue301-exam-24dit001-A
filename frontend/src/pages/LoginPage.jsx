import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { API_BASE_URL } from '../config';
import { useAuth } from '../context/AuthContext';

// Login & Customer Registration page connected to /api/v1/auth endpoints
function LoginPage() {
  const { customer, token, role: activeRole, login, logout } = useAuth();
  const navigate = useNavigate();

  // Switch between 'login' and 'register'
  const [mode, setMode] = useState('login');

  // Controlled form inputs
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');

  // Request feedback states
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  const handleModeSwitch = (nextMode) => {
    setMode(nextMode);
    setError('');
    setSuccessMessage('');
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setSuccessMessage('');

    if (mode === 'register') {
      if (!name.trim() || !email.trim() || !password) {
        setError('Please enter your name, email address, and password.');
        return;
      }

      setLoading(true);
      try {
        const response = await fetch(`${API_BASE_URL}/api/v1/auth/register`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: name.trim(),
            email: email.trim(),
            phone: phone.trim() || undefined,
            password,
          }),
        });

        const data = await response.json();
        if (!response.ok) {
          throw new Error(data.message || 'Registration failed.');
        }

        setSuccessMessage('Account registered successfully. Please sign in.');
        setMode('login');
        setPassword('');
      } catch (err) {
        setError(err.message || 'Unable to register. Please try again.');
      } finally {
        setLoading(false);
      }
      return;
    }

    // Sign in flow (POST /api/v1/auth/login)
    if (!email.trim() || !password) {
      setError('Please enter both your email address and password.');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/api/v1/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: email.trim(),
          password,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || 'Invalid email or password.');
      }

      login({ user: data.user, token: data.token });

      if (data.user?.role === 'agent') {
        navigate('/agent');
      } else {
        navigate('/book');
      }
    } catch (err) {
      setError(err.message || 'Unable to sign in. Please try again.');
    } finally {
      setLoading(false);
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
        <div className="auth-tabs">
          <button
            type="button"
            className={`btn ${mode === 'login' ? 'btn-primary' : 'btn-outline'}`}
            onClick={() => handleModeSwitch('login')}
          >
            Sign In
          </button>
          <button
            type="button"
            className={`btn ${mode === 'register' ? 'btn-primary' : 'btn-outline'}`}
            onClick={() => handleModeSwitch('register')}
          >
            Register Customer
          </button>
        </div>

        <h1>{mode === 'login' ? 'SwiftParcel Login' : 'Customer Registration'}</h1>
        <p className="subtitle">
          {mode === 'login'
            ? 'Sign in with your email and password to book parcels or manage hubs.'
            : 'Create a new SwiftParcel customer account.'}
        </p>

        {error && (
          <div className="alert alert-error" role="alert">
            {error}
          </div>
        )}
        {successMessage && (
          <div className="alert alert-success" role="status">
            {successMessage}
          </div>
        )}

        <form onSubmit={handleSubmit} className="form-layout">
          {mode === 'register' && (
            <>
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
                <label htmlFor="login-phone">Phone (Optional)</label>
                <input
                  id="login-phone"
                  type="tel"
                  placeholder="e.g. 9876543210"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
              </div>
            </>
          )}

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
            <label htmlFor="login-password">Password</label>
            <input
              id="login-password"
              type="password"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          <button
            type="submit"
            className="btn btn-primary btn-full"
            disabled={loading}
          >
            {loading
              ? mode === 'login'
                ? 'Signing In...'
                : 'Registering...'
              : mode === 'login'
                ? 'Sign In'
                : 'Create Account'}
          </button>
        </form>
      </div>
    </section>
  );
}

export default LoginPage;
