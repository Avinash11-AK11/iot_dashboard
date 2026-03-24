import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

// ⚠️ IMPORTANT: Replace with your actual Firebase config from Firebase Console
// Get your config from: https://console.firebase.google.com/project/YOUR-PROJECT/settings/general

const firebaseConfig = {
  apiKey: "AIzaSyB2jXmWkd5YIXGkW4En5HYIAHr4qFleVXc",
  authDomain: "iot-dashboard-c074b.firebaseapp.com",
  projectId: "iot-dashboard-c074b",
  storageBucket: "iot-dashboard-c074b.firebasestorage.app",
  messagingSenderId: "140603916044",
  appId: "1:140603916044:web:db061acfab42725ac89329",
  measurementId: "G-QYFEL8XVTM"
};

// Check if Firebase config is properly set
const isConfigured = 
  firebaseConfig.apiKey && 
  firebaseConfig.apiKey !== "YOUR_API_KEY" &&
  firebaseConfig.projectId &&
  firebaseConfig.projectId !== "YOUR_PROJECT_ID";

if (typeof window !== "undefined" && isConfigured) {
  console.log("✅ Firebase configured successfully!");
}

let app, auth, db;

try {
  app = initializeApp(firebaseConfig);
  auth = getAuth(app);
  db = getFirestore(app);
  console.log("🔥 Firebase, Auth, and Firestore initialized successfully");
} catch (error) {
  console.error("Firebase initialization error:", error);
}

export { auth, db, app, isConfigured };