import React from "react";

export const DeviceCard = ({
  device,
  onRelayToggle,
  onViewDetails,
  loading = false,
}) => {
  const normalizedStatus = String(device.status || "").toLowerCase();
  const isOnline = normalizedStatus === "online";
  const isPending = normalizedStatus === "pending";
  const statusColor = isOnline ? "text-green-500" : isPending ? "text-amber-600" : "text-red-500";
  const statusBgColor = isOnline
    ? "bg-green-50 border-green-200"
    : isPending
      ? "bg-amber-50 border-amber-200"
      : "bg-red-50 border-red-200";

  const getLastUpdateLabel = () => {
    const raw = device.lastUpdated || device.updatedAt || device.createdAt;
    if (!raw) return "No update yet";

    const dateObj = raw?.toDate?.() || (raw?.seconds ? new Date(raw.seconds * 1000) : new Date(raw));
    if (Number.isNaN(dateObj.getTime())) return "No update yet";

    return dateObj.toLocaleString();
  };

  const hasTemperature = typeof device.temperature === "number";
  const hasHumidity = typeof device.humidity === "number";
  const hasRelay = typeof device.relayState === "boolean";

  return (
    <div
      className={`group relative overflow-hidden rounded-2xl border-2 ${statusBgColor} shadow-lg hover:shadow-2xl transition-all duration-300 ${
        isOnline ? "border-green-200" : isPending ? "border-amber-200" : "border-red-200"
      }`}
    >
      {/* Gradient background */}
      <div
        className={`absolute inset-0 opacity-0 group-hover:opacity-5 transition-opacity duration-300 ${
          isOnline ? "bg-green-500" : isPending ? "bg-amber-500" : "bg-red-500"
        }`}
      ></div>

      {/* Content */}
      <div className="relative p-6">
        {/* Header */}
        <div className="mb-6 flex items-start justify-between">
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-2">
              <h3 className="text-2xl font-bold text-nude-950">{device.name}</h3>
              <div
                className={`h-3 w-3 rounded-full animate-pulse ${
                  isOnline ? "bg-green-500" : isPending ? "bg-amber-500" : "bg-red-500"
                }`}
              ></div>
            </div>
            <p className="text-sm text-nude-600">{device.type || "Device"}</p>
            <p className="mt-1 text-xs text-nude-700">Source: {device.source || "manual"}</p>
            {device.externalNodeId && (
              <p className="mt-1 text-xs font-mono text-nude-700 break-all">
                Node: {device.externalNodeId}
              </p>
            )}
          </div>
          <div
            className={`rounded-full px-4 py-2 text-sm font-semibold ${
              isOnline
                ? "bg-green-100 text-green-700"
                : isPending
                  ? "bg-amber-100 text-amber-700"
                  : "bg-red-100 text-red-700"
            }`}
          >
            {isOnline ? "Online" : isPending ? "Awaiting Data" : "Offline"}
          </div>
        </div>

        {/* Device Info Grid */}
        <div className="grid grid-cols-2 gap-4 mb-6">
          <div className="rounded-xl bg-white/80 backdrop-blur-sm p-4 border border-nude-300">
            <p className="text-xs uppercase tracking-wide text-nude-600 font-semibold mb-1">Temperature</p>
            <p className="text-2xl font-bold text-nude-950">{hasTemperature ? `${device.temperature}°` : "--"}</p>
            <p className="text-xs text-nude-500 mt-1">{hasTemperature ? "Celsius" : "No data yet"}</p>
          </div>

          <div className="rounded-xl bg-white/80 backdrop-blur-sm p-4 border border-nude-300">
            <p className="text-xs uppercase tracking-wide text-nude-600 font-semibold mb-1">Humidity</p>
            <p className="text-2xl font-bold text-nude-950">{hasHumidity ? `${device.humidity}%` : "--"}</p>
            <p className="text-xs text-nude-500 mt-1">{hasHumidity ? "Moisture" : "No data yet"}</p>
          </div>

          <div className="col-span-2 rounded-xl bg-white/80 backdrop-blur-sm p-4 border border-nude-300">
            <p className="text-xs uppercase tracking-wide text-nude-600 font-semibold mb-2">Relay State</p>
            <div className="flex items-center gap-3">
              <div className={`h-4 w-4 rounded-full ${hasRelay ? (device.relayState ? "bg-green-500" : "bg-nude-400") : "bg-nude-300"}`}></div>
              <span className="text-lg font-bold text-nude-950">
                {hasRelay ? (device.relayState ? "Activated" : "Deactivated") : "No data yet"}
              </span>
            </div>
          </div>
        </div>

        {/* Meta */}
        <div className="mb-5 rounded-xl border border-nude-300 bg-white/70 p-3">
          <p className="text-[11px] uppercase tracking-wide text-nude-600 font-semibold">Last Updated</p>
          <p className="mt-1 text-xs font-semibold text-nude-950">{getLastUpdateLabel()}</p>
          {isPending && (
            <p className="mt-2 text-[11px] text-amber-700">
              Waiting for first telemetry from Anedya for this node.
            </p>
          )}
          {device.connectionKeyHint && (
            <p className="mt-2 text-[11px] text-nude-700 font-mono">Key: {device.connectionKeyHint}</p>
          )}
        </div>

        {/* Action Buttons */}
        <div className="flex gap-3 pt-4 border-t border-nude-300">
          {device.type === "relay" && onRelayToggle && (
            <button
              onClick={() => onRelayToggle(device.id)}
              disabled={loading || !isOnline}
              className={`flex-1 rounded-lg px-4 py-3 text-sm font-semibold transition-all duration-300 transform hover:scale-105 ${
                device.relayState
                  ? "bg-red-500 hover:bg-red-600 text-white"
                  : "bg-green-500 hover:bg-green-600 text-white"
              } disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100`}
            >
              {loading ? (
                <span className="inline-block animate-spin">⟳</span>
              ) : device.relayState ? (
                "Turn Off"
              ) : (
                "Turn On"
              )}
            </button>
          )}
          {onViewDetails && (
            <button
              onClick={() => onViewDetails(device.id)}
              className="flex-1 rounded-lg border-2 border-nude-700 px-4 py-3 text-sm font-semibold text-nude-700 hover:bg-nude-700 hover:text-white transition-all duration-300 transform hover:scale-105"
            >
              Details
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
