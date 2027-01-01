import React from "react";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";
import { StatusDistributionPoint } from "../../types";

interface OrderStatusBreakdownProps {
  data: StatusDistributionPoint[];
}

export const OrderStatusBreakdown: React.FC<OrderStatusBreakdownProps> = ({ data }) => {
  const total = data.reduce((acc, cur) => acc + (cur.value || cur.count || 0), 0);

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const item = payload[0].payload;
      const count = item.value || item.count || 0;
      const pct = total > 0 ? ((count / total) * 100).toFixed(1) : 0;
      return (
        <div className="bg-slate-900 text-white p-2.5 rounded-xl text-xs border border-slate-800 shadow-lg">
          <p className="font-bold text-slate-200">{item.name}</p>
          <p className="text-slate-400">
            {count} orders ({pct}%)
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs flex flex-col h-full">
      <div className="mb-4">
        <h3 className="text-base font-bold text-slate-900 tracking-tight">Order Status Breakdown</h3>
        <p className="text-xs text-slate-400 mt-0.5">Distribution across the fulfillment pipeline</p>
      </div>

      <div className="flex-1 w-full min-h-[220px] relative flex items-center justify-center">
        <ResponsiveContainer width="100%" height={220}>
          <PieChart>
            <Pie
              data={data}
              innerRadius={55}
              outerRadius={85}
              paddingAngle={4}
              dataKey="value"
            >
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} stroke="none" />
              ))}
            </Pie>
            <Tooltip content={<CustomTooltip />} />
          </PieChart>
        </ResponsiveContainer>

        {/* Center count overlay */}
        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
          <span className="text-xl font-black text-slate-900 leading-none">{total}</span>
          <span className="text-[10px] uppercase font-bold text-slate-400 mt-0.5">Orders</span>
        </div>
      </div>

      {/* Legend list */}
      <div className="mt-4 pt-4 border-t border-slate-100 space-y-2">
        {data.map((item, idx) => {
          const count = item.value || item.count || 0;
          const pct = total > 0 ? ((count / total) * 100).toFixed(0) : 0;
          return (
            <div key={idx} className="flex items-center justify-between text-xs">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: item.color }} />
                <span className="text-slate-600 font-medium">{item.name}</span>
              </div>
              <div className="flex items-center gap-1.5 font-bold text-slate-800">
                <span>{count}</span>
                <span className="text-slate-400 text-[10px] font-normal">({pct}%)</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
