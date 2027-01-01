import React, { useState } from "react";
import { Users } from "lucide-react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";
import {
  DashboardPeriod,
  useAdminCustomersGraph,
} from "../hooks/useAdminAnalytics";

const PERIOD_LABELS: { key: DashboardPeriod; label: string }[] = [
  { key: "24h", label: "24 Hours" },
  { key: "7d", label: "7 Days" },
  { key: "month", label: "Month" },
  { key: "year", label: "Year" },
];

const DarkChartTooltip: React.FC<any> = ({ active, payload, label }) => {
  if (!active || !payload || !payload.length) return null;
  return (
    <div className="bg-slate-900/95 backdrop-blur-md text-white p-3 rounded-xl text-xs border border-slate-800 shadow-xl min-w-[150px] space-y-1.5">
      <p className="font-bold text-slate-300 border-b border-slate-800 pb-1">
        {label}
      </p>
      {payload.map((entry: any, idx: number) => (
        <div key={idx} className="flex items-center justify-between gap-4">
          <span className="flex items-center gap-1.5 text-slate-300">
            <span
              className="w-2 h-2 rounded-full shrink-0"
              style={{ backgroundColor: entry.color }}
            />
            {entry.name}:
          </span>
          <span className="font-bold text-white">
            {Number(entry.value || 0).toLocaleString()}
          </span>
        </div>
      ))}
    </div>
  );
};

export const AdminCustomersGraphCard: React.FC = () => {
  const [period, setPeriod] = useState<DashboardPeriod>("7d");
  const { data = [], isLoading } = useAdminCustomersGraph(period);

  return (
    <div
      className={`bg-white rounded-2xl border border-slate-200/80 p-5 shadow-2xs space-y-4 transition-opacity ${
        isLoading ? "opacity-75" : "opacity-100"
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <Users className="w-4 h-4 text-purple-600" />
            Customer Acquisition Wave
          </h3>
          <p className="text-[11px] text-slate-500">
            New customer signups over time
          </p>
        </div>
        <div className="inline-flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200/70">
          {PERIOD_LABELS.map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => setPeriod(item.key)}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-all cursor-pointer ${
                period === item.key
                  ? "bg-white text-slate-900 shadow-2xs"
                  : "text-slate-500 hover:text-slate-800"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      <div className="h-72 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id="customerWave" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.35} />
                <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0.02} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
            <XAxis
              dataKey="label"
              axisLine={false}
              tickLine={false}
              tick={{ fontSize: 11, fill: "#64748b" }}
            />
            <YAxis
              width={40}
              axisLine={false}
              tickLine={false}
              tick={{ fontSize: 11, fill: "#64748b" }}
              tickFormatter={(v: number) =>
                v >= 1000000
                  ? `${(v / 1000000).toFixed(1).replace(/\.0$/, "")}M`
                  : v >= 1000
                    ? `${(v / 1000).toFixed(1).replace(/\.0$/, "")}k`
                    : String(v)
              }
            />
            <Tooltip
              content={<DarkChartTooltip />}
              cursor={{ stroke: "rgba(148, 163, 184, 0.35)" }}
            />
            <Area
              type="monotone"
              dataKey="customers"
              name="New Customers"
              stroke="#7c3aed"
              strokeWidth={2.5}
              fill="url(#customerWave)"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default AdminCustomersGraphCard;
