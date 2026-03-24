import { Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import { ProtectedRoute } from "./routes/ProtectedRoute";
import { isConfigured } from "./firebase/config";
import Auth from "./auth/Auth";
import Dashboard from "./pages/Dashboard";
import Admin from "./pages/Admin";
import Devices from "./pages/Devices";
import Analytics from "./pages/Analytics";
import { FirebaseSetupPage } from "./pages/FirebaseSetup";

function App() {
  // If Firebase is not configured, show setup page
  if (!isConfigured) {
    return <FirebaseSetupPage />;
  }

  return (
    <AuthProvider>
      <Routes>
        <Route path="/" element={<Auth />} />
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute element={<Dashboard />} />
          }
        />
        <Route
          path="/devices"
          element={
            <ProtectedRoute element={<Devices />} requiredPermission="view_dashboard" />
          }
        />
        <Route
          path="/analytics"
          element={
            <ProtectedRoute element={<Analytics />} requiredPermission="view_analytics" />
          }
        />
        <Route
          path="/admin"
          element={
            <ProtectedRoute element={<Admin />} requiredRole="admin" />
          }
        />
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </AuthProvider>
  );
}

export default App;