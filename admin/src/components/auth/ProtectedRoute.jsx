import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';

// Guards admin-only routes: redirects non-admins to login, otherwise renders children or nested Outlet.
const ProtectedRoute = ({ children }) => {
  // Current location so login can return the user after a successful sign-in.
  const location = useLocation();
  // Auth flags: only signed-in users with role admin may stay on the dashboard.
  const { isAuthenticated, role } = useAuth();

  if (!isAuthenticated || role !== 'admin') {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  if (children) {
    return children;
  }

  return <Outlet />;
};

export default ProtectedRoute;
