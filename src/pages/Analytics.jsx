import { useEffect, useState } from "react";
import { Sidebar } from "../components/Sidebar";
import { MultiDataChart, TemperatureChart, HumidityChart } from "../components/Charts";
import { LoadingSpinner } from "../components/UI";
import { getDevices, getDeviceDataByTime } from "../services/deviceService";

export default function Analytics() {
  const [devices, setDevices] = useState([]);
  const [selectedDevice, setSelectedDevice] = useState(null);
  const [deviceData, setDeviceData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [timeRange, setTimeRange] = useState(24); // hours

  useEffect(() => {
    loadDevices();
  }, []);

  useEffect(() => {
    if (selectedDevice) {
      loadDeviceData(selectedDevice.id, timeRange);
    }
  }, [selectedDevice, timeRange]);

  const loadDevices = async () => {
    try {
      setLoading(true);
      const devicesData = await getDevices();
      setDevices(devicesData);
      if (devicesData.length > 0) {
        setSelectedDevice(devicesData[0]);
      }
    } catch (error) {
      console.error("Error loading devices:", error);
    } finally {
      setLoading(false);
    }
  };

  const loadDeviceData = async (deviceId, hours) => {
    try {
      const data = await getDeviceDataByTime(deviceId, hours);
      setDeviceData(data);
    } catch (error) {
      console.error("Error loading analytics:", error);
    }
  };

  if (loading) {
    return <LoadingSpinner />;
  }

  const temperatureData = deviceData.filter((d) => d.temperature !== undefined);
  const humidityData = deviceData.filter((d) => d.humidity !== undefined);

  return (
    <div className="flex h-screen bg-white">
      <Sidebar />

      <div className="flex-1 overflow-y-auto">
        {/* Header Section */}
        <div className="sticky top-0 z-40 border-b border-nude-200 bg-white shadow-sm">
          <div className="px-8 py-6">
            <div className="flex justify-between items-start mb-4">
              <div>
                <h1 className="text-3xl font-semibold text-nude-950">Analytics</h1>
                <p className="text-nude-600 text-sm mt-1">Historical data and trends</p>
              </div>
              <div className="text-right">
                <p className="text-xs text-nude-600">Last updated</p>
                <p className="text-sm font-semibold text-nude-950">{new Date().toLocaleTimeString()}</p>
              </div>
            </div>
          </div>
        </div>

        <div className="p-8">
          {/* Controls Card */}
          <div className="mb-8 rounded-xl border border-nude-200 bg-gradient-to-br from-white via-nude-50 to-white p-8 shadow-lg backdrop-blur">
            <div className="mb-8">
              <h2 className="text-2xl font-bold text-nude-950">Data Selection</h2>
              <p className="text-sm text-nude-600 mt-1">Choose device and time range to analyze</p>
            </div>
            
            <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
              {/* Select Device */}
              <div>
                <label className="block text-sm font-semibold text-nude-950 mb-3 tracking-wide">
                  📊 SELECT DEVICE
                </label>
                <select
                  value={selectedDevice?.id || ""}
                  onChange={(e) => {
                    const device = devices.find((d) => d.id === e.target.value);
                    setSelectedDevice(device);
                  }}
                  className="w-full rounded-lg border-2 bg-white px-5 py-3 text-nude-950 font-medium transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 appearance-none cursor-pointer"
                  style={{ 
                    borderColor: '#D1C7BD',
                    backgroundImage: `url("data:image/svg+xml;charset=UTF-8,%3csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%233A2D28' stroke-width='2'%3e%3cpolyline points='6 9 12 15 18 9'%3e%3c/polyline%3e%3c/svg%3e")`,
                    backgroundRepeat: 'no-repeat',
                    backgroundPosition: 'right 0.75rem center',
                    backgroundSize: '1.5em 1.5em',
                    paddingRight: '2.5rem'
                  }}
                >
                  {devices.map((device) => (
                    <option key={device.id} value={device.id}>
                      {device.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Time Range */}
              <div>
                <label className="block text-sm font-semibold text-nude-950 mb-3 tracking-wide">
                  ⏱️ TIME RANGE
                </label>
                <select
                  value={timeRange}
                  onChange={(e) => setTimeRange(Number(e.target.value))}
                  className="w-full rounded-lg border-2 bg-white px-5 py-3 text-nude-950 font-medium transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 appearance-none cursor-pointer"
                  style={{ 
                    borderColor: '#D1C7BD',
                    backgroundImage: `url("data:image/svg+xml;charset=UTF-8,%3csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%233A2D28' stroke-width='2'%3e%3cpolyline points='6 9 12 15 18 9'%3e%3c/polyline%3e%3c/svg%3e")`,
                    backgroundRepeat: 'no-repeat',
                    backgroundPosition: 'right 0.75rem center',
                    backgroundSize: '1.5em 1.5em',
                    paddingRight: '2.5rem'
                  }}
                >
                  <option value={1}>Last 1 Hour</option>
                  <option value={6}>Last 6 Hours</option>
                  <option value={24}>Last 24 Hours</option>
                  <option value={168}>Last 7 Days</option>
                  <option value={720}>Last 30 Days</option>
                </select>
              </div>
            </div>
          </div>

          {/* Charts Section */}
          {selectedDevice && (
            <div className="space-y-8">
              {temperatureData.length > 0 && (
                <div className="rounded-xl border border-nude-200 bg-gradient-to-br from-white to-nude-50 p-8 shadow-lg">
                  <h3 className="text-lg font-bold text-nude-950 mb-6">Temperature Trends</h3>
                  <TemperatureChart data={temperatureData} />
                </div>
              )}

              {humidityData.length > 0 && (
                <div className="rounded-xl border border-nude-200 bg-gradient-to-br from-white to-nude-50 p-8 shadow-lg">
                  <h3 className="text-lg font-bold text-nude-950 mb-6">Humidity Trends</h3>
                  <HumidityChart data={humidityData} />
                </div>
              )}

              {temperatureData.length > 0 && humidityData.length > 0 && (
                <div className="rounded-xl border border-nude-200 bg-gradient-to-br from-white to-nude-50 p-8 shadow-lg">
                  <h3 className="text-lg font-bold text-nude-950 mb-6">Combined Analysis</h3>
                  <MultiDataChart
                    data={deviceData}
                    dataKeys={["temperature", "humidity"]}
                  />
                </div>
              )}

              {deviceData.length === 0 && (
                <div className="rounded-xl border-2 p-16 text-center shadow-lg" style={{ borderColor: '#CBAD8D', backgroundColor: '#FAF8F6' }}>
                  <div className="mb-6 text-6xl">📈</div>
                  <h3 className="text-2xl font-bold text-nude-950 mb-3">No Data Available</h3>
                  <p className="text-nude-700 text-base max-w-md mx-auto leading-relaxed">
                    Historical data will appear here once measurements are collected for the selected device and time period.
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
