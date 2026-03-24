import { auth, db } from "../firebase/config";
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  sendPasswordResetEmail,
} from "firebase/auth";
import { doc, setDoc, getDoc, collection, getDocs, updateDoc, deleteDoc } from "firebase/firestore";

// Authentication
export const loginUser = (email, password) =>
  signInWithEmailAndPassword(auth, email, password);

export const logoutUser = () => signOut(auth);

// Send password reset email
export const sendPasswordReset = async (email) => {
  try {
    await sendPasswordResetEmail(auth, email);
    return { success: true, message: "Password reset email sent successfully" };
  } catch (error) {
    throw error;
  }
};

// User Registration with Role Assignment
export const registerUser = async (email, password, name, role = "viewer") => {
  try {
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    const uid = userCredential.user.uid;

    // Create user document in Firestore
    const userDocRef = doc(db, "users", uid);
    await setDoc(userDocRef, {
      uid,
      email,
      name,
      role,
      permissions: getPermissionsForRole(role),
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    return userCredential.user;
  } catch (error) {
    throw error;
  }
};

// Create user as admin (doesn't log in the new user to prevent admin logout)
export const createUserAsAdmin = async (email, password, name, role = "viewer", adminEmail, adminPassword) => {
  const currentUser = auth.currentUser;
  
  try {
    // Create the new user
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    const uid = userCredential.user.uid;

    // Create user document in Firestore
    const userDocRef = doc(db, "users", uid);
    await setDoc(userDocRef, {
      uid,
      email,
      name,
      role,
      permissions: getPermissionsForRole(role),
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    // Re-login the admin to prevent logout
    if (currentUser && adminEmail && adminPassword) {
      await signInWithEmailAndPassword(auth, adminEmail, adminPassword);
    }

    return uid;
  } catch (error) {
    // Try to restore admin login if creation failed
    if (currentUser && adminEmail && adminPassword) {
      try {
        await signInWithEmailAndPassword(auth, adminEmail, adminPassword);
      } catch (e) {
        console.error("Failed to restore admin session:", e);
      }
    }
    throw error;
  }
};

// Get all users
export const getAllUsers = async () => {
  try {
    const usersCollection = collection(db, "users");
    const snapshot = await getDocs(usersCollection);
    return snapshot.docs.map((doc) => ({ uid: doc.id, ...doc.data() }));
  } catch (error) {
    console.error("Error fetching users:", error);
    throw error;
  }
};

// Get user by ID
export const getUserById = async (uid) => {
  try {
    const userDocRef = doc(db, "users", uid);
    const userDocSnap = await getDoc(userDocRef);
    if (userDocSnap.exists()) {
      return { uid: userDocSnap.id, ...userDocSnap.data() };
    }
    return null;
  } catch (error) {
    console.error("Error fetching user:", error);
    throw error;
  }
};

// Update user role
export const updateUserRole = async (uid, newRole) => {
  try {
    const userDocRef = doc(db, "users", uid);
    const permissions = getPermissionsForRole(newRole);
    await updateDoc(userDocRef, {
      role: newRole,
      permissions: permissions,
      updatedAt: new Date(),
    });
  } catch (error) {
    console.error("Error updating user role:", error);
    throw error;
  }
};

// Delete user
export const deleteUser = async (uid) => {
  try {
    const userDocRef = doc(db, "users", uid);
    await deleteDoc(userDocRef);
  } catch (error) {
    console.error("Error deleting user:", error);
    throw error;
  }
};

// Get Permissions for Role
const getPermissionsForRole = (role) => {
  const rolePermissions = {
    admin: [
      "view_dashboard",
      "control_relay",
      "view_analytics",
      "manage_users",
      "manage_devices",
    ],
    operator: ["view_dashboard", "control_relay", "view_analytics"],
    viewer: ["view_dashboard"],
  };
  return rolePermissions[role] || [];
};

// Get all roles available
export const getAllRoles = () => {
  return [
    {
      id: "admin",
      name: "Administrator",
      description: "Full access to all features",
      permissions: ["view_dashboard", "control_relay", "view_analytics", "manage_users", "manage_devices"],
    },
    {
      id: "operator",
      name: "Operator",
      description: "Monitor and control devices, view analytics",
      permissions: ["view_dashboard", "control_relay", "view_analytics"],
    },
    {
      id: "viewer",
      name: "Viewer",
      description: "Read-only access to dashboard",
      permissions: ["view_dashboard"],
    },
  ];
};