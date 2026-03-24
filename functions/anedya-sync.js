import admin from "firebase-admin";
import fs from "node:fs";

const SYNC_INTERVAL_MS = Number(process.env.ANEDYA_SYNC_INTERVAL_MS || 3000);
const PROJECT_ID = process.env.FIREBASE_PROJECT_ID || "iot-dashboard-c074b";
const ANEDYA_PULL_URL_TEMPLATE = process.env.ANEDYA_PULL_URL_TEMPLATE || "";
const ANEDYA_HEADERS_JSON = process.env.ANEDYA_HEADERS_JSON || "{}";
const ANEDYA_NODES_URL = process.env.ANEDYA_NODES_URL || "";
const ANEDYA_NODES_METHOD = String(process.env.ANEDYA_NODES_METHOD || "GET").toUpperCase();
const ANEDYA_NODES_BODY_JSON = process.env.ANEDYA_NODES_BODY_JSON || "";
const ANEDYA_NODE_IDS = process.env.ANEDYA_NODE_IDS || "";
const ANEDYA_USE_PLATFORM_API =
  String(process.env.ANEDYA_USE_PLATFORM_API || "false").toLowerCase() === "true";
const ANEDYA_BASE_URL = process.env.ANEDYA_BASE_URL || "https://api.ap-in-1.anedya.io/v1";
const ANEDYA_VARIABLE_TEMP = process.env.ANEDYA_VARIABLE_TEMP || "temperature";
const ANEDYA_VARIABLE_HUMIDITY = process.env.ANEDYA_VARIABLE_HUMIDITY || "humidity";
const ANEDYA_VARIABLE_RELAY = process.env.ANEDYA_VARIABLE_RELAY || "relayState";
const ANEDYA_VARIABLE_STATUS = process.env.ANEDYA_VARIABLE_STATUS || "status";
const AUTO_REGISTER = String(process.env.ANEDYA_AUTO_REGISTER || "true").toLowerCase() === "true";

const TEMP_PATH = process.env.ANEDYA_TEMP_PATH || "temperature";
const HUMIDITY_PATH = process.env.ANEDYA_HUMIDITY_PATH || "humidity";
const RELAY_PATH = process.env.ANEDYA_RELAY_PATH || "relayState";
const STATUS_PATH = process.env.ANEDYA_STATUS_PATH || "status";
const TIMESTAMP_PATH = process.env.ANEDYA_TIMESTAMP_PATH || "timestamp";
const NODE_ID_PATH = process.env.ANEDYA_NODE_ID_PATH || "nodeId";
const NODE_NAME_PATH = process.env.ANEDYA_NODE_NAME_PATH || "nodeName";
const NODE_TYPE_PATH = process.env.ANEDYA_NODE_TYPE_PATH || "nodeType";
const SERVICE_ACCOUNT_PATH = process.env.FIREBASE_SERVICE_ACCOUNT_PATH || "";

const logPrefix = "[anedya-sync]";

const hasPlaceholder = (value) => {
  if (!value) return false;
  const lower = String(value).toLowerCase();
  return (
    lower.includes("put_anedya") ||
    lower.includes("your_token") ||
    lower.includes("<token>") ||
    lower.includes("your_connection_key")
  );
};

const getByPath = (obj, path) => {
  if (!obj || !path) return undefined;
  return path.split(".").reduce((acc, key) => {
    if (acc === undefined || acc === null) return undefined;
    return acc[key];
  }, obj);
};

const toNumberOrNull = (value) => {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value === "string" && value.trim() !== "") {
    const parsed = Number(value);
    if (Number.isFinite(parsed)) return parsed;
  }
  return null;
};

const toBooleanOrNull = (value) => {
  if (typeof value === "boolean") return value;
  if (typeof value === "number") return value !== 0;
  if (typeof value === "string") {
    const lower = value.trim().toLowerCase();
    if (["true", "1", "on", "active", "activated"].includes(lower)) return true;
    if (["false", "0", "off", "inactive", "deactivated"].includes(lower)) return false;
  }
  return null;
};

const parseStatus = (value) => {
  if (typeof value === "boolean") return value ? "online" : "offline";
  if (typeof value !== "string") return "online";
  const lower = value.trim().toLowerCase();
  return lower || "online";
};

