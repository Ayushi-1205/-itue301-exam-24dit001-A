import { createContext, useContext, useState } from 'react';

// Create the Authentication Context for managing user login state across the app
export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  // Store logged-in user details, demo token, and role ('customer' or 'agent')
  const [customer, setCustomer] = useState(null);
  const [token, setToken] = useState(null);
  const [role, setRole] = useState(null);

  // Demo login function for Task 1 (no backend/JWT yet)
  const login = ({ name, email, role: selectedRole = 'customer' }) => {
    setCustomer({
      name: name.trim(),
      email: email.trim(),
    });
    setToken(`demo-token-${selectedRole}`);
    setRole(selectedRole);
  };

  // Clear authentication state on logout
  const logout = () => {
    setCustomer(null);
    setToken(null);
    setRole(null);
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
