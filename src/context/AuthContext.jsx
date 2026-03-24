import React, { createContext, useContext, useEffect, useState } from "react";
import { auth, db, isConfigured } from "../firebase/config";
import {
  onAuthStateChanged,
  signOut,
  setPersistence,
  browserLocalPersistence,
} from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [userRole, setUserRole] = useState(null);
  const [userPermissions, setUserPermissions] = useState([]);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!isConfigured) {
      // Firebase not configured, don't try to connect
      setLoading(false);
      return;
    }

    try {
      setPersistence(auth, browserLocalPersistence);

      const unsubscribe = onAuthStateChanged(
        auth,
        async (user) => {
          try {
            if (user) {
              // Get user data from Firestore
              const userDocRef = doc(db, "users", user.uid);
              const userDocSnap = await getDoc(userDocRef);

              if (userDocSnap.exists()) {
                const userData = userDocSnap.data();
                setCurrentUser(user);
                setUserRole(userData.role || "viewer");
                setUserPermissions(userData.permissions || []);
              } else {
                // If user document doesn't exist, set default role
                setCurrentUser(user);
                setUserRole("viewer");
                setUserPermissions(["view_dashboard"]);
              }
            } else {
              setCurrentUser(null);
              setUserRole(null);
              setUserPermissions([]);
            }
            setLoading(false);
          } catch (err) {
            console.error("Auth state change error:", err);
            setError(err.message);
            setLoading(false);
          }
        },
        (err) => {
          console.error("Auth listener error:", err);
          setError(err.message);
          setLoading(false);
        }
      );

      return unsubscribe;
    } catch (err) {
      console.error("Auth setup error:", err);
      setError(err.message);
      setLoading(false);
    }
  }, []);

  const logout = async () => {
    try {
      await signOut(auth);
      setCurrentUser(null);
      setUserRole(null);
      setUserPermissions([]);
    } catch (error) {
      console.error("Logout error:", error);
    }
  };

  const hasPermission = (permission) => {
    return userPermissions.includes(permission) || userRole === "admin";
  };

  const hasRole = (role) => {
    return userRole === role;
  };

  const value = {
    currentUser,
    loading,
    userRole,
    userPermissions,
    logout,
    hasPermission,
    hasRole,
    error,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
