import { db } from "../firebase/config";
import {
  collection,
  getDocs,
  doc,
  getDoc,
  setDoc,
  updateDoc,
  query,
  where,
  addDoc,
  Timestamp,
  onSnapshot,
  orderBy,
  limit,
} from "firebase/firestore";

// Validate and sanitize device data
const validateDevice = (deviceData) => {
  return {
    id: deviceData.id || "",
    name: deviceData.name || "Unknown Device",
    type: deviceData.type || "unknown",
    status: deviceData.status || "offline",
    source: deviceData.source || "manual",
    externalNodeId: deviceData.externalNodeId || "",
    connectionKeyHint: deviceData.connectionKeyHint || "",
    connectionKeyHash: deviceData.connectionKeyHash || "",
    temperature: deviceData.temperature,
    humidity: deviceData.humidity,
    relayState: deviceData.relayState ?? false,
    createdAt: deviceData.createdAt,
    updatedAt: deviceData.updatedAt,
    lastUpdated: deviceData.lastUpdated,
    ...deviceData,
  };
};

const maskConnectionKey = (rawKey = "") => {
  if (!rawKey) return "";
  const cleanKey = String(rawKey).trim();
  if (cleanKey.length <= 8) return "••••••••";
  return `${cleanKey.slice(0, 4)}••••••${cleanKey.slice(-4)}`;
};

const hashConnectionKey = async (rawKey = "") => {
  const cleanKey = String(rawKey || "").trim();
  if (!cleanKey) return "";

  // Browser-safe SHA-256 hash for key verification in backend bridge.
  if (typeof window !== "undefined" && window.crypto?.subtle) {
    const msgBuffer = new TextEncoder().encode(cleanKey);
    const hashBuffer = await window.crypto.subtle.digest("SHA-256", msgBuffer);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map((b) => b.toString(16).padStart(2, "0")).join("");
  }

  return "";
};

// Get all devices
export const getDevices = async () => {
  try {
    const devicesRef = collection(db, "devices");
    const snapshot = await getDocs(devicesRef);
    return snapshot.docs.map((doc) => validateDevice({ id: doc.id, ...doc.data() }));
  } catch (error) {
    console.error("Error fetching devices:", error);
    throw error;
  }
};

// Get single device
export const getDeviceById = async (deviceId) => {
  try {
    const deviceRef = doc(db, "devices", deviceId);
    const snapshot = await getDoc(deviceRef);
    if (snapshot.exists()) {
      return validateDevice({ id: snapshot.id, ...snapshot.data() });
    }
    return null;
  } catch (error) {
    console.error("Error fetching device:", error);
    throw error;
  }
};

// Create device
export const createDevice = async (deviceData) => {
  try {
    const { connectionKey, ...restDeviceData } = deviceData;
    const connectionKeyHash = await hashConnectionKey(connectionKey);

    const payload = {
      ...restDeviceData,
      status: "offline",
      source: deviceData.source || "manual",
      externalNodeId: deviceData.externalNodeId || "",
      connectionKeyHint: deviceData.source === "anedya" ? maskConnectionKey(connectionKey) : "",
      connectionKeyHash: deviceData.source === "anedya" ? connectionKeyHash : "",
      temperature: null,
      humidity: null,
      relayState: false,
      createdAt: Timestamp.now(),
      updatedAt: Timestamp.now(),
      lastUpdated: Timestamp.now(),
    };

    // For external cloud devices, keep Firestore doc ID aligned with external node ID.
    if (payload.source === "anedya" && payload.externalNodeId) {
      const externalRef = doc(db, "devices", payload.externalNodeId);
      await setDoc(externalRef, payload, { merge: true });
      return payload.externalNodeId;
    }

    const docRef = await addDoc(collection(db, "devices"), payload);
    return docRef.id;
  } catch (error) {
    console.error("Error creating device:", error);
    throw error;
  }
};

// Realtime devices subscription for live dashboard updates
export const subscribeToDevices = (onData, onError) => {
  const devicesRef = collection(db, "devices");

  return onSnapshot(
    devicesRef,
    (snapshot) => {
      const devices = snapshot.docs.map((docItem) => {
        const raw = docItem.data();
        const missingFieldsPatch = {};

        if (raw.temperature === undefined) missingFieldsPatch.temperature = null;
        if (raw.humidity === undefined) missingFieldsPatch.humidity = null;
        if (raw.relayState === undefined) missingFieldsPatch.relayState = false;
        if (raw.source === undefined) missingFieldsPatch.source = "manual";
        if (raw.externalNodeId === undefined) missingFieldsPatch.externalNodeId = "";
        if (raw.connectionKeyHint === undefined) missingFieldsPatch.connectionKeyHint = "";
        if (raw.connectionKeyHash === undefined) missingFieldsPatch.connectionKeyHash = "";
        if (raw.lastUpdated === undefined)
          missingFieldsPatch.lastUpdated = raw.updatedAt || raw.createdAt || Timestamp.now();

        if (Object.keys(missingFieldsPatch).length > 0) {
          setDoc(doc(db, "devices", docItem.id), missingFieldsPatch, { merge: true }).catch((err) => {
            console.error("Failed to backfill device schema:", err);
          });
        }

        return validateDevice({ id: docItem.id, ...raw, ...missingFieldsPatch });
      });
      onData(devices);
    },
    (error) => {
      console.error("Realtime devices subscription error:", error);
      if (onError) onError(error);
    }
  );
};

