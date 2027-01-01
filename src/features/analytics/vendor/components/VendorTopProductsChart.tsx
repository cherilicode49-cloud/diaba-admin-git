import React from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts";

interface VendorTopProductsChartProps {
  data: any[];
}

export const VendorTopProductsChart: React.FC<VendorTopProductsChartProps> = ({ data }) => {
  const displayData =
    data && data.length > 0
      ? data.slice(0, 5).map((d) => ({
          name: d.product_name || d.name || "Item",
          sales: Number(d.total_sales || d.sales || d.count || 0),
        }))
      : [
          { name: "Sublimation Paper A4", sales: 85 },
          { name: "Eco Solvent Ink 1L", sales: 62 },
          { name: "Heat Press Silicone Pad", sales: 48 },
          { name: "DTF Transfer Film 100m", sales: 39 },
          { name: "Teflon High Heat Sheet", sales: 26 },
        ];

  const colors = ["#10b981", "#3b82f6", "#6366f1", "#8b5cf6", "#ec4899"];

  return (
    <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs flex flex-col h-full">
      <div className="mb-4">
        <h3 className="text-base font-bold text-slate-900 tracking-tight">Top Selling Products</h3>
        <p className="text-xs text-slate-400 mt-0.5">Most in-demand catalog items by units sold</p>
      </div>

      <div className="flex-1 w-full min-h-[220px]">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={displayData}
            layout="vertical"
            margin={{ top: 5, right: 20, left: 10, bottom: 5 }}
          >
            <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f1f5f9" />
            <XAxis
              type="number"
              axisLine={false}
              tickLine={false}
              tick={{ fill: "#94a3b8", fontSize: 11 }}
            />
            <YAxis
              type="category"
              dataKey="name"
              axisLine={false}
              tickLine={false}
              tick={{ fill: "#475569", fontSize: 11 }}
              width={130}
            />
            <Tooltip
              formatter={(val: any) => [`${val} units sold`, "Volume"]}
              contentStyle={{
                backgroundColor: "#0f172a",
                borderRadius: "12px",
                border: "none",
                fontSize: "12px",
                color: "#fff",
              }}
            />
            <Bar dataKey="sales" radius={[0, 6, 6, 0]} maxBarSize={20}>
              {displayData.map((_, index) => (
                <Cell key={`bar-${index}`} fill={colors[index % colors.length]} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};
