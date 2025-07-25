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


interface ChartConfig {
  type: "pie" | "bar" | "table" | string;
  data: {
    labels: string[];
    datasets: {
      label: string;
      data: number[];
    }[];
  };
}

interface ChartRendererProps {
  chartConfig: ChartConfig;
}

export default function ChartRenderer({ chartConfig }: ChartRendererProps) {
  console.log("📊 chartConfig input:", chartConfig);

  if (
    !chartConfig ||
    typeof chartConfig !== "object" ||
    !chartConfig.type ||
    !chartConfig.data
  ) {
    return <p className="text-red-500 text-sm">Ogiltig diagramdata</p>;
  }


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
    data.labels?.map((label: string, index: number) => {
      const obj: any = { name: label };
      data.datasets.forEach((ds: any) => {
        obj[ds.label] = ds.data[index];
      });
      return obj;
    }) ?? [];

  return (
    <div className="w-full my-4">
      {type === "pie" && (
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={pieData}
                dataKey="value"
                nameKey="name"
                outerRadius={80}
                label
              >
                {pieData.map((_, index) => (
                  <Cell
                    key={`cell-${index}`}
                    fill={colors[index % colors.length]}
                  />
                ))}
              </Pie>
              <Tooltip />
              <Legend verticalAlign="bottom" />
            </PieChart>
          </ResponsiveContainer>
        </div>
      )}

      {type === "bar" && (
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={barData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Legend />
              {data.datasets.map((ds: any, index: number) => (
                <Bar
                  key={index}
                  dataKey={ds.label}
                  fill={colors[index % colors.length]}
                />
              ))}
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {type === "table" && (
        <div className="overflow-x-auto text-sm">
          <table className="min-w-full table-auto border border-border bg-muted/30 rounded-md overflow-hidden">
            <thead>
              <tr>
                <th className="border p-2 text-left bg-muted">Kategori</th>
                {data.labels.map((label: string, i: number) => (
                  <th key={i} className="border p-2 text-left bg-muted">
                    {label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {data.datasets.map((ds: any, i: number) => (
                <tr key={i}>
                  <td className="border p-2 font-medium">{ds.label}</td>
                  {ds.data.map((val: number, j: number) => (
                    <td key={j} className="border p-2">
                      {val}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {!["pie", "bar", "table"].includes(type) && (
        <p className="text-red-500 text-sm">
          Diagramtypen "{type}" stöds inte ännu.
        </p>
      )}
    </div>
  );
}
