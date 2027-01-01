import React from "react";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";

interface VendorOrderStatusChartProps {
  data: any[];
}

export const VendorOrderStatusChart: React.FC<VendorOrderStatusChartProps> = ({ data }) => {
  const defaultColors = ["#f59e0b", "#3b82f6", "#10b981", "#8b5cf6", "#ef4444"];
  const displayData =
    data && data.length > 0
      ? data.map((d, i) => ({
          name: d.name || d.status || `Status ${i + 1}`,
          value: Number(d.value || d.count || 0),
          color: d.color || defaultColors[i % defaultColors.length],
        }))
      : [
          { name: "Delivered", value: 45, color: "#10b981" },
          { name: "Processing", value: 18, color: "#3b82f6" },
          { name: "Pending", value: 12, color: "#f59e0b" },
          { name: "Shipped", value: 14, color: "#8b5cf6" },
          { name: "Cancelled", value: 3, color: "#ef4444" },
        ];

  const total = displayData.reduce((acc, cur) => acc + cur.value, 0);

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const item = payload[0].payload;
      const pct = total > 0 ? ((item.value / total) * 100).toFixed(1) : 0;
      return (
        <div className="bg-slate-900 text-white p-2.5 rounded-xl text-xs border border-slate-800 shadow-lg">
          <p className="font-bold text-slate-200">{item.name}</p>
          <p className="text-slate-400">
            {item.value} orders ({pct}%)
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs flex flex-col h-full">
      <div className="mb-4">
        <h3 className="text-base font-bold text-slate-900 tracking-tight">Order Status</h3>
        <p className="text-xs text-slate-400 mt-0.5">Fulfillment lifecycle distribution</p>
      </div>

      <div className="flex-1 w-full min-h-[200px] relative flex items-center justify-center">
        <ResponsiveContainer width="100%" height={200}>
          <PieChart>
            <Pie
              data={displayData}
              innerRadius={50}
              outerRadius={75}
              paddingAngle={4}
              dataKey="value"
            >
              {displayData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} stroke="none" />
              ))}
            </Pie>
            <Tooltip content={<CustomTooltip />} />
          </PieChart>
        </ResponsiveContainer>

        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
          <span className="text-lg font-black text-slate-900 leading-none">{total}</span>
          <span className="text-[10px] uppercase font-bold text-slate-400 mt-0.5">Orders</span>
        </div>
      </div>

      <div className="mt-3 pt-3 border-t border-slate-100 grid grid-cols-2 gap-2 text-xs">
        {displayData.map((item, idx) => (
          <div key={idx} className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: item.color }} />
            <span className="text-slate-600 truncate">{item.name}</span>
            <span className="ml-auto font-bold text-slate-800">{item.value}</span>
          </div>
        ))}
      </div>
    </div>
  );
};
