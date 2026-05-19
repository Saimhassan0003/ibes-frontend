import React from 'react';
import { Navigate } from 'react-router-dom';
import { getUser } from '../utils/auth';

/**
 * PrivateRoute — wraps a route and redirects to /login
 * if the user is not authenticated or does not have the required role.
 *
 * Usage:
 *   <PrivateRoute role="Admin"><AdminDashboard /></PrivateRoute>
 *   <PrivateRoute role="Leader"><LeaderDashboard /></PrivateRoute>
 */
export default function PrivateRoute({ children, role }) {
  const user = getUser();

  // Not logged in at all → redirect to login
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // Logged in but wrong role → redirect to login with a clear message
  if (role && user.role?.toLowerCase() !== role.toLowerCase()) {
    // Redirect to their correct dashboard instead of a blank login
    if (user.role === 'Admin') return <Navigate to="/admin" replace />;
    if (user.role === 'Leader') return <Navigate to="/leader" replace />;
    return <Navigate to="/login" replace />;
  }

  return children;
}
