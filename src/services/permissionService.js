import { db } from "../firebase/config";
import { collection, getDocs, doc, getDoc, setDoc, updateDoc } from "firebase/firestore";

// Define all available permissions
const PERMISSIONS = {
  VIEW_DASHBOARD: "view_dashboard",
  CONTROL_RELAY: "control_relay",
  VIEW_ANALYTICS: "view_analytics",
  MANAGE_USERS: "manage_users",
  MANAGE_DEVICES: "manage_devices",
};

// Define roles with their permissions
const ROLE_DEFINITIONS = {
  admin: {
    name: "Administrator",
    description: "Full access to all features and user management",
    color: "bg-nude-950",
    permissions: [
      PERMISSIONS.VIEW_DASHBOARD,
      PERMISSIONS.CONTROL_RELAY,
      PERMISSIONS.VIEW_ANALYTICS,
      PERMISSIONS.MANAGE_USERS,
      PERMISSIONS.MANAGE_DEVICES,
    ],
  },
  operator: {
    name: "Operator",
    description: "Monitor and control devices, view analytics",
    color: "bg-nude-700",
    permissions: [
      PERMISSIONS.VIEW_DASHBOARD,
      PERMISSIONS.CONTROL_RELAY,
      PERMISSIONS.VIEW_ANALYTICS,
    ],
  },
  viewer: {
    name: "Viewer",
    description: "Read-only access to dashboard and analytics",
    color: "bg-nude-500",
    permissions: [
      PERMISSIONS.VIEW_DASHBOARD,
      PERMISSIONS.VIEW_ANALYTICS,
    ],
  },
};

// Get all permissions
export const getAllPermissions = () => {
  return Object.values(PERMISSIONS);
};

// Get all roles
export const getAllRoles = () => {
  return Object.entries(ROLE_DEFINITIONS).map(([key, value]) => ({
    id: key,
    ...value,
  }));
};

// Get role details
export const getRoleDetails = (role) => {
  return ROLE_DEFINITIONS[role] || null;
};

// Get permissions for role
export const getPermissionsForRole = (role) => {
  return ROLE_DEFINITIONS[role]?.permissions || [];
};

// Check if user has permission
export const hasPermission = (userPermissions, permission) => {
  return userPermissions.includes(permission);
};

// Check if user has any of the permissions
export const hasAnyPermission = (userPermissions, permissions) => {
  return permissions.some((p) => userPermissions.includes(p));
};

// Check if user has all permissions
export const hasAllPermissions = (userPermissions, permissions) => {
  return permissions.every((p) => userPermissions.includes(p));
};