const parseTimestamp = (value) => {
  if (!value) return admin.firestore.Timestamp.now();

  if (typeof value === "number") {
    const millis = value < 1_000_000_000_000 ? value * 1000 : value;
    return admin.firestore.Timestamp.fromMillis(millis);
  }

  const asDate = new Date(value);
  if (!Number.isNaN(asDate.getTime())) {
    return admin.firestore.Timestamp.fromDate(asDate);
  }

  return admin.firestore.Timestamp.now();
};

const parseTimestampMillisOrIso = (value) => {
  if (!value) return Date.now();
  if (typeof value === "number") return value < 1_000_000_000_000 ? value * 1000 : value;
  const dt = new Date(value);
  if (!Number.isNaN(dt.getTime())) return dt.getTime();
  return Date.now();
};

const resolveTelemetryPayload = (responseJson) => {
  if (!responseJson) return null;

  if (responseJson.telemetry) return responseJson.telemetry;
  if (responseJson.data?.telemetry) return responseJson.data.telemetry;
  if (responseJson.data && typeof responseJson.data === "object") return responseJson.data;
  return responseJson;
};

const resolveNodeList = (responseJson) => {
  if (Array.isArray(responseJson)) return responseJson;
  if (Array.isArray(responseJson?.nodes)) return responseJson.nodes;
  if (Array.isArray(responseJson?.data?.nodes)) return responseJson.data.nodes;
  if (Array.isArray(responseJson?.data)) return responseJson.data;
  return [];
};

const normalizeBaseUrl = (url) => String(url || "").replace(/\/+$/, "");

const getScalar = (obj, keys) => {
  for (const key of keys) {
    const value = getByPath(obj, key);
    if (value !== undefined && value !== null) return value;
  }
  return undefined;
};

const normalizeKey = (value) => String(value || "").trim().toLowerCase();

const looksLikeId = (value) => {
  if (value === null || value === undefined) return false;
  const str = String(value).trim();
  return str.length > 10;
};

const shouldUsePlatformApi = () => {
  if (ANEDYA_USE_PLATFORM_API) return true;
  return !ANEDYA_PULL_URL_TEMPLATE;
};

const getHeaders = () => {
  try {
    const parsed = JSON.parse(ANEDYA_HEADERS_JSON);
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    console.error(`${logPrefix} Invalid ANEDYA_HEADERS_JSON. Use valid JSON string.`);
    return {};
  }
};

const ANEDYA_HEADERS = getHeaders();

const getNodesRequestBody = () => {
  if (!ANEDYA_NODES_BODY_JSON) return undefined;
  try {
    return JSON.parse(ANEDYA_NODES_BODY_JSON);
  } catch {
    console.error(`${logPrefix} Invalid ANEDYA_NODES_BODY_JSON. Use valid JSON string.`);
    return undefined;
  }
};

const initAdmin = () => {
  if (admin.apps.length) return;

  const serviceAccountJson = process.env.FIREBASE_SERVICE_ACCOUNT_JSON;

  if (SERVICE_ACCOUNT_PATH) {
    const raw = fs.readFileSync(SERVICE_ACCOUNT_PATH, "utf8");
    const credential = admin.credential.cert(JSON.parse(raw));
    admin.initializeApp({ credential, projectId: PROJECT_ID });
    console.log(`${logPrefix} Firebase Admin initialized with service account file`);
    return;
  }

  if (serviceAccountJson) {
    const credential = admin.credential.cert(JSON.parse(serviceAccountJson));
    admin.initializeApp({ credential, projectId: PROJECT_ID });
    console.log(`${logPrefix} Firebase Admin initialized with service account JSON`);
    return;
  }

  admin.initializeApp({ projectId: PROJECT_ID });
  console.log(`${logPrefix} Firebase Admin initialized with Application Default Credentials`);
};

const verifyFirestoreAccess = async (db) => {
  // Fail fast if credentials are not configured correctly.
  await db.collection("devices").limit(1).get();
};

const buildAnedyaUrl = (nodeId) => {
  return ANEDYA_PULL_URL_TEMPLATE.replace("{NODE_ID}", encodeURIComponent(nodeId));
};

const readJsonOrThrowDetailedError = async (response, context) => {
  const contentType = response.headers.get("content-type") || "unknown";
  const rawBody = await response.text();
  const bodyPreview = rawBody.slice(0, 220).replace(/\s+/g, " ").trim();

  if (!response.ok) {
    throw new Error(
      `${context}: HTTP ${response.status} ${response.statusText} (content-type: ${contentType})` +
        (bodyPreview ? ` body: ${bodyPreview}` : "")
    );
  }

  try {
    return JSON.parse(rawBody);
  } catch {
    throw new Error(
      `${context}: expected JSON response but got content-type ${contentType}` +
        (bodyPreview ? ` body: ${bodyPreview}` : "")
    );
  }
};