// Realtime history subscription for selected device charts
export const subscribeToDeviceData = (deviceId, limitCount = 100, onData, onError) => {
  if (!deviceId) {
    return () => {};
  }

  const dataRef = collection(db, "deviceData");
  const dataQuery = query(dataRef, where("deviceId", "==", deviceId));

  return onSnapshot(
    dataQuery,
    (snapshot) => {
      const history = snapshot.docs
        .map((docItem) => ({
          id: docItem.id,
          ...docItem.data(),
          timestamp: docItem.data().timestamp?.toDate?.() || new Date(0),
        }))
        .sort((a, b) => a.timestamp - b.timestamp)
        .slice(-limitCount);

      onData(history);
    },
    (error) => {
      console.error("Realtime device data subscription error:", error);
      if (onError) onError(error);
    }
  );
};

// Realtime latest telemetry map keyed by deviceId
export const subscribeToLatestTelemetry = (onData, onError) => {
  const dataRef = collection(db, "deviceData");
  const telemetryQuery = query(dataRef, orderBy("timestamp", "desc"), limit(500));

  return onSnapshot(
    telemetryQuery,
    (snapshot) => {
      const latestByDevice = {};

      snapshot.docs.forEach((docItem) => {
        const row = docItem.data();
        const deviceId = row.deviceId;
        if (!deviceId) return;

        if (!latestByDevice[deviceId]) {
          latestByDevice[deviceId] = {
            temperature: row.temperature,
            humidity: row.humidity,
            relayState: row.relayState,
            status: row.status,
            lastUpdated: row.timestamp,
          };
        }
      });

      onData(latestByDevice);
    },
    (error) => {
      console.error("Realtime latest telemetry subscription error:", error);
      if (onError) onError(error);
    }
  );
};

// Update device
export const updateDevice = async (deviceId, updateData) => {
  try {
    const deviceRef = doc(db, "devices", deviceId);
    await updateDoc(deviceRef, {
      ...updateData,
      updatedAt: Timestamp.now(),
    });
  } catch (error) {
    console.error("Error updating device:", error);
    throw error;
  }
};

// Add device data (historical)
export const addDeviceData = async (deviceId, data) => {
  try {
    const dataRef = collection(db, "deviceData");
    const docRef = await addDoc(dataRef, {
      deviceId,
      ...data,
      timestamp: Timestamp.now(),
    });
    return docRef.id;
  } catch (error) {
    console.error("Error adding device data:", error);
    throw error;
  }
};

// Get historical device data with limit
export const getDeviceDataHistory = async (deviceId, limitCount = 100) => {
  try {
    const dataRef = collection(db, "deviceData");
    const q = query(
      dataRef,
      where("deviceId", "==", deviceId)
    );
    const snapshot = await getDocs(q);
    return snapshot.docs
      .map((doc) => ({ id: doc.id, ...doc.data() }))
      .sort((a, b) => {
        const timeA = a.timestamp?.toDate?.() || new Date(0);
        const timeB = b.timestamp?.toDate?.() || new Date(0);
        return timeB - timeA;
      })
      .slice(0, limitCount)
      .reverse();
  } catch (error) {
    console.error("Error loading device history:", error);
    throw error;
  }
};

// Get device data for last N hours
export const getDeviceDataByTime = async (deviceId, hours = 24) => {
  try {
    const dataRef = collection(db, "deviceData");
    const timeAgo = new Date(Date.now() - hours * 60 * 60 * 1000);

    const q = query(
      dataRef,
      where("deviceId", "==", deviceId)
    );

    const snapshot = await getDocs(q);
    return snapshot.docs
      .map((doc) => ({
        id: doc.id,
        ...doc.data(),
        timestamp: doc.data().timestamp?.toDate?.() || new Date(),
      }))
      .filter((doc) => doc.timestamp >= timeAgo)
      .sort((a, b) => a.timestamp - b.timestamp);
  } catch (error) {
    console.error("Error fetching device data by time:", error);
    throw error;
  }
};

// Update device relay state
export const updateRelayState = async (deviceId, relayState) => {
  try {
    await updateDevice(deviceId, {
      relayState,
      lastUpdated: Timestamp.now(),
    });

    // Also add this state change to history
    await addDeviceData(deviceId, {
      relayState,
      eventType: "relay_control",
    });
  } catch (error) {
    console.error("Error updating relay state:", error);
    throw error;
  }
};

// Get device status summary
export const getDeviceStatusSummary = async () => {
  try {
    const devices = await getDevices();
    const online = devices.filter((d) => d.status === "online").length;
    const offline = devices.filter((d) => d.status === "offline").length;

    return {
      total: devices.length,
      online,
      offline,
      devices,
    };
  } catch (error) {
    console.error("Error getting device status summary:", error);
    throw error;
  }
};