import React from "react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

interface VendorPerformanceChartProps {
  data: any[];
}

export const VendorPerformanceChart: React.FC<VendorPerformanceChartProps> = ({ data }) => {
  const displayData =
    data && data.length > 0
      ? data
      : [
          { month: "Jan", sales: 12000, orders: 12 },
          { month: "Feb", sales: 15400, orders: 15 },
          { month: "Mar", sales: 18200, orders: 19 },
          { month: "Apr", sales: 22000, orders: 24 },
          { month: "May", sales: 26500, orders: 28 },
          { month: "Jun", sales: 31000, orders: 34 },
        ];

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-slate-900 text-white p-3 rounded-xl shadow-xl text-xs space-y-1 border border-slate-800">
          <p className="font-bold text-slate-200">{label}</p>
          <p className="text-emerald-400 font-semibold">
            Sales: ₣{Number(payload[0]?.value || 0).toLocaleString()}
          </p>
          {payload[0]?.payload?.orders != null && (
            <p className="text-slate-400">{payload[0]?.payload?.orders} completed orders</p>
          )}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs flex flex-col h-full">
      <div className="mb-6">
        <h3 className="text-base font-bold text-slate-900 tracking-tight">
          12-Month Sales Performance
        </h3>
        <p className="text-xs text-slate-400 mt-0.5">
          Historical store revenue and customer order trends
        </p>
      </div>

      <div className="flex-1 w-full min-h-[260px]">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={displayData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            <defs>
              <linearGradient id="vendorSalesGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#10b981" stopOpacity={0.0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
            <XAxis
              dataKey="month"
              axisLine={false}
              tickLine={false}
              tick={{ fill: "#94a3b8", fontSize: 11 }}
            />
            <YAxis
              axisLine={false}
              tickLine={false}
              tick={{ fill: "#94a3b8", fontSize: 11 }}
              tickFormatter={(val) => `₣${val >= 1000 ? `${(val / 1000).toFixed(0)}k` : val}`}
            />
            <Tooltip content={<CustomTooltip />} />
            <Area
              type="monotone"
              dataKey="sales"
              stroke="#059669"
              strokeWidth={2.5}
              fillOpacity={1}
              fill="url(#vendorSalesGrad)"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};