const platformPost = async (path, body, context) => {
  const url = `${normalizeBaseUrl(ANEDYA_BASE_URL)}${path}`;
  const response = await fetch(url, {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
      ...ANEDYA_HEADERS,
    },
    body: JSON.stringify(body || {}),
  });

  return readJsonOrThrowDetailedError(response, context);
};

const resolveVariableCandidates = (responseJson) => {
  if (Array.isArray(responseJson?.nodeparams)) return responseJson.nodeparams;
  if (Array.isArray(responseJson?.data?.nodeparams)) return responseJson.data.nodeparams;
  if (Array.isArray(responseJson?.variables)) return responseJson.variables;
  if (Array.isArray(responseJson?.data?.variables)) return responseJson.data.variables;
  if (Array.isArray(responseJson?.data)) return responseJson.data;
  if (Array.isArray(responseJson)) return responseJson;
  return [];
};

const extractVariableRef = (entry) => {
  if (typeof entry === "string") return { id: entry, name: entry };

  const id = getScalar(entry, ["variable", "id", "uuid", "key", "name", "label"]);
  const name = getScalar(entry, ["name", "label", "displayName", "variable", "id", "key"]);
  if (!id && !name) return null;

  return {
    id: String(id || name),
    name: String(name || id),
  };
};

const resolveVariableMap = async () => {
  const configured = {
    temperature: ANEDYA_VARIABLE_TEMP,
    humidity: ANEDYA_VARIABLE_HUMIDITY,
    relayState: ANEDYA_VARIABLE_RELAY,
    status: ANEDYA_VARIABLE_STATUS,
  };

  // If all configured refs already look like IDs, skip variable listing.
  const configuredLooksResolved = Object.values(configured).every((v) => looksLikeId(v));
  if (configuredLooksResolved) return configured;

  let variablesPayload;
  try {
    variablesPayload = await platformPost(
      "/variables/list",
      { limit: 100, offset: 0 },
      "Anedya variables/list error"
    );
  } catch (error) {
    console.warn(`${logPrefix} variables/list unavailable, using configured variable refs directly: ${error.message}`);
    return configured;
  }

  const refs = resolveVariableCandidates(variablesPayload)
    .map(extractVariableRef)
    .filter(Boolean);

  if (!refs.length) return configured;

  const byName = new Map();
  refs.forEach((ref) => {
    byName.set(normalizeKey(ref.name), ref.id);
    byName.set(normalizeKey(ref.id), ref.id);
  });

  const resolveOne = (candidate, fallbacks) => {
    if (!candidate) return candidate;
    const normalized = normalizeKey(candidate);
    if (byName.has(normalized)) return byName.get(normalized);
    for (const alt of fallbacks) {
      if (byName.has(normalizeKey(alt))) return byName.get(normalizeKey(alt));
    }
    return candidate;
  };

  return {
    temperature: resolveOne(configured.temperature, ["temp", "temperature_c", "tempc", "t"]),
    humidity: resolveOne(configured.humidity, ["hum", "rh", "relativehumidity", "h"]),
    relayState: resolveOne(configured.relayState, ["relay", "switch", "relay_status", "relaystate", "r"]),
    status: resolveOne(configured.status, ["device_status", "state", "connection", "online"]),
  };
};

const resolveNodeIdsPlatform = async (db) => {
  const envIds = ANEDYA_NODE_IDS.split(",")
    .map((id) => id.trim())
    .filter(Boolean);

  const firestoreNodeToDevice = new Map();
  const sourceDevicesSnap = await db.collection("devices").where("source", "==", "anedya").get();

  sourceDevicesSnap.docs.forEach((docSnap) => {
    const row = docSnap.data() || {};
    const externalId = String(row.externalNodeId || docSnap.id).trim();
    if (externalId) {
      firestoreNodeToDevice.set(externalId, docSnap.id);
    }
  });

  const platformIds = [];
  try {
    const payload = await platformPost(
      "/node/list",
      { limit: 1000, offset: 0, order: "asc" },
      "Anedya node/list error"
    );

    resolveNodeList(payload).forEach((value) => {
      if (typeof value === "string") {
        platformIds.push(value);
        return;
      }

      if (value && typeof value === "object") {
        const id = getScalar(value, ["id", "nodeId", "node", "uuid"]);
        if (id) platformIds.push(String(id));
      }
    });
  } catch (error) {
    console.warn(`${logPrefix} node/list unavailable, continuing with Firestore/env node IDs: ${error.message}`);
  }

  const nodeIds = Array.from(
    new Set([
      ...envIds,
      ...Array.from(firestoreNodeToDevice.keys()),
      ...platformIds,
    ])
  ).filter(Boolean);

  return {
    nodeIds,
    firestoreNodeToDevice,
  };
};

