import React from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const LoadingScreen = () => (
  <div className="flex h-screen items-center justify-center bg-nude-50">
    <div className="text-center">
      <div className="mb-4 h-12 w-12 animate-spin rounded-full border-4 border-nude-300 border-t-nude-700 mx-auto"></div>
      <p className="text-nude-700">Loading...</p>
    </div>
  </div>
);

export const ProtectedRoute = ({
  element,
  requiredRole = null,
  requiredPermission = null,
}) => {
  const { currentUser, loading, userRole, hasPermission } = useAuth();

  // Show loading screen while auth state is being determined
  if (loading) {
    return <LoadingScreen />;
  }

  // Not logged in - redirect to login
  if (!currentUser) {
    return <Navigate to="/" replace />;
  }

  // Check role requirement
  if (requiredRole && userRole !== requiredRole) {
    return <Navigate to="/dashboard" replace />;
  }

  // Check permission requirement
  if (requiredPermission && !hasPermission(requiredPermission)) {
    return (
      <div className="flex h-screen items-center justify-center bg-nude-50">
        <div className="text-center">
          <h1 className="mb-4 text-3xl font-bold text-nude-950">Access Denied</h1>
          <p className="text-nude-700">You don't have permission to access this page.</p>
        </div>
      </div>
    );
  }

  // All checks passed - render the component
  return element;
};
