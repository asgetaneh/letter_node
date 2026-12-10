import { Navigate } from 'react-router-dom';

export default function ProtectedRoute({ children, requiredPermission }) {
  const token = localStorage.getItem('token');
  const userStr = localStorage.getItem('user');
  const user = userStr ? JSON.parse(userStr) : null;

  if (!token) return <Navigate to="/login" replace />;

  // If a specific permission is required, check for it
  if (requiredPermission && !user?.permissions?.includes(requiredPermission)) {
    return <Navigate to="/dashboard" replace />; // Send them back to dashboard if forbidden
  }

  return children;
}