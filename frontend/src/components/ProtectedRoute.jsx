import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

// Route guard component that checks authentication token and optional role
function ProtectedRoute({ children, requiredRole }) {
  const { token, role } = useAuth();

  // Redirect unauthenticated users to the Login page
  if (!token) {
    return <Navigate to="/" replace />;
  }

  // Block users who do not have the required role (e.g. non-agent accessing /agent)
  if (requiredRole && role !== requiredRole) {
    return <Navigate to="/my-parcels" replace />;
  }

  return children;
}

export default ProtectedRoute;