const fetchLatestByVariable = async (nodeIds, variableRef) => {
  const payload = await platformPost(
    "/data/latest",
    { nodes: nodeIds, variable: variableRef },
    `Anedya data/latest error for variable ${variableRef}`
  );

  if (Array.isArray(payload?.data)) return payload.data;
  if (payload?.data && typeof payload.data === "object") {
    return Object.entries(payload.data).map(([nodeId, value]) => {
      if (value && typeof value === "object") {
        return { node: nodeId, ...value };
      }

      return {
        node: nodeId,
        value,
      };
    });
  }
  if (Array.isArray(payload?.result?.data)) return payload.result.data;
  return [];
};

const pickNodeIdFromLatestPoint = (point) => {
  const id = getScalar(point, ["node", "nodeId", "nodeID", "node_id", "deviceId", "id"]);
  return id ? String(id) : null;
};

const pickValueFromLatestPoint = (point) => {
  return getScalar(point, ["value", "val", "v", "data", "latest", "current"]);
};

const pickTimestampFromLatestPoint = (point) => {
  return getScalar(point, ["timestamp", "time", "ts", "createdAt", "updatedAt"]);
};

const runPlatformTick = async (db) => {
  const { nodeIds, firestoreNodeToDevice } = await resolveNodeIdsPlatform(db);
  if (!nodeIds.length) {
    console.log(`${logPrefix} Platform mode: no node IDs found. Add source=anedya device, set ANEDYA_NODE_IDS, or check API auth.`);
    return;
  }

  const variableMap = await resolveVariableMap();

  const rowsByNode = new Map();
  nodeIds.forEach((id) => {
    rowsByNode.set(id, {
      temperature: null,
      humidity: null,
      relayState: null,
      status: null,
      timestampMs: Date.now(),
    });
  });

  const variableEntries = [
    ["temperature", variableMap.temperature],
    ["humidity", variableMap.humidity],
    ["relayState", variableMap.relayState],
    ["status", variableMap.status],
  ];

  for (const [metric, variableRef] of variableEntries) {
    if (!variableRef) continue;

    let points = [];
    try {
      points = await fetchLatestByVariable(nodeIds, variableRef);
    } catch (error) {
      console.warn(`${logPrefix} ${metric} fetch skipped: ${error.message}`);
      continue;
    }

    points.forEach((point) => {
      const nodeId = pickNodeIdFromLatestPoint(point);
      if (!nodeId || !rowsByNode.has(nodeId)) return;

      const row = rowsByNode.get(nodeId);
      const value = pickValueFromLatestPoint(point);
      const timestampRaw = pickTimestampFromLatestPoint(point);

      if (metric === "temperature") row.temperature = toNumberOrNull(value);
      if (metric === "humidity") row.humidity = toNumberOrNull(value);
      if (metric === "relayState") row.relayState = toBooleanOrNull(value);
      if (metric === "status") row.status = parseStatus(value);

      row.timestampMs = parseTimestampMillisOrIso(timestampRaw);
      rowsByNode.set(nodeId, row);
    });
  }

  for (const [nodeId, row] of rowsByNode.entries()) {
    const targetDeviceId = firestoreNodeToDevice.get(nodeId) || nodeId;
    const payload = {
      temperature: row.temperature,
      humidity: row.humidity,
      relayState: row.relayState,
      status: row.status,
      timestamp: row.timestampMs,
    };

    const wrote = await writeTelemetry(db, targetDeviceId, payload);
    if (wrote) {
      console.log(`${logPrefix} Synced node ${nodeId} -> device ${targetDeviceId} (platform mode)`);
    } else {
      console.log(`${logPrefix} Node ${nodeId}: no usable telemetry fields in platform payload`);
    }
  }
};

