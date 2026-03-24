import http from "node:http";
import crypto from "node:crypto";
import admin from "firebase-admin";

const PORT = Number(process.env.BRIDGE_PORT || 8080);
const PROJECT_ID = process.env.FIREBASE_PROJECT_ID || "iot-dashboard-c074b";
const AUTO_REGISTER = String(process.env.ANEDYA_AUTO_REGISTER || "true").toLowerCase() === "true";

const sendJson = (res, statusCode, payload) => {
  res.writeHead(statusCode, {
    "Content-Type": "application/json",
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET,POST,OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type,x-anedya-connection-key,x-device-key",
  });
  res.end(JSON.stringify(payload));
};

const sha256 = (value = "") => {
  return crypto.createHash("sha256").update(String(value).trim()).digest("hex");
};

const maskConnectionKey = (rawKey = "") => {
  if (!rawKey) return "";
  const clean = String(rawKey).trim();
  if (clean.length <= 8) return "••••••••";
  return `${clean.slice(0, 4)}••••••${clean.slice(-4)}`;
};

const parseTimestamp = (input) => {
  if (!input) return admin.firestore.Timestamp.now();

  if (typeof input === "number") {
    // Accept both seconds and milliseconds
    const millis = input < 1_000_000_000_000 ? input * 1000 : input;
    return admin.firestore.Timestamp.fromMillis(millis);
  }

  const parsedDate = new Date(input);
  if (!Number.isNaN(parsedDate.getTime())) {
    return admin.firestore.Timestamp.fromDate(parsedDate);
  }

  return admin.firestore.Timestamp.now();
};

const initFirebaseAdmin = () => {
  if (admin.apps.length) {
    return;
  }

  try {
    const serviceAccountJson = process.env.FIREBASE_SERVICE_ACCOUNT_JSON;

    if (serviceAccountJson) {
      const credential = admin.credential.cert(JSON.parse(serviceAccountJson));
      admin.initializeApp({ credential, projectId: PROJECT_ID });
      console.log("[bridge] Firebase Admin initialized using FIREBASE_SERVICE_ACCOUNT_JSON");
      return;
    }

    // Fallback to ADC (GOOGLE_APPLICATION_CREDENTIALS or gcloud auth)
    admin.initializeApp({ projectId: PROJECT_ID });
    console.log("[bridge] Firebase Admin initialized using Application Default Credentials");
  } catch (error) {
    console.error("[bridge] Firebase Admin init failed:", error.message);
    console.error("[bridge] Set GOOGLE_APPLICATION_CREDENTIALS or FIREBASE_SERVICE_ACCOUNT_JSON.");
    process.exit(1);
  }
};

initFirebaseAdmin();
const db = admin.firestore();

const handleIngest = async (req, res) => {
  let bodyRaw = "";

  req.on("data", (chunk) => {
    bodyRaw += chunk;
  });

  req.on("end", async () => {
    try {
      const body = bodyRaw ? JSON.parse(bodyRaw) : {};
      const nodeId = body.nodeId || body.deviceId || body.externalNodeId;
      const telemetry = body.telemetry || body.data || body;
      const connectionKey =
        body.connectionKey ||
        req.headers["x-anedya-connection-key"] ||
        req.headers["x-device-key"];

      if (!nodeId) {
        sendJson(res, 400, { ok: false, error: "nodeId (or deviceId) is required" });
        return;
      }

      const deviceRef = db.collection("devices").doc(String(nodeId));
      const deviceSnap = await deviceRef.get();

      if (!deviceSnap.exists && !AUTO_REGISTER) {
        sendJson(res, 404, {
          ok: false,
          error: "Device mapping not found and auto-register is disabled.",
        });
        return;
      }

      const device = deviceSnap.data() || {};
      const storedHash = device.connectionKeyHash || "";

      if (storedHash) {
        if (!connectionKey) {
          sendJson(res, 401, { ok: false, error: "Connection key required" });
          return;
        }

        const incomingHash = sha256(connectionKey);
        if (incomingHash !== storedHash) {
          sendJson(res, 401, { ok: false, error: "Invalid connection key" });
          return;
        }
      }

      const ts = parseTimestamp(telemetry.timestamp);
      const updatePayload = {
        name: device.name || body.nodeName || `Node ${String(nodeId).slice(0, 8)}`,
        type: device.type || body.nodeType || "sensor",
        externalNodeId: String(nodeId),
        source: "anedya",
        status: typeof telemetry.status === "string" ? telemetry.status.toLowerCase() : "online",
        updatedAt: admin.firestore.Timestamp.now(),
        lastUpdated: ts,
      };

      if (!storedHash && connectionKey) {
        updatePayload.connectionKeyHint = maskConnectionKey(connectionKey);
        updatePayload.connectionKeyHash = sha256(connectionKey);
      }

      if (typeof telemetry.temperature === "number") {
        updatePayload.temperature = telemetry.temperature;
      }

      if (typeof telemetry.humidity === "number") {
        updatePayload.humidity = telemetry.humidity;
      }

      if (typeof telemetry.relayState === "boolean") {
        updatePayload.relayState = telemetry.relayState;
      }

      await deviceRef.set(updatePayload, { merge: true });

      await db.collection("deviceData").add({
        deviceId: String(nodeId),
        source: "anedya",
        temperature: typeof telemetry.temperature === "number" ? telemetry.temperature : null,
        humidity: typeof telemetry.humidity === "number" ? telemetry.humidity : null,
        relayState: typeof telemetry.relayState === "boolean" ? telemetry.relayState : null,
        status: updatePayload.status,
        timestamp: ts,
        createdAt: admin.firestore.Timestamp.now(),
      });

      sendJson(res, 200, { ok: true, nodeId, message: "Telemetry ingested" });
    } catch (error) {
      sendJson(res, 500, { ok: false, error: error.message || "Internal error" });
    }
  });
};

const server = http.createServer(async (req, res) => {
  if (req.method === "OPTIONS") {
    sendJson(res, 204, { ok: true });
    return;
  }

  if (req.method === "GET" && req.url === "/health") {
    sendJson(res, 200, { ok: true, projectId: PROJECT_ID, mode: "local-bridge" });
    return;
  }

  if (req.method === "POST" && req.url === "/ingest/anedya") {
    await handleIngest(req, res);
    return;
  }

  sendJson(res, 404, { ok: false, error: "Not found" });
});

server.listen(PORT, () => {
  console.log(`[bridge] Listening on http://localhost:${PORT}`);
  console.log("[bridge] Endpoints: GET /health, POST /ingest/anedya");
});
