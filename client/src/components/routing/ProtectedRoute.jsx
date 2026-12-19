import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import Loader from '../ui/Loader';

/**
 * Route guard for authenticated and role-restricted pages.
 *
 * IMPORTANT SECURITY NOTE:
 * Frontend route guards (ProtectedRoute) are strictly for UX/navigation convenience.
 * A determined user can inspect or modify client-side JS state. Real authentication
 * and Role-Based Access Control (RBAC) MUST be enforced on the Express backend via
 * httpOnly JWT verification (verifyToken) and authorizeRoles('student' | 'admin').
 */
export default function ProtectedRoute({ allowedRoles, children }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16">
        <Loader label="Checking session..." />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (Array.isArray(allowedRoles) && allowedRoles.length > 0) {
    if (!allowedRoles.includes(user.role)) {
      return <Navigate to="/unauthorized" replace />;
    }
  }

  return children;
}
