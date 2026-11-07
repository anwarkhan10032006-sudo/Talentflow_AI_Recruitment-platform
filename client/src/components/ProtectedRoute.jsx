import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

/**
 * ProtectedRoute — wraps pages that require authentication + a specific role.
 *
 * Props:
 *   children      — the page component to render when access is granted
 *   allowedRoles  — array of roles that may access this route (e.g. ['candidate'])
 *                   if omitted/empty, any authenticated user is allowed
 */
export default function ProtectedRoute({ children, allowedRoles = [] }) {
  const { isAuthenticated, loading, activeRole, userRoles } = useAuth();
  const location = useLocation();

  // Show spinner while auth state is being restored from localStorage
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-tf-bg-primary">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-tf-purple border-t-transparent rounded-full animate-spin" />
          <p className="text-tf-text-muted text-sm font-medium">Loading Talentflow…</p>
        </div>
      </div>
    );
  }

  // Not authenticated → redirect to login, preserve intended location
  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // Role check: if allowedRoles specified, verify user has at least one of them
  if (allowedRoles.length > 0) {
    const hasRole = allowedRoles.some((r) => userRoles.includes(r));
    if (!hasRole) {
      // User is logged in but doesn't have the required role
      // Redirect to their active role's dashboard
      const redirectMap = { candidate: '/candidate', recruiter: '/recruiter', employee: '/employee' };
      const fallback = redirectMap[activeRole] || '/';
      return <Navigate to={fallback} replace />;
    }
  }

  return children;
}