const fetchTelemetryForNode = async (nodeId) => {
  if (!ANEDYA_PULL_URL_TEMPLATE) {
    throw new Error("ANEDYA_PULL_URL_TEMPLATE is required");
  }

  const url = buildAnedyaUrl(nodeId);
  const response = await fetch(url, {
    method: "GET",
    headers: {
      Accept: "application/json",
      ...ANEDYA_HEADERS,
    },
  });

  return readJsonOrThrowDetailedError(response, `Anedya telemetry error for ${nodeId}`);
};

const fetchNodesFromAnedya = async () => {
  if (!ANEDYA_NODES_URL) return [];

  const method = ANEDYA_NODES_METHOD;
  const body = ["POST", "PUT", "PATCH"].includes(method) ? getNodesRequestBody() : undefined;

  const response = await fetch(ANEDYA_NODES_URL, {
    method,
    headers: {
      Accept: "application/json",
      ...(body ? { "Content-Type": "application/json" } : {}),
      ...ANEDYA_HEADERS,
    },
    ...(body ? { body: JSON.stringify(body) } : {}),
  });

  const payload = await readJsonOrThrowDetailedError(response, "Anedya nodes API error");
  const nodes = resolveNodeList(payload);

  return nodes
    .map((node) => {
      const id = getByPath(node, NODE_ID_PATH) || node.id;
      if (!id) return null;

      return {
        id: String(id),
        name: getByPath(node, NODE_NAME_PATH) || `Node ${String(id).slice(0, 8)}`,
        type: getByPath(node, NODE_TYPE_PATH) || "sensor",
      };
    })
    .filter(Boolean);
};

const writeTelemetry = async (db, nodeId, telemetrySource) => {
  const telemetry = resolveTelemetryPayload(telemetrySource);
  if (!telemetry) return false;

  const temperature = toNumberOrNull(getByPath(telemetry, TEMP_PATH));
  const humidity = toNumberOrNull(getByPath(telemetry, HUMIDITY_PATH));
  const relayState = toBooleanOrNull(getByPath(telemetry, RELAY_PATH));
  const statusRaw = getByPath(telemetry, STATUS_PATH);
  const status = statusRaw === undefined || statusRaw === null ? null : parseStatus(statusRaw);
  const timestamp = parseTimestamp(getByPath(telemetry, TIMESTAMP_PATH));

  const hasUsefulData =
    temperature !== null ||
    humidity !== null ||
    relayState !== null ||
    status !== null;

  if (!hasUsefulData) {
    return false;
  }

  const deviceRef = db.collection("devices").doc(nodeId);
  const deviceSnap = await deviceRef.get();

  if (!deviceSnap.exists && !AUTO_REGISTER) {
    return false;
  }

  const existing = deviceSnap.data() || {};

  const updatePayload = {
    name: existing.name || `Node ${String(nodeId).slice(0, 8)}`,
    type: existing.type || "sensor",
    externalNodeId: existing.externalNodeId || nodeId,
    source: "anedya",
    status: status || existing.status || "online",
    updatedAt: admin.firestore.Timestamp.now(),
    lastUpdated: timestamp,
  };

  if (temperature !== null) updatePayload.temperature = temperature;
  if (humidity !== null) updatePayload.humidity = humidity;
  if (relayState !== null) updatePayload.relayState = relayState;

  await deviceRef.set(updatePayload, { merge: true });

  await db.collection("deviceData").add({
    deviceId: nodeId,
    source: "anedya",
    temperature,
    humidity,
    relayState,
    status,
    timestamp,
    createdAt: admin.firestore.Timestamp.now(),
  });

  return true;
};

