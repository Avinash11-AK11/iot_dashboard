import React from "react";

export const UserCard = ({ user, onChangeRole, onDelete, roles }) => {
  return (
    <div className="rounded-2xl border border-nude-200 bg-gradient-to-br from-white via-nude-50 to-white p-5 shadow-md transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg">
      <div className="mb-4 border-b border-nude-200 pb-4">
        <h3 className="text-xl font-bold text-nude-950">{user.name}</h3>
        <p className="mt-1 text-sm text-nude-700 break-all">{user.email}</p>
      </div>

      <div className="mb-4">
        <label className="text-xs font-semibold uppercase tracking-wide text-nude-700">Role</label>
        <select
          value={user.role}
          onChange={(e) => onChangeRole(user.uid, e.target.value)}
          className="mt-2 w-full rounded-xl border-2 border-nude-300 bg-white px-3 py-2.5 text-nude-950 focus:outline-none"
        >
          {roles.map((role) => (
            <option key={role.id} value={role.id}>
              {role.name}
            </option>
          ))}
        </select>
      </div>

      <div className="mb-5 rounded-lg border border-nude-200 bg-white p-3 text-xs text-nude-700">
        <p className="font-semibold text-nude-800">Permissions</p>
        <p className="mt-1 leading-relaxed">{user.permissions?.join(", ") || "None"}</p>
      </div>

      <div className="flex gap-2">
        <button
          onClick={() => onDelete(user.uid)}
          className="flex-1 rounded-xl border-2 border-nude-300 bg-white px-3 py-2.5 text-sm font-semibold text-nude-950 transition-all duration-200 hover:border-nude-700 hover:bg-nude-100"
        >
          Delete User
        </button>
      </div>
    </div>
  );
};

export const StatCard = ({ title, value, icon, color = "nude-500" }) => {
  const bgColorMap = {
    "nude-700": "bg-nude-700",
    "nude-500": "bg-nude-500",
    "nude-400": "bg-nude-400",
    "green-500": "bg-green-500",
    "red-500": "bg-red-500",
  };

  return (
    <div className="rounded-lg border border-nude-200 bg-white shadow-sm hover:shadow-md transition-shadow duration-300">
      <div className="p-6">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <p className="text-xs font-semibold text-nude-600 uppercase tracking-wide mb-2">{title}</p>
            <p className="text-3xl font-bold text-nude-950">{value}</p>
          </div>
          {icon && (
            <div className={`rounded-lg ${bgColorMap[color] || bgColorMap["nude-700"]} p-3 text-white`}>
              {icon}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export const Modal = ({ isOpen, title, onClose, children }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-40 backdrop-blur-sm p-4">
      <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl bg-gradient-to-br from-white via-nude-50 to-white p-8 shadow-2xl border border-nude-200">
        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-2xl font-bold text-nude-950">{title}</h2>
          <button
            onClick={onClose}
            className="rounded-full hover:bg-nude-100 p-2 text-nude-700 hover:text-nude-950 transition-all duration-200"
          >
            <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
        <div className="text-nude-950">
          {children}
        </div>
      </div>
    </div>
  );
};

export const LoadingSpinner = () => {
  return (
    <div className="flex h-screen items-center justify-center bg-nude-50">
      <div className="text-center">
        <div className="mb-4 h-12 w-12 animate-spin rounded-full border-4 border-nude-300 border-t-nude-700 mx-auto"></div>
        <p className="text-nude-700">Loading...</p>
      </div>
    </div>
  );
};
