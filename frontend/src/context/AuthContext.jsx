import { createContext, useContext, useState } from 'react';

const AUTH_STORAGE_KEY = 'swiftparcel_auth';

// Safely read persisted auth session from localStorage
function getStoredAuth() {
  try {
    const raw = localStorage.getItem(AUTH_STORAGE_KEY);
    if (!raw) {
      return { customer: null, token: null, role: null };
    }
    const parsed = JSON.parse(raw);
    if (parsed && parsed.token && parsed.role) {
      return {
        customer: parsed.customer || null,
        token: parsed.token,
        role: parsed.role,
      };
    }
  } catch {
    // Ignore malformed storage entries
  }
  return { customer: null, token: null, role: null };
}

// Create the Authentication Context for managing user login state across the app
export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const initialAuth = getStoredAuth();

  const [customer, setCustomer] = useState(initialAuth.customer);
  const [token, setToken] = useState(initialAuth.token);
  const [role, setRole] = useState(initialAuth.role);

  // Store authenticated user and JWT token from backend login response
  const login = ({ user, token: jwtToken, name, email, role: fallbackRole }) => {
    const resolvedCustomer = user
      ? {
          _id: user._id,
          name: user.name,
          email: user.email,
          phone: user.phone,
        }
      : {
          name: (name || '').trim(),
          email: (email || '').trim(),
        };

    const resolvedRole = user?.role || fallbackRole || 'customer';
    const resolvedToken = jwtToken || `demo-token-${resolvedRole}`;

    setCustomer(resolvedCustomer);
    setToken(resolvedToken);
    setRole(resolvedRole);

    try {
      localStorage.setItem(
        AUTH_STORAGE_KEY,
        JSON.stringify({
          customer: resolvedCustomer,
          token: resolvedToken,
          role: resolvedRole,
        })
      );
    } catch {
      // Ignore storage quota errors
    }
  };

  // Clear authentication state and persisted session on logout
  const logout = () => {
    setCustomer(null);
    setToken(null);
    setRole(null);

    try {
      localStorage.removeItem(AUTH_STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
  };

  return (
    <AuthContext.Provider value={{ customer, token, role, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

// Custom hook for convenient access to AuthContext in components
export function useAuth() {
  return useContext(AuthContext);
}
