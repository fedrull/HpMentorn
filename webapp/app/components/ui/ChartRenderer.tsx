"use client";

import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Legend,
} from "recharts";

interface ChartRendererProps {
  chartConfig: any; // GPT:s chart_config
}

export default function ChartRenderer({ chartConfig }: ChartRendererProps) {
  const { type, data } = chartConfig;

  const colors = [
    "#6366f1", // Indigo
    "#22c55e", // Green
    "#eab308", // Yellow
    "#ef4444", // Red
    "#9ca3af", // Gray
    "#3b82f6", // Blue
    "#f97316", // Orange
  ];

  const pieData =
    data.labels?.map((label: string, index: number) => ({
      name: label,
      value: data.datasets[0].data[index],
    })) ?? [];

  const barData =
    data.labels?.map((label: string, index: number) => ({
      name: label,
      value: data.datasets[0].data[index],
    })) ?? [];

  return (
    <div className="w-full h-72">
      <ResponsiveContainer width="100%" height="100%">
        {type === "pie" ? (
          <PieChart>
            <Pie
              data={pieData}
              dataKey="value"
              nameKey="name"
              outerRadius={80}
              label
            >
              {pieData.map(
                (item: { name: string; value: number }, index: number) => (
                  <Cell
                    key={`cell-${index}`}
                    fill={colors[index % colors.length]}
                  />
                )
              )}
            </Pie>
            <Tooltip />
            <Legend verticalAlign="bottom" />
          </PieChart>
        ) : type === "bar" ? (
          <BarChart data={barData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="name" />
            <YAxis />
            <Tooltip />
            <Legend />
            <Bar dataKey="value" fill={colors[0]} />
          </BarChart>
        ) : (
          <></>
        )}
      </ResponsiveContainer>
    </div>
  );
}
