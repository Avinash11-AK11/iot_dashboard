import { useEffect, useMemo, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { Sidebar } from "../components/Sidebar";
import { DeviceCard } from "../components/DeviceCard";
import { Modal, LoadingSpinner, StatCard } from "../components/UI";
import {
  createDevice,
  subscribeToDevices,
  subscribeToLatestTelemetry,
} from "../services/deviceService";

export default function Devices() {
  const { userRole, hasPermission } = useAuth();
  const [devices, setDevices] = useState([]);
  const [latestTelemetry, setLatestTelemetry] = useState({});
  const [loading, setLoading] = useState(true);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [selectedDevice, setSelectedDevice] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const [filterType, setFilterType] = useState("all");
  const [newDeviceData, setNewDeviceData] = useState({
    name: "",
    type: "sensor",
    status: "offline",
    source: "manual",
    externalNodeId: "",
    connectionKey: "",
  });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    setLoading(true);

    const unsubscribe = subscribeToDevices(
      (devicesData) => {
        setDevices(devicesData);
        setLoading(false);
      },
      (subscriptionError) => {
        console.error("Error subscribing devices:", subscriptionError);
        setError("Failed to load devices");
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, []);

  useEffect(() => {
    const unsubscribeTelemetry = subscribeToLatestTelemetry(
      (telemetryMap) => {
        setLatestTelemetry(telemetryMap);
      },
      (subscriptionError) => {
        console.error("Error subscribing telemetry:", subscriptionError);
      }
    );

    return () => unsubscribeTelemetry();
  }, []);

  const displayDevices = useMemo(() => {
    return devices.map((device) => {
      const telemetry = latestTelemetry[device.id] || {};
      const mergedTemperature = telemetry.temperature ?? device.temperature;
      const mergedHumidity = telemetry.humidity ?? device.humidity;
      const mergedRelayState =
        typeof telemetry.relayState === "boolean"
          ? telemetry.relayState
          : device.relayState;
      const mergedStatus = telemetry.status || device.status;
      const mergedLastUpdated = telemetry.lastUpdated || device.lastUpdated || device.updatedAt;

      const hasTelemetryData =
        typeof mergedTemperature === "number" ||
        typeof mergedHumidity === "number" ||
        typeof mergedRelayState === "boolean";

      const isAwaitingAnedyaData =
        (device.source || "").toLowerCase() === "anedya" &&
        !hasTelemetryData &&
        String(mergedStatus || "").toLowerCase() !== "online";

      return {
        ...device,
        temperature: mergedTemperature,
        humidity: mergedHumidity,
        relayState: mergedRelayState,
        status: isAwaitingAnedyaData ? "pending" : mergedStatus,
        lastUpdated: mergedLastUpdated,
        isAwaitingAnedyaData,
      };
    });
  }, [devices, latestTelemetry]);

  useEffect(() => {
    if (!selectedDevice?.id) return;

    const updatedSelected = displayDevices.find((d) => d.id === selectedDevice.id);
    if (updatedSelected) {
      setSelectedDevice(updatedSelected);
    }
  }, [displayDevices, selectedDevice?.id]);

  const handleCreateDevice = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!newDeviceData.name) {
      setError("Device name is required");
      return;
    }

    if (newDeviceData.source === "anedya" && !newDeviceData.externalNodeId.trim()) {
      setError("Anedya Node ID is required for Anedya devices");
      return;
    }

    if (newDeviceData.source === "anedya" && !newDeviceData.connectionKey.trim()) {
      setError("Anedya Connection Key is required for Anedya devices");
      return;
    }

    try {
      await createDevice({
        ...newDeviceData,
        externalNodeId: newDeviceData.externalNodeId.trim(),
      });
      setSuccess("Device created successfully. Waiting for live updates...");
      setIsCreateModalOpen(false);
      setNewDeviceData({
        name: "",
        type: "sensor",
        status: "offline",
        source: "manual",
        externalNodeId: "",
        connectionKey: "",
      });
    } catch (err) {
      setError(err.message || "Failed to create device");
    }
  };

  const handleViewDetails = (deviceId) => {
    const device = displayDevices.find((d) => d.id === deviceId);
    setSelectedDevice(device);
    setIsDetailModalOpen(true);
  };

  // Filter devices based on search and filters
  const filteredDevices = displayDevices.filter((device) => {
    const matchesSearch = 
      device.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      device.type?.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesStatus = filterStatus === "all" || device.status === filterStatus;
    const matchesType = filterType === "all" || device.type === filterType;
    
    return matchesSearch && matchesStatus && matchesType;
  });

  if (loading) {
    return <LoadingSpinner />;
  }

  const sensorCount = displayDevices.filter((d) => d.type === "sensor").length;
  const relayCount = displayDevices.filter((d) => d.type === "relay").length;

  return (
    <div className="flex h-screen bg-white">
      <Sidebar />

      <div className="flex-1 overflow-y-auto">
        {/* Header Section */}
        <div className="sticky top-0 z-40 border-b border-nude-200 bg-white shadow-sm">
          <div className="px-8 py-6">
            <div className="flex justify-between items-start mb-4">
              <div>
                <h1 className="text-3xl font-semibold text-nude-950">Devices</h1>
                <p className="text-nude-600 text-sm mt-1">
                  {hasPermission("manage_devices") 
                    ? "Monitor and manage all IoT devices" 
                    : "View all IoT devices (Read-only)"}
                </p>
              </div>
              <div className="text-right">
                <p className="text-xs text-nude-600">Last updated</p>
                <p className="text-sm font-semibold text-nude-950">{new Date().toLocaleTimeString()}</p>
              </div>
            </div>

            {!hasPermission("manage_devices") && (
              <div className="mb-4 rounded-lg border p-3" style={{ borderColor: '#D1C7BD', backgroundColor: '#EBE3DB' }}>
                <p className="text-sm" style={{ color: '#3A2D28' }}>
                  <span className="font-semibold">ℹ️ Read-Only Mode:</span> Your role ({userRole}) can view devices but cannot add or modify them. Only Admins can manage devices.
                </p>
              </div>
            )}
          </div>
        </div>

        <div className="p-8">
          {error && (
            <div className="mb-6 rounded-lg border border-red-300 bg-red-50 p-4 text-red-700">
              {error}
            </div>
          )}
          {success && (
            <div className="mb-6 rounded-lg border border-green-300 bg-green-50 p-4 text-green-700">
              {success}
            </div>
          )}

          {/* Statistics & Add Button */}
          <div className="mb-8 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-3 flex-1">
              <StatCard
                title="Total Devices"
                value={displayDevices.length}
                color="nude-700"
              />
              <StatCard title="Sensors" value={sensorCount} color="nude-500" />
              <StatCard title="Relays" value={relayCount} color="nude-700" />
            </div>
            {hasPermission("manage_devices") && (
              <button
                onClick={() => setIsCreateModalOpen(true)}
                className="rounded-lg bg-nude-700 px-8 py-3 font-semibold text-white hover:bg-nude-900 transition-all duration-200 active:scale-95 shadow-lg"
              >
                + Add Device
              </button>
            )}
          </div>

          {/* Filter Section */}
          <div className="mb-8 rounded-2xl border border-nude-200 bg-gradient-to-br from-white via-nude-50 to-white p-8 shadow-lg">
            <div className="mb-8">
              <h2 className="text-2xl font-bold text-nude-950 flex items-center gap-2">
                <span>🔍</span> Filter & Search
              </h2>
              <p className="text-sm text-nude-600 mt-2">Find devices by name, status, or type</p>
            </div>
            
            <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
              {/* Search */}
              <div>
                <label className="block text-sm font-bold text-nude-950 mb-3 uppercase tracking-wide">Search</label>
                <div className="relative group">
                  <svg className="absolute left-4 top-3.5 h-5 w-5 text-nude-600 group-focus-within:text-nude-950 transition-colors duration-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Device name, type..."
                    className="w-full rounded-xl border-2 bg-white px-5 pl-12 py-3.5 text-nude-950 font-medium placeholder-nude-400 focus:outline-none transition-all duration-200"
                    style={{ borderColor: '#D1C7BD' }}
                    onFocus={(e) => e.target.style.boxShadow = '0 0 0 3px rgba(58, 45, 40, 0.1)'}
                    onBlur={(e) => e.target.style.boxShadow = 'none'}
                  />
                </div>
              </div>

              {/* Status Filter */}
              <div>
                <label className="block text-sm font-bold text-nude-950 mb-3 uppercase tracking-wide">Status</label>
                <select
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value)}
                  className="w-full rounded-xl border-2 bg-white px-5 py-3.5 text-nude-950 font-medium transition-all duration-200 focus:outline-none appearance-none cursor-pointer"
                  style={{ 
                    borderColor: '#D1C7BD',
                    backgroundImage: `url("data:image/svg+xml;charset=UTF-8,%3csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%233A2D28' stroke-width='2'%3e%3cpolyline points='6 9 12 15 18 9'%3e%3c/polyline%3e%3c/svg%3e")`,
                    backgroundRepeat: 'no-repeat',
                    backgroundPosition: 'right 1rem center',
                    backgroundSize: '1.2em 1.2em',
                    paddingRight: '2.5rem'
                  }}
                  onFocus={(e) => e.target.style.boxShadow = '0 0 0 3px rgba(58, 45, 40, 0.1)'}
                  onBlur={(e) => e.target.style.boxShadow = 'none'}
                >
                  <option value="all">All Status</option>
                  <option value="online">🟢 Online</option>
                  <option value="offline">🔴 Offline</option>
                </select>
              </div>

              {/* Type Filter */}
              <div>
                <label className="block text-sm font-bold text-nude-950 mb-3 uppercase tracking-wide">Type</label>
                <select
                  value={filterType}
                  onChange={(e) => setFilterType(e.target.value)}
                  className="w-full rounded-xl border-2 bg-white px-5 py-3.5 text-nude-950 font-medium transition-all duration-200 focus:outline-none appearance-none cursor-pointer"
                  style={{ 
                    borderColor: '#D1C7BD',
                    backgroundImage: `url("data:image/svg+xml;charset=UTF-8,%3csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%233A2D28' stroke-width='2'%3e%3cpolyline points='6 9 12 15 18 9'%3e%3c/polyline%3e%3c/svg%3e")`,
                    backgroundRepeat: 'no-repeat',
                    backgroundPosition: 'right 1rem center',
                    backgroundSize: '1.2em 1.2em',
                    paddingRight: '2.5rem'
                  }}
                  onFocus={(e) => e.target.style.boxShadow = '0 0 0 3px rgba(58, 45, 40, 0.1)'}
                  onBlur={(e) => e.target.style.boxShadow = 'none'}
                >
                  <option value="all">All Types</option>
                  <option value="sensor">📊 Sensor</option>
                  <option value="relay">⚡ Relay</option>
                </select>
              </div>
            </div>

            {/* Filter Summary */}
            {(searchQuery || filterStatus !== "all" || filterType !== "all") && (
              <div className="mt-6 flex flex-wrap gap-3 items-center">
                <p className="text-sm font-bold text-nude-950">Active Filters:</p>
                {searchQuery && (
                  <span className="rounded-full bg-nude-200 px-4 py-2 text-xs font-bold text-nude-950 flex items-center gap-2 hover:bg-nude-300 transition-colors duration-200">
                    🔎 "{searchQuery}"
                    <button onClick={() => setSearchQuery("")} className="hover:text-nude-700 font-bold">✕</button>
                  </span>
                )}
                {filterStatus !== "all" && (
                  <span className="rounded-full bg-nude-200 px-4 py-2 text-xs font-bold text-nude-950 flex items-center gap-2 hover:bg-nude-300 transition-colors duration-200">
                    {filterStatus === "online" ? "🟢 Online" : "🔴 Offline"}
                    <button onClick={() => setFilterStatus("all")} className="hover:text-nude-700 font-bold">✕</button>
                  </span>
                )}
                {filterType !== "all" && (
                  <span className="rounded-full bg-nude-200 px-4 py-2 text-xs font-bold text-nude-950 flex items-center gap-2 hover:bg-nude-300 transition-colors duration-200">
                    {filterType === "sensor" ? "📊 Sensor" : "⚡ Relay"}
                    <button onClick={() => setFilterType("all")} className="hover:text-nude-700 font-bold">✕</button>
                  </span>
                )}
                <button 
                  onClick={() => {
                    setSearchQuery("");
                    setFilterStatus("all");
                    setFilterType("all");
                  }}
                  className="ml-2 text-xs font-bold text-nude-700 hover:text-nude-900 underline hover:no-underline transition-all duration-200"
                >
                  Clear All
                </button>
              </div>
            )}

            {/* Results Count */}
            {filteredDevices.length !== displayDevices.length && (
              <div className="mt-6 pt-6 border-t border-nude-200">
                <p className="text-sm font-bold text-nude-950">
                  📊 Showing <span className="text-nude-700">({filteredDevices.length})</span> of <span className="text-nude-700">({displayDevices.length})</span> devices
                </p>
              </div>
            )}
          </div>

          {/* Devices Grid */}
          {filteredDevices.length > 0 ? (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {filteredDevices.map((device) => (
                <DeviceCard
                  key={device.id}
                  device={device}
                  onViewDetails={handleViewDetails}
                />
              ))}
            </div>
          ) : (
            <div className="rounded-2xl border-2 p-16 text-center shadow-lg bg-gradient-to-br from-white to-nude-50" style={{ borderColor: '#CBAD8D' }}>
              <div className="mb-8 text-8xl animate-bounce" style={{ animationDuration: '2s' }}>
                📱
              </div>
              <h3 className="text-3xl font-bold text-nude-950 mb-4">No Devices Found</h3>
              <p className="text-nude-700 text-lg max-w-lg mx-auto mb-8 leading-relaxed">
                {displayDevices.length === 0 
                  ? (hasPermission("manage_devices") 
                    ? "🚀 Start by adding your first device to begin monitoring and controlling your IoT infrastructure." 
                    : "No devices are currently available to view. Contact your administrator to add devices.")
                  : "🔍 No devices match your current filters. Try adjusting the search, status, or type filters to see more results."}
              </p>
              
              {displayDevices.length === 0 && hasPermission("manage_devices") && (
                <button
                  onClick={() => setIsCreateModalOpen(true)}
                  className="rounded-xl bg-nude-700 px-8 py-3.5 font-semibold text-white hover:bg-nude-900 transition-all duration-200 active:scale-95 shadow-lg"
                >
                  ✨ Create Your First Device
                </button>
              )}
              
              {displayDevices.length > 0 && (
                <button
                  onClick={() => {
                    setSearchQuery("");
                    setFilterStatus("all");
                    setFilterType("all");
                  }}
                  className="rounded-xl border-2 px-8 py-3.5 font-semibold transition-all duration-200 hover:bg-nude-50"
                  style={{ borderColor: '#D1C7BD', color: '#3A2D28' }}
                >
                  🔄 Clear Filters
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Create Device Modal */}
      <Modal
        isOpen={isCreateModalOpen}
        title="Create New Device"
        onClose={() => {
          setIsCreateModalOpen(false);
          setError("");
        }}
      >
        <form onSubmit={handleCreateDevice} className="space-y-4">
          <div>
            <label className="block text-sm font-semibold text-nude-950 mb-2">
              Device Name
            </label>
            <input
              type="text"
              value={newDeviceData.name}
              onChange={(e) =>
                setNewDeviceData({ ...newDeviceData, name: e.target.value })
              }
              placeholder="e.g., Living Room Sensor"
              className="w-full rounded border border-nude-300 bg-white px-4 py-2.5 text-nude-950 focus:outline-none focus:ring-2 focus:ring-nude-700"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-nude-950 mb-2">
              Device Type
            </label>
            <select
              value={newDeviceData.type}
              onChange={(e) =>
                setNewDeviceData({ ...newDeviceData, type: e.target.value })
              }
              className="w-full rounded border border-nude-300 bg-white px-4 py-2.5 text-nude-950 focus:outline-none focus:ring-2 focus:ring-nude-700"
            >
              <option value="sensor">Sensor</option>
              <option value="relay">Relay Control</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-semibold text-nude-950 mb-2">
              Data Source
            </label>
            <select
              value={newDeviceData.source}
              onChange={(e) =>
                setNewDeviceData({ ...newDeviceData, source: e.target.value })
              }
              className="w-full rounded border border-nude-300 bg-white px-4 py-2.5 text-nude-950 focus:outline-none focus:ring-2 focus:ring-nude-700"
            >
              <option value="manual">Manual / Simulated</option>
              <option value="anedya">Anedya Cloud Node</option>
            </select>
          </div>

          {newDeviceData.source === "anedya" && (
            <>
              <div>
                <label className="block text-sm font-semibold text-nude-950 mb-2">
                  Anedya Node ID
                </label>
                <input
                  type="text"
                  value={newDeviceData.externalNodeId}
                  onChange={(e) =>
                    setNewDeviceData({ ...newDeviceData, externalNodeId: e.target.value })
                  }
                  placeholder="e.g., 019d1e7e-ada2-76d4-90df-52a1d299213d"
                  className="w-full rounded border border-nude-300 bg-white px-4 py-2.5 text-nude-950 focus:outline-none focus:ring-2 focus:ring-nude-700"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-nude-950 mb-2">
                  Anedya Connection Key
                </label>
                <input
                  type="password"
                  value={newDeviceData.connectionKey}
                  onChange={(e) =>
                    setNewDeviceData({ ...newDeviceData, connectionKey: e.target.value })
                  }
                  placeholder="Paste node connection key"
                  className="w-full rounded border border-nude-300 bg-white px-4 py-2.5 text-nude-950 focus:outline-none focus:ring-2 focus:ring-nude-700"
                  required
                />
                <p className="mt-2 text-xs text-nude-700">
                  Stored as masked reference only. Real device connection must use backend bridge.
                </p>
              </div>
            </>
          )}

          <div className="flex gap-3 pt-4">
            <button
              type="button"
              onClick={() => setIsCreateModalOpen(false)}
              className="flex-1 rounded-lg border-2 px-4 py-2.5 font-semibold transition-colors duration-200"
              style={{ borderColor: '#D1C7BD', color: '#3A2D28', backgroundColor: '#F1EDE6' }}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 rounded-lg bg-nude-700 px-4 py-2.5 font-semibold text-white hover:bg-nude-900 transition-all duration-200"
            >
              Create Device
            </button>
          </div>
        </form>
      </Modal>

      {/* Device Details Modal */}
      <Modal
        isOpen={isDetailModalOpen}
        title={selectedDevice?.name || "Device Details"}
        onClose={() => {
          setIsDetailModalOpen(false);
          setSelectedDevice(null);
        }}
      >
        {selectedDevice && (
          <div className="space-y-4">
            {(() => {
              const hasTemperature = typeof selectedDevice.temperature === "number";
              const hasHumidity = typeof selectedDevice.humidity === "number";
              const hasRelay = typeof selectedDevice.relayState === "boolean";

              return (
                <>
            {/* Status */}
            <div className="rounded-xl border border-nude-200 bg-gradient-to-br from-white to-nude-50 p-5 hover:shadow-md transition-all duration-200">
              <p className="text-xs font-semibold text-nude-600 uppercase tracking-widest mb-3">Status</p>
              <div className="flex items-center gap-3">
                <div
                  className="w-4 h-4 rounded-full"
                  style={{
                    backgroundColor: selectedDevice.status === "online" ? "#059669" : "#dc2626",
                  }}
                ></div>
                <span className="text-xl font-bold text-nude-950 capitalize">
                  {selectedDevice.status}
                </span>
              </div>
            </div>

            {/* Type */}
            <div className="rounded-xl border border-nude-200 bg-gradient-to-br from-white to-nude-50 p-5 hover:shadow-md transition-all duration-200">
              <p className="text-xs font-semibold text-nude-600 uppercase tracking-widest mb-3">Device Type</p>
              <p className="text-xl font-bold text-nude-950 capitalize">
                {selectedDevice.type === "sensor" ? "📊 Sensor" : "⚡ Relay"}
              </p>
            </div>

            {/* Temperature */}
            <div className="rounded-xl border border-nude-200 bg-gradient-to-br from-white to-nude-50 p-5 hover:shadow-md transition-all duration-200">
              <p className="text-xs font-semibold text-nude-600 uppercase tracking-widest mb-3">Temperature</p>
              <p className="text-xl font-bold text-nude-950">{hasTemperature ? `${selectedDevice.temperature}°C` : "No data yet"}</p>
            </div>

            {/* Humidity */}
            <div className="rounded-xl border border-nude-200 bg-gradient-to-br from-white to-nude-50 p-5 hover:shadow-md transition-all duration-200">
              <p className="text-xs font-semibold text-nude-600 uppercase tracking-widest mb-3">Humidity</p>
              <p className="text-xl font-bold text-nude-950">{hasHumidity ? `${selectedDevice.humidity}%` : "No data yet"}</p>
            </div>

            {/* Relay State */}
            <div className="rounded-xl border border-nude-200 bg-gradient-to-br from-white to-nude-50 p-5 hover:shadow-md transition-all duration-200">
              <p className="text-xs font-semibold text-nude-600 uppercase tracking-widest mb-3">Relay State</p>
              <p className="text-xl font-bold text-nude-950">
                {hasRelay ? (selectedDevice.relayState ? "✅ Activated" : "❌ Deactivated") : "No data yet"}
              </p>
            </div>

            {/* Device ID */}
            <div className="rounded-xl border border-nude-200 bg-gradient-to-br from-white to-nude-50 p-5 hover:shadow-md transition-all duration-200">
              <p className="text-xs font-semibold text-nude-600 uppercase tracking-widest mb-3">Device ID</p>
              <p className="text-sm font-mono text-nude-700 break-all font-medium">{selectedDevice.id}</p>
            </div>

            {/* Last Updated */}
            <div className="rounded-xl border border-nude-200 bg-gradient-to-br from-white to-nude-50 p-5 hover:shadow-md transition-all duration-200">
              <p className="text-xs font-semibold text-nude-600 uppercase tracking-widest mb-3">Last Updated</p>
              <p className="text-sm font-semibold text-nude-950">
                {(() => {
                  const raw = selectedDevice.lastUpdated || selectedDevice.updatedAt || selectedDevice.createdAt;
                  if (!raw) return "Not available";
                  const dateObj = raw?.toDate?.() || (raw?.seconds ? new Date(raw.seconds * 1000) : new Date(raw));
                  if (Number.isNaN(dateObj.getTime())) return "Not available";
                  return dateObj.toLocaleString();
                })()}
              </p>
            </div>

            {/* Source */}
            <div className="rounded-xl border border-nude-200 bg-gradient-to-br from-white to-nude-50 p-5 hover:shadow-md transition-all duration-200">
              <p className="text-xs font-semibold text-nude-600 uppercase tracking-widest mb-3">Source</p>
              <p className="text-sm font-semibold text-nude-950 capitalize">{selectedDevice.source || "manual"}</p>
            </div>

            {/* External Node ID */}
            {selectedDevice.externalNodeId && (
              <div className="rounded-xl border border-nude-200 bg-gradient-to-br from-white to-nude-50 p-5 hover:shadow-md transition-all duration-200">
                <p className="text-xs font-semibold text-nude-600 uppercase tracking-widest mb-3">External Node ID</p>
                <p className="text-sm font-mono text-nude-700 break-all font-medium">{selectedDevice.externalNodeId}</p>
              </div>
            )}

            {selectedDevice.connectionKeyHint && (
              <div className="rounded-xl border border-nude-200 bg-gradient-to-br from-white to-nude-50 p-5 hover:shadow-md transition-all duration-200">
                <p className="text-xs font-semibold text-nude-600 uppercase tracking-widest mb-3">Connection Key</p>
                <p className="text-sm font-mono text-nude-700 break-all font-medium">{selectedDevice.connectionKeyHint}</p>
              </div>
            )}

            {/* Close Button */}
            <button
              onClick={() => {
                setIsDetailModalOpen(false);
                setSelectedDevice(null);
              }}
              className="w-full rounded-lg bg-nude-700 px-6 py-3 font-semibold text-white hover:bg-nude-900 transition-all duration-200 active:scale-95 mt-6"
            >
              Close
            </button>
                </>
              );
            })()}
          </div>
        )}
      </Modal>
    </div>
  );
}
