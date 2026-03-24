import React from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
  Area,
  AreaChart,
} from "recharts";

export const TemperatureChart = ({ data }) => {
  if (!data || data.length === 0) {
    return (
      <div className="flex h-96 items-center justify-center rounded-lg border border-nude-300 bg-nude-50">
        <p className="text-nude-700">No data available</p>
      </div>
    );
  }

  const chartData = data.map((item) => ({
    ...item,
    time: item.timestamp
      ? new Date(item.timestamp.seconds * 1000).toLocaleTimeString()
      : item.time,
  }));

  return (
    <div className="rounded-lg border border-nude-300 bg-white p-4">
      <h3 className="mb-4 text-lg font-bold text-nude-950">Temperature Trend</h3>
      <ResponsiveContainer width="100%" height={300}>
        <AreaChart data={chartData}>
          <defs>
            <linearGradient id="colorTemp" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#CBAD8D" stopOpacity={0.8} />
              <stop offset="95%" stopColor="#CBAD8D" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#D1C7BD" />
          <XAxis dataKey="time" stroke="#A48374" />
          <YAxis stroke="#A48374" />
          <Tooltip
            contentStyle={{
              backgroundColor: "#F1EDE6",
              border: "1px solid #D1C7BD",
            }}
          />
          <Area
            type="monotone"
            dataKey="temperature"
            stroke="#A48374"
            fillOpacity={1}
            fill="url(#colorTemp)"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
};

export const HumidityChart = ({ data }) => {
  if (!data || data.length === 0) {
    return (
      <div className="flex h-96 items-center justify-center rounded-lg border border-nude-300 bg-nude-50">
        <p className="text-nude-700">No data available</p>
      </div>
    );
  }

  const chartData = data.map((item) => ({
    ...item,
    time: item.timestamp
      ? new Date(item.timestamp.seconds * 1000).toLocaleTimeString()
      : item.time,
  }));

  return (
    <div className="rounded-lg border border-nude-300 bg-white p-4">
      <h3 className="mb-4 text-lg font-bold text-nude-950">Humidity Trend</h3>
      <ResponsiveContainer width="100%" height={300}>
        <LineChart data={chartData}>
          <CartesianGrid strokeDasharray="3 3" stroke="#D1C7BD" />
          <XAxis dataKey="time" stroke="#A48374" />
          <YAxis stroke="#A48374" />
          <Tooltip
            contentStyle={{
              backgroundColor: "#F1EDE6",
              border: "1px solid #D1C7BD",
            }}
          />
          <Line
            type="monotone"
            dataKey="humidity"
            stroke="#A48374"
            dot={{ fill: "#CBAD8D", r: 4 }}
            activeDot={{ r: 6 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
};

export const MultiDataChart = ({ data, dataKeys = ["temperature", "humidity"] }) => {
  if (!data || data.length === 0) {
    return (
      <div className="flex h-96 items-center justify-center rounded-lg border border-nude-300 bg-nude-50">
        <p className="text-nude-700">No data available</p>
      </div>
    );
  }

  const chartData = data.map((item) => ({
    ...item,
    time: item.timestamp
      ? new Date(item.timestamp.seconds * 1000).toLocaleTimeString()
      : item.time,
  }));

  const colors = ["#CBAD8D", "#A48374", "#D1C7BD"];

  return (
    <div className="rounded-lg border border-nude-300 bg-white p-4">
      <h3 className="mb-4 text-lg font-bold text-nude-950">Device Metrics</h3>
      <ResponsiveContainer width="100%" height={300}>
        <LineChart data={chartData}>
          <CartesianGrid strokeDasharray="3 3" stroke="#D1C7BD" />
          <XAxis dataKey="time" stroke="#A48374" />
          <YAxis stroke="#A48374" />
          <Tooltip
            contentStyle={{
              backgroundColor: "#F1EDE6",
              border: "1px solid #D1C7BD",
            }}
          />
          <Legend />
          {dataKeys.map((key, index) => (
            <Line
              key={key}
              type="monotone"
              dataKey={key}
              stroke={colors[index % colors.length]}
              dot={false}
            />
          ))}
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
};
