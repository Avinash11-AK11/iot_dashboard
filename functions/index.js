import { onRequest } from "firebase-functions/v2/https";
import { logger } from "firebase-functions";
import admin from "firebase-admin";
import crypto from "node:crypto";

if (!admin.apps.length) {
  admin.initializeApp();
}

const db = admin.firestore();

const sha256 = (value = "") => {
  return crypto.createHash("sha256").update(String(value).trim()).digest("hex");
};

const parseTimestamp = (input) => {
  if (!input) return admin.firestore.Timestamp.now();

  if (typeof input === "number") {
    return admin.firestore.Timestamp.fromMillis(input);
  }

  const date = new Date(input);
  if (!Number.isNaN(date.getTime())) {
    return admin.firestore.Timestamp.fromDate(date);
  }

  return admin.firestore.Timestamp.now();
};

export const ingestAnedyaTelemetry = onRequest(
  {
    region: "asia-south1",
    cors: true,
    timeoutSeconds: 60,
    memory: "256MiB",
  },
  async (req, res) => {
    if (req.method !== "POST") {
      res.status(405).json({ ok: false, error: "Method not allowed" });
      return;
    }

    try {
      const body = req.body || {};

      // Supports both flattened and nested telemetry payloads.
      const nodeId = body.nodeId || body.deviceId || body.externalNodeId;
      const telemetry = body.telemetry || body.data || body;
      const connectionKey =
        body.connectionKey ||
        req.headers["x-anedya-connection-key"] ||
        req.headers["x-device-key"];

      if (!nodeId) {
        res.status(400).json({ ok: false, error: "nodeId (or deviceId) is required" });
        return;
      }

      const deviceRef = db.collection("devices").doc(String(nodeId));
      const deviceSnap = await deviceRef.get();

      if (!deviceSnap.exists) {
        res.status(404).json({ ok: false, error: "Device mapping not found. Add device first in dashboard." });
        return;
      }

      const deviceData = deviceSnap.data() || {};
      const storedKeyHash = deviceData.connectionKeyHash || "";

      // Verify key if hash exists on mapped device.
      if (storedKeyHash) {
        if (!connectionKey) {
          res.status(401).json({ ok: false, error: "Connection key required" });
          return;
        }

        const incomingHash = sha256(connectionKey);
        if (incomingHash !== storedKeyHash) {
          res.status(401).json({ ok: false, error: "Invalid connection key" });
          return;
        }
      }

      const updatePayload = {
        updatedAt: admin.firestore.Timestamp.now(),
        lastUpdated: parseTimestamp(telemetry.timestamp),
        source: "anedya",
      };

      if (typeof telemetry.temperature === "number") {
        updatePayload.temperature = telemetry.temperature;
      }

      if (typeof telemetry.humidity === "number") {
        updatePayload.humidity = telemetry.humidity;
      }

      if (typeof telemetry.relayState === "boolean") {
        updatePayload.relayState = telemetry.relayState;
      }

      if (typeof telemetry.status === "string" && telemetry.status.trim()) {
        updatePayload.status = telemetry.status.trim().toLowerCase();
      } else {
        updatePayload.status = "online";
      }

      await deviceRef.set(updatePayload, { merge: true });

      await db.collection("deviceData").add({
        deviceId: String(nodeId),
        temperature: typeof telemetry.temperature === "number" ? telemetry.temperature : null,
        humidity: typeof telemetry.humidity === "number" ? telemetry.humidity : null,
        relayState: typeof telemetry.relayState === "boolean" ? telemetry.relayState : null,
        status: updatePayload.status,
        source: "anedya",
        timestamp: parseTimestamp(telemetry.timestamp),
        createdAt: admin.firestore.Timestamp.now(),
      });

      res.status(200).json({ ok: true, nodeId, message: "Telemetry ingested" });
    } catch (error) {
      logger.error("ingestAnedyaTelemetry failed", error);
      res.status(500).json({ ok: false, error: error?.message || "Internal server error" });
    }
  }
);
