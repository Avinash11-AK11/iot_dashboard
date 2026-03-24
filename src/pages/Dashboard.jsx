import { useEffect, useState, useMemo } from "react";
import { useAuth } from "../context/AuthContext";
import { Sidebar } from "../components/Sidebar";
import { TemperatureChart, HumidityChart } from "../components/Charts";
import { LoadingSpinner } from "../components/UI";
import {
  subscribeToDevices,
  subscribeToDeviceData,
  updateRelayState,
} from "../services/deviceService";

export default function Dashboard() {
  const { userRole, hasPermission } = useAuth();
  const [devices, setDevices] = useState([]);
  const [selectedDevice, setSelectedDevice] = useState(null);
  const [deviceData, setDeviceData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusSummary, setStatusSummary] = useState(null);
  const [relayLoading, setRelayLoading] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [currentTime, setCurrentTime] = useState(new Date());
  useEffect(() => {
    setLoading(true);

    const unsubscribeDevices = subscribeToDevices(
      (devicesData) => {
        setDevices(devicesData);

        const summary = {
          total: devicesData.length,
          online: devicesData.filter((d) => d.status === "online").length,
          offline: devicesData.filter((d) => d.status === "offline").length,
          devices: devicesData,
        };
        setStatusSummary(summary);

        setSelectedDevice((prevSelected) => {
          if (!devicesData.length) {
            return null;
          }

          if (!prevSelected) {
            return devicesData[0];
          }

          const updatedSelected = devicesData.find((d) => d.id === prevSelected.id);
          return updatedSelected || devicesData[0];
        });

        setLoading(false);
      },
      (subscriptionError) => {
        console.error("Error loading dashboard:", subscriptionError);
        setLoading(false);
      }
    );

    return () => unsubscribeDevices();
  }, []);

  useEffect(() => {
    if (!selectedDevice?.id) {
      setDeviceData([]);
      return;
    }

    const unsubscribeHistory = subscribeToDeviceData(
      selectedDevice.id,
      50,
      (history) => setDeviceData(history),
      (subscriptionError) => {
        console.error("Error loading device history:", subscriptionError);
      }
    );

    return () => unsubscribeHistory();
  }, [selectedDevice]);

  useEffect(() => {
    if (!selectedDevice?.id || deviceData.length === 0) {
      return;
    }

    const latestPoint = deviceData[deviceData.length - 1];
    if (!latestPoint) return;

    setSelectedDevice((prev) => {
      if (!prev) return prev;

      return {
        ...prev,
        temperature: latestPoint.temperature ?? prev.temperature,
        humidity: latestPoint.humidity ?? prev.humidity,
        relayState:
          typeof latestPoint.relayState === "boolean"
            ? latestPoint.relayState
            : prev.relayState,
        status: latestPoint.status || prev.status,
        lastUpdated: latestPoint.timestamp || prev.lastUpdated,
      };
    });
  }, [deviceData, selectedDevice?.id]);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const filteredDevices = useMemo(() => {
    return devices.filter(d => {
      const deviceName = (d.name || "").toLowerCase();
      const deviceType = (d.type || "").toLowerCase();
      const searchLower = searchQuery.toLowerCase();
      return deviceName.includes(searchLower) || deviceType.includes(searchLower);
    }).sort((a, b) => {
      if (a.status !== b.status) {
        return a.status === "online" ? -1 : 1;
      }
      return (a.name || "").localeCompare(b.name || "");
    });
  }, [devices, searchQuery]);

  const temperatureData = useMemo(() => 
    deviceData.filter((d) => d.temperature !== undefined),
    [deviceData]
  );

  const humidityData = useMemo(() => 
    deviceData.filter((d) => d.humidity !== undefined),
    [deviceData]
  );

  const handleRelayToggle = async (deviceId) => {
    try {
      setRelayLoading(deviceId);
      const device = devices.find((d) => d.id === deviceId);
      if (!device) {
        alert("Device not found");
        setRelayLoading(null);
        return;
      }
      
      await updateRelayState(deviceId, !(device.relayState ?? false));

      // Update local state
      const updatedDevices = devices.map((d) =>
        d.id === deviceId ? { ...d, relayState: !(d.relayState ?? false) } : d
      );
      setDevices(updatedDevices);

      if (selectedDevice?.id === deviceId) {
        setSelectedDevice({ ...selectedDevice, relayState: !(selectedDevice.relayState ?? false) });
      }
    } catch (error) {
      console.error("Error toggling relay:", error);
      alert("Failed to toggle relay. Please try again.");
    } finally {
      setRelayLoading(null);
    }
  };

  if (loading) {
    return <LoadingSpinner />;
  }

  return (
    <div className="flex h-screen bg-white">
      <Sidebar />

      <div className="flex-1 overflow-y-auto">
        {/* Header Section */}
        <div className="sticky top-0 z-40 border-b border-nude-200 bg-white">
          <div className="px-8 py-6">
            <div className="flex justify-between items-start mb-6">
              <div>
                <h1 className="text-3xl font-semibold text-nude-950">Dashboard</h1>
                <p className="text-nude-700 text-sm mt-1">
                  {userRole === 'admin' && 'Full system access - View & Control everything'}
                  {userRole === 'operator' && 'Monitor devices & Control relays'}
                  {userRole === 'viewer' && 'Read-only dashboard access'}
                </p>
              </div>
              <div className="text-right">
                <p className="text-xs text-nude-700">Last updated</p>
                <p className="text-sm font-semibold text-nude-950">{currentTime.toLocaleTimeString()}</p>
              </div>
            </div>

            {statusSummary && (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                <div className="rounded-2xl border border-nude-300 bg-gradient-to-br from-white via-nude-50 to-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md">
                  <div className="mb-3 h-1 w-12 rounded-full bg-nude-500"></div>
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wide text-nude-700">Total Devices</p>
                      <p className="mt-3 text-5xl font-bold text-nude-950">{statusSummary.total}</p>
                    </div>
                    <div className="rounded-2xl bg-nude-500 p-4 text-white shadow-sm">
                      <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 3H5a2 2 0 00-2 2v4a2 2 0 002 2h4a2 2 0 002-2V5a2 2 0 00-2-2z" />
                      </svg>
                    </div>
                  </div>
                </div>

                <div className="rounded-2xl border border-nude-300 bg-gradient-to-br from-white via-nude-50 to-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md">
                  <div className="mb-3 h-1 w-12 rounded-full bg-nude-300"></div>
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wide text-nude-700">Online</p>
                      <p className="mt-3 text-5xl font-bold text-nude-950">{statusSummary.online}</p>
                    </div>
                    <div className="rounded-2xl bg-nude-300 p-4 text-nude-950 shadow-sm">
                      <svg className="h-6 w-6" fill="currentColor" viewBox="0 0 24 24">
                        <circle cx="12" cy="12" r="4" />
                      </svg>
                    </div>
                  </div>
                </div>

                <div className="rounded-2xl border border-nude-300 bg-gradient-to-br from-white via-nude-100 to-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md">
                  <div className="mb-3 h-1 w-12 rounded-full bg-nude-500"></div>
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wide text-nude-700">Offline</p>
                      <p className="mt-3 text-5xl font-bold text-nude-950">{statusSummary.offline}</p>
                    </div>
                    <div className="rounded-2xl border border-nude-300 bg-white p-4 text-nude-700 shadow-sm">
                      <svg className="h-6 w-6" fill="currentColor" viewBox="0 0 24 24">
                        <circle cx="12" cy="12" r="4" />
                      </svg>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Main Content */}
        <div className="p-8">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
            {/* Left Sidebar - Device List */}
            <div className="lg:col-span-1">
              <div className="sticky top-32 space-y-4">
                {/* Search Bar */}
                <div>
                  <div className="relative">
                    <input
                      type="text"
                      placeholder="Search devices..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full rounded-xl border-2 border-nude-300 bg-white px-4 py-3 text-nude-950 placeholder-nude-500 transition-colors duration-300 focus:outline-none focus:border-nude-700"
                    />
                    <svg className="absolute right-4 top-3.5 h-5 w-5 text-nude-500 pointer-events-none" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                    </svg>
                  </div>
                </div>

                {/* Device List */}
                <div>
                  <div className="flex justify-between items-center mb-4">
                    <h2 className="text-lg font-semibold text-nude-950">Devices</h2>
                    <span className="text-xs font-semibold text-nude-700 bg-nude-100 rounded-full px-3 py-1">
                      {filteredDevices.length}
                    </span>
                  </div>

                  <div className="space-y-2 max-h-[calc(100vh-400px)] overflow-y-auto pr-2 custom-scrollbar">
                    {filteredDevices.length > 0 ? (
                      filteredDevices.map((device, idx) => (
                        <button
                          key={device.id}
                          onClick={() => setSelectedDevice(device)}
                          className={`w-full rounded-xl border p-3 text-left transition-all duration-300 ${
                            selectedDevice?.id === device.id
                              ? "border-nude-500 bg-nude-100"
                              : "border-nude-200 bg-white hover:border-nude-300 hover:bg-nude-50"
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex-1 min-w-0">
                              <h3 className="font-semibold text-nude-950 text-sm">{device.name}</h3>
                              <p className="text-xs text-nude-700 mt-0.5 capitalize">{device.type}</p>
                            </div>
                            <div className={`flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ${
                              device.status === "online"
                                ? "bg-nude-200 text-nude-950"
                                : "bg-nude-100 text-nude-700"
                            }`}>
                              <span className={`h-1.5 w-1.5 rounded-full ${device.status === "online" ? "bg-nude-700" : "bg-nude-300"}`}></span>
                              {device.status === "online" ? "Online" : "Offline"}
                            </div>
                          </div>
                        </button>
                      ))
                    ) : (
                      <div className="text-center py-8 text-nude-500">
                        <p className="text-sm">No devices found</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Right Content - Device Details */}
            <div className="lg:col-span-2">
              {selectedDevice ? (
                <div className="space-y-6">
                  {/* Device Card */}
                  <div>
                    <div className="rounded-2xl border border-nude-200 bg-gradient-to-br from-white via-nude-50 to-white p-6 shadow-sm">
                      <div className="flex justify-between items-start mb-6">
                        <div>
                          <div className="flex items-center gap-2 mb-2">
                            <h2 className="text-2xl font-semibold text-nude-950">{selectedDevice.name}</h2>
                            <div className={`h-3 w-3 rounded-full ${
                              selectedDevice.status === "online" ? "bg-nude-700" : "bg-nude-300"
                            }`}></div>
                          </div>
                          <p className="text-nude-700 text-sm">Type: <span className="font-medium text-nude-950 capitalize">{selectedDevice.type}</span></p>
                        </div>
                        <div className={`rounded-full px-3 py-1 text-xs font-semibold ${
                          selectedDevice.status === "online"
                            ? "bg-nude-200 text-nude-950"
                            : "bg-nude-100 text-nude-700"
                        }`}>
                          {selectedDevice.status === "online" ? "Online" : "Offline"}
                        </div>
                      </div>

                      {/* Device Info Grid */}
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-6">
                        {selectedDevice.temperature !== undefined && (
                          <div className="bg-white rounded-lg p-4 border border-nude-200">
                            <p className="text-xs text-nude-700 font-medium uppercase">Temperature</p>
                            <p className="text-2xl font-semibold text-nude-950 mt-2">{selectedDevice.temperature}°</p>
                            <p className="text-xs text-nude-500 mt-1">Celsius</p>
                          </div>
                        )}
                        {selectedDevice.humidity !== undefined && (
                          <div className="bg-white rounded-lg p-4 border border-nude-200">
                            <p className="text-xs text-nude-700 font-medium uppercase">Humidity</p>
                            <p className="text-2xl font-semibold text-nude-950 mt-2">{selectedDevice.humidity}%</p>
                            <p className="text-xs text-nude-500 mt-1">Moisture</p>
                          </div>
                        )}
                        {selectedDevice.relayState !== undefined && (
                          <div className="bg-white rounded-lg p-4 border border-nude-200">
                            <p className="text-xs text-nude-700 font-medium uppercase">Relay</p>
                            <div className="flex items-center gap-2 mt-2">
                              <div className={`h-2 w-2 rounded-full ${selectedDevice.relayState ? "bg-nude-700" : "bg-nude-300"}`}></div>
                              <p className="text-lg font-semibold text-nude-950">{selectedDevice.relayState ? "ON" : "OFF"}</p>
                            </div>
                          </div>
                        )}
                      </div>

                      {/* Control Section */}
                      {selectedDevice.type === "relay" && (
                        <div className="pt-4 space-y-3">
                          {!hasPermission("control_relay") && (
                            <div className="rounded-lg border border-nude-300 bg-nude-100 p-3">
                              <p className="text-sm text-nude-950">
                                <span className="font-semibold">⚠️ Restricted:</span> Your role ({userRole}) doesn't have relay control permission. Only{' '}
                                <span className="font-semibold">Admins & Operators</span> can control relays.
                              </p>
                            </div>
                          )}
                          <button
                            onClick={() => handleRelayToggle(selectedDevice.id)}
                            disabled={relayLoading === selectedDevice.id || selectedDevice.status !== "online" || !hasPermission("control_relay")}
                            className={`w-full py-2 rounded-lg font-semibold text-white transition-colors duration-300 ${
                              !hasPermission("control_relay")
                                ? "cursor-not-allowed bg-nude-300"
                                : selectedDevice.relayState
                                ? "bg-nude-700 hover:bg-nude-900"
                                : "bg-nude-500 hover:bg-nude-700"
                            } disabled:opacity-50 disabled:cursor-not-allowed`}
                          >
                            {relayLoading === selectedDevice.id ? (
                              <span className="inline-block animate-spin">⟳</span>
                            ) : selectedDevice.relayState ? (
                              "Deactivate Relay"
                            ) : (
                              "Activate Relay"
                            )}
                          </button>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Charts Section */}
                  {deviceData.length > 0 && (
                    <>
                      {temperatureData.length > 0 && (
                        <div>
                          <div className="rounded-lg border border-nude-200 bg-white p-6 shadow-sm">
                            <div className="flex justify-between items-center mb-4">
                              <h3 className="text-lg font-semibold text-nude-950">Temperature Trends</h3>
                              <span className="rounded-full bg-nude-100 px-2 py-1 text-xs font-semibold text-nude-700">
                                {temperatureData.length} readings
                              </span>
                            </div>
                            <TemperatureChart data={temperatureData} />
                          </div>
                        </div>
                      )}
                      {humidityData.length > 0 && (
                        <div>
                          <div className="rounded-lg border border-nude-200 bg-white p-6 shadow-sm">
                            <div className="flex justify-between items-center mb-4">
                              <h3 className="text-lg font-semibold text-nude-950">Humidity Trends</h3>
                              <span className="rounded-full bg-nude-100 px-2 py-1 text-xs font-semibold text-nude-700">
                                {humidityData.length} readings
                              </span>
                            </div>
                            <HumidityChart data={humidityData} />
                          </div>
                        </div>
                      )}
                    </>
                  )}

                  {deviceData.length === 0 && (
                    <div className="rounded-lg border border-dashed border-nude-300 bg-nude-50 p-12 text-center">
                      <svg className="h-10 w-10 text-nude-500 mx-auto mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                      </svg>
                      <p className="text-nude-950 text-base font-semibold">No Data Available Yet</p>
                      <p className="text-nude-700 text-sm mt-2">Historical data will appear as measurements are collected</p>
                    </div>
                  )}
                </div>
              ) : (
                <div className="rounded-lg border border-dashed border-nude-300 bg-nude-50 p-16 text-center flex flex-col items-center justify-center min-h-96">
                  <svg className="h-12 w-12 text-nude-500 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" />
                  </svg>
                  <p className="text-nude-950 text-xl font-semibold">Select a Device</p>
                  <p className="text-nude-700 text-sm mt-2">Choose a device from the list to view its details</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <style>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 6px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #A48374;
          border-radius: 3px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: #8b6f5f;
        }
      `}</style>
    </div>
  );
}