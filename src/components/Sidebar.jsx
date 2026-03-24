import React, { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export const Sidebar = () => {
  const { currentUser, userRole, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(() => {
    // Load from localStorage, default to true if not found
    const saved = localStorage.getItem("sidebarOpen");
    return saved !== null ? JSON.parse(saved) : true;
  });
  const [showLogoutModal, setShowLogoutModal] = useState(false);

  // Persist sidebar state to localStorage whenever it changes
  React.useEffect(() => {
    localStorage.setItem("sidebarOpen", JSON.stringify(isOpen));
  }, [isOpen]);

  const handleLogout = async () => {
    await logout();
    navigate("/");
  };

  const openLogoutConfirm = () => {
    setShowLogoutModal(true);
  };

  const confirmLogout = async () => {
    setShowLogoutModal(false);
    await handleLogout();
  };

  const menuItems = [
    { path: "/dashboard", label: "Dashboard", icon: "dashboard", roles: ["admin", "operator", "viewer"] },
    { path: "/devices", label: "Devices", icon: "devices", roles: ["admin", "operator", "viewer"] },
    { path: "/analytics", label: "Analytics", icon: "analytics", roles: ["admin", "operator"] },
    { path: "/admin", label: "User Management", icon: "admin", roles: ["admin"] },
  ];

  const getVisibleMenuItems = () => {
    return menuItems.filter((item) => item.roles.includes(userRole));
  };

  const isActive = (path) => location.pathname === path;

  const getIcon = (iconName) => {
    const icons = {
      dashboard: (
        <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-3m0 0l7-4 7 4M5 9v10a1 1 0 001 1h12a1 1 0 001-1V9m-9 16l4-4m0 0l4 4m-4-4V5" />
        </svg>
      ),
      devices: (
        <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" />
        </svg>
      ),
      analytics: (
        <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
        </svg>
      ),
      admin: (
        <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 12H9m6 0a6 6 0 11-12 0 6 6 0 0112 0z" />
        </svg>
      ),
    };
    return icons[iconName] || icons.dashboard;
  };

  return (
    <div className={`flex h-screen flex-col transition-all duration-300 ${isOpen ? "w-64" : "w-20"} border-r border-nude-200 bg-white`}>
      {/* Header */}
      <div className="border-b border-nude-200 p-6">
        <div className="flex items-center justify-between">
          {isOpen && (
            <div className="animate-in fade-in" style={{ animationDuration: "500ms" }}>
              <h1 className="text-xl font-semibold text-nude-950">IoT Dashboard</h1>
            </div>
          )}
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="rounded-lg p-2 hover:bg-nude-50 transition-colors duration-300"
          >
            <svg className="h-6 w-6 text-nude-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
        </div>
      </div>

      {/* Navigation Menu */}
      <div className="flex-1 overflow-y-auto p-4">
        <div className="space-y-1">
          {getVisibleMenuItems().map((item, idx) => (
            <Link
              key={item.path}
              to={item.path}
              className={`flex items-center rounded-lg px-4 py-3 font-medium transition-all duration-200 animate-in fade-in ${
                isActive(item.path)
                  ? "bg-nude-100 text-nude-950 border-l-4 border-nude-700"
                  : "text-nude-700 hover:bg-nude-50"
              }`}
              style={{ animationDuration: "500ms", animationDelay: `${idx * 50}ms` }}
            >
              <div className="flex items-center justify-center">
                {getIcon(item.icon)}
              </div>
              {isOpen && (
                <span className="ml-4">{item.label}</span>
              )}
            </Link>
          ))}
        </div>
      </div>

      {/* User Info & Logout */}
      <div className="border-t border-nude-200 bg-white p-4 space-y-4">
        {isOpen ? (
          // Expanded View
          <div className="animate-in fade-in space-y-4" style={{ animationDuration: "300ms" }}>
            {/* User Details Card */}
            <div className="p-4 bg-gradient-to-br from-nude-50 to-nude-100 rounded-lg border border-nude-200">
              <p className="text-xs text-nude-600 font-semibold uppercase tracking-wider mb-2">Signed in as</p>
              <p className="font-semibold text-nude-950 text-sm break-all mb-3">{currentUser?.email}</p>
              
              {/* Role Badge */}
              <div className="flex items-center gap-2 mb-3">
                <div className="px-3 py-1.5 rounded-full text-white text-xs font-bold shadow-sm" style={{
                  backgroundColor: userRole === 'admin' ? '#3A2D28' : userRole === 'operator' ? '#A48374' : '#CBAD8D'
                }}>
                  {userRole?.toUpperCase()}
                </div>
              </div>
              
              {/* Role Description */}
              <div className="text-xs text-nude-700 bg-white rounded-lg p-3 border border-nude-200/50">
                {userRole === 'admin' && (
                  <p><span className="font-bold text-nude-950">👤 Admin:</span> Full Access to View, Control & Manage everything</p>
                )}
                {userRole === 'operator' && (
                  <p><span className="font-bold text-nude-950">⚙️ Operator:</span> Monitor & Control devices, View analytics</p>
                )}
                {userRole === 'viewer' && (
                  <p><span className="font-bold text-nude-950">👁️ Viewer:</span> Read-only dashboard access</p>
                )}
              </div>
            </div>

            {/* Logout Button - Expanded */}
            <button
              onClick={openLogoutConfirm}
              className="w-full rounded-lg font-semibold transition-all duration-300 bg-nude-700 text-white hover:bg-nude-900 active:scale-95 py-2.5 px-4"
            >
              Logout
            </button>
          </div>
        ) : (
          // Minimized View - Icons Only
          <div className="flex flex-col items-center gap-3">
            {/* Role Indicator Icon */}
            <div className="w-10 h-10 rounded-full text-white text-sm font-bold flex items-center justify-center shadow-sm" 
              style={{
                backgroundColor: userRole === 'admin' ? '#3A2D28' : userRole === 'operator' ? '#A48374' : '#CBAD8D'
              }}>
              {userRole === 'admin' ? '👤' : userRole === 'operator' ? '⚙️' : '👁️'}
            </div>
            
            {/* Logout Button - Icon Only */}
            <button
              onClick={openLogoutConfirm}
              className="w-10 h-10 rounded-lg transition-all duration-300 bg-nude-700 text-white hover:bg-nude-900 active:scale-90 flex items-center justify-center shadow-sm"
              title="Logout"
            >
              <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
              </svg>
            </button>
          </div>
        )}
      </div>

      {/* Logout Confirmation Modal */}
      {showLogoutModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="animate-in zoom-in" style={{ animationDuration: "300ms" }}>
            <div className="bg-white rounded-lg shadow-lg p-6 w-80 border border-nude-200">
              {/* Icon */}
              <div className="flex justify-center mb-4">
                <div className="w-12 h-12 rounded-full flex items-center justify-center" style={{ backgroundColor: '#EBE3DB' }}>
                  <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" style={{ color: '#3A2D28' }}>
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                  </svg>
                </div>
              </div>

              {/* Title */}
              <h3 className="text-lg font-semibold text-nude-950 text-center mb-2">
                Logout?
              </h3>

              {/* Message */}
              <p className="text-sm text-nude-600 text-center mb-6">
                Are you sure you want to logout from <span className="font-semibold">{currentUser?.email}</span>?
              </p>

              {/* Buttons */}
              <div className="flex gap-3">
                <button
                  onClick={() => setShowLogoutModal(false)}
                  className="flex-1 py-2 px-4 rounded-lg border-2 text-nude-950 font-semibold transition-colors duration-200"
                  style={{ borderColor: '#D1C7BD', backgroundColor: '#F1EDE6', hover: { backgroundColor: '#EBE3DB' } }}
                >
                  Cancel
                </button>
                <button
                  onClick={confirmLogout}
                  className="flex-1 py-2 px-4 rounded-lg text-white font-semibold active:scale-95 transition-all duration-200"
                  style={{ backgroundColor: '#3A2D28' }}
                  onMouseEnter={(e) => e.target.style.backgroundColor = '#2a1f1a'}
                  onMouseLeave={(e) => e.target.style.backgroundColor = '#3A2D28'}
                >
                  Yes, Logout
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <style>{`
        .scrollbar-hide::-webkit-scrollbar {
          display: none;
        }
      `}</style>
    </div>
  );
};