const runSyncTick = async (db) => {
  if (shouldUsePlatformApi()) {
    await runPlatformTick(db);
    return;
  }

  const anedyaDevicesSnap = await db
    .collection("devices")
    .where("source", "==", "anedya")
    .get();

  const mappedDevices = anedyaDevicesSnap.docs.map((d) => ({ id: d.id, ...d.data() }));

  const envNodes = ANEDYA_NODE_IDS.split(",")
    .map((id) => id.trim())
    .filter(Boolean)
    .map((id) => ({ id, externalNodeId: id, name: `Node ${id.slice(0, 8)}`, type: "sensor" }));

  let discoveredNodes = [];
  try {
    discoveredNodes = await fetchNodesFromAnedya();
  } catch (error) {
    if (ANEDYA_NODES_URL) {
      console.error(`${logPrefix} Failed loading node list:`, error.message);
    }
  }

  const byId = new Map();

  [...mappedDevices, ...envNodes, ...discoveredNodes].forEach((d) => {
    if (!d?.id) return;
    const existing = byId.get(d.id) || {};
    byId.set(d.id, {
      ...existing,
      ...d,
      externalNodeId: d.externalNodeId || d.id,
    });
  });

  const devices = Array.from(byId.values());
  if (!devices.length) {
    console.log(`${logPrefix} No Anedya devices found. Add source=anedya device, set ANEDYA_NODE_IDS, or set ANEDYA_NODES_URL.`);
    return;
  }

  if (AUTO_REGISTER) {
    await Promise.all(
      devices.map(async (d) => {
        const ref = db.collection("devices").doc(String(d.id));
        await ref.set(
          {
            name: d.name || `Node ${String(d.id).slice(0, 8)}`,
            type: d.type || "sensor",
            source: "anedya",
            externalNodeId: d.externalNodeId || String(d.id),
            status: d.status || "offline",
            updatedAt: admin.firestore.Timestamp.now(),
            lastUpdated: d.lastUpdated || admin.firestore.Timestamp.now(),
          },
          { merge: true }
        );
      })
    );
  }

  for (const device of devices) {
    const nodeId = device.externalNodeId || device.id;
    try {
      const anedyaResponse = await fetchTelemetryForNode(nodeId);
      const wrote = await writeTelemetry(db, device.id, anedyaResponse);
      if (wrote) {
        console.log(`${logPrefix} Synced node ${nodeId}`);
      } else {
        console.log(`${logPrefix} Node ${nodeId}: no usable telemetry fields in response`);
      }
    } catch (error) {
      console.error(`${logPrefix} Failed syncing ${nodeId}:`, error.message);
    }
  }
};

const start = async () => {
  if (!shouldUsePlatformApi()) {
    if (!ANEDYA_PULL_URL_TEMPLATE) {
      console.error(`${logPrefix} Missing required env: ANEDYA_PULL_URL_TEMPLATE`);
      console.error(`${logPrefix} Set it like: https://.../{NODE_ID}/...`);
      process.exit(1);
    }

    if (hasPlaceholder(ANEDYA_PULL_URL_TEMPLATE)) {
      console.error(`${logPrefix} ANEDYA_PULL_URL_TEMPLATE still contains placeholder text.`);
      process.exit(1);
    }
  }

  if (hasPlaceholder(ANEDYA_HEADERS_JSON)) {
    console.error(`${logPrefix} ANEDYA_HEADERS_JSON still contains placeholder text.`);
    process.exit(1);
  }

  if (!Object.keys(ANEDYA_HEADERS).length) {
    console.error(`${logPrefix} ANEDYA_HEADERS_JSON must include auth headers (for example Authorization or x-connection-key).`);
    process.exit(1);
  }

  if (ANEDYA_PULL_URL_TEMPLATE && ANEDYA_PULL_URL_TEMPLATE.includes("cloud.anedya.io")) {
    console.warn(`${logPrefix} Warning: cloud.anedya.io often serves HTML docs/app pages. Ensure your URL is a JSON API endpoint.`);
  }

  if (shouldUsePlatformApi()) {
    console.log(`${logPrefix} Using Anedya Platform API mode via ${normalizeBaseUrl(ANEDYA_BASE_URL)}`);
  }

  initAdmin();
  const db = admin.firestore();

  try {
    await verifyFirestoreAccess(db);
  } catch (error) {
    console.error(`${logPrefix} Firebase credential error:`, error.message);
    console.error(`${logPrefix} Fix one of these:`);
    console.error(`${logPrefix} 1) export GOOGLE_APPLICATION_CREDENTIALS=/absolute/path/service-account.json`);
    console.error(`${logPrefix} 2) set FIREBASE_SERVICE_ACCOUNT_PATH=/absolute/path/service-account.json`);
    console.error(`${logPrefix} 3) set FIREBASE_SERVICE_ACCOUNT_JSON='{" + '...json...' + "}'`);
    process.exit(1);
  }

  console.log(`${logPrefix} Starting sync worker`);
  console.log(`${logPrefix} Interval: ${SYNC_INTERVAL_MS} ms`);

  let running = false;

  const tick = async () => {
    if (running) return;
    running = true;
    try {
      await runSyncTick(db);
    } catch (error) {
      console.error(`${logPrefix} Sync tick error:`, error.message);
    } finally {
      running = false;
    }
  };

  await tick();
  setInterval(tick, SYNC_INTERVAL_MS);
};

start().catch((error) => {
  console.error(`${logPrefix} Fatal startup error:`, error.message);
  process.exit(1);
});
