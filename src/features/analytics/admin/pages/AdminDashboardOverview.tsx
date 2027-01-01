import React, { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import {
  Package,
  Store,
  Users,
  TrendingUp,
  RefreshCw,
  MessageSquare,
  Award,
  Layers,
} from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import {
  ADMIN_DASHBOARD_STATS_KEY,
  useAdminOverviewLists,
} from "../hooks/useAdminAnalytics";
import { AdminStatsCards } from "../components/AdminStatsCards";
import { AdminProductsGraphCard } from "../components/AdminProductsGraphCard";
import { AdminOrdersGraphCard } from "../components/AdminOrdersGraphCard";
import { AdminCustomersGraphCard } from "../components/AdminCustomersGraphCard";
import { AdminVendorsGraphCard } from "../components/AdminVendorsGraphCard";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  LineChart,
  Line,
  AreaChart,
  Area,
  ComposedChart,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import staticData from "../data/dashboardStaticData.json";

type PeriodKey = "24h" | "7d" | "month" | "year";

const PERIOD_LABELS: { key: PeriodKey; label: string }[] = [
  { key: "24h", label: "24 Hours" },
  { key: "7d", label: "7 Days" },
  { key: "month", label: "Month" },
  { key: "year", label: "Year" },
];

const PeriodToggle: React.FC<{
  value: PeriodKey;
  onChange: (val: PeriodKey) => void;
}> = ({ value, onChange }) => (
  <div className="inline-flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200/70">
    {PERIOD_LABELS.map((item) => (
      <button
        key={item.key}
        type="button"
        onClick={() => onChange(item.key)}
        className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-all cursor-pointer ${value === item.key
          ? "bg-white text-slate-900 shadow-2xs"
          : "text-slate-500 hover:text-slate-800"
          }`}
      >
        {item.label}
      </button>
    ))}
  </div>
);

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

const SALES_RATIO_COLORS = ["#f97316", "#1e2b8f"];
const CATEGORY_COLORS = ["#ef4444", "#10b981", "#f59e0b", "#6366f1", "#ec4899"];
const STATUS_COLOR_MAP: Record<string, string> = {
  Completed: "#10b981",
  "In Progress": "#3b82f6",
  Confirmed: "#6366f1",
  Pending: "#f59e0b",
  Failed: "#ef4444",
};

export const AdminDashboardOverview: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const basePath = location.pathname.includes("/subadmin")
    ? "/dashboard/subadmin"
    : "/dashboard/admin";
  const queryClient = useQueryClient();
  const { data: overviewLists } = useAdminOverviewLists();

  const topVendors = overviewLists?.top_vendors || [];
  const salesRatio = (overviewLists?.sales_ratio || []).map((item, idx) => ({
    ...item,
    color: SALES_RATIO_COLORS[idx % SALES_RATIO_COLORS.length],
  }));
  const orderStatusBreakdown = (overviewLists?.order_status_breakdown || []).map(
    (st) => ({
      ...st,
      color: STATUS_COLOR_MAP[st.label] || "#64748b",
    })
  );
  const topCategories = (overviewLists?.top_categories || []).map((cat, idx) => ({
    ...cat,
    color: CATEGORY_COLORS[idx % CATEGORY_COLORS.length],
  }));
  const lastOrders = overviewLists?.last_orders || [];
  const lastChatIssues = overviewLists?.last_chat_issues || [];
  const totalSalesAmount = salesRatio.reduce((sum, s) => sum + (s.amount || 0), 0);
  const totalSalesOrders = salesRatio.reduce((sum, s) => sum + (s.orders || 0), 0);

  return (
    <div className="space-y-6 pb-8">
      {/* ── Header ── */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
              Admin Analytics Dashboard
            </h1>
            <Badge className="bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-50 text-[11px] font-semibold">
              ● Live Sync
            </Badge>
            <Badge
              variant="outline"
              className="text-[11px] font-semibold text-slate-600 border-slate-200 bg-white"
            >
              Currency: XOF
            </Badge>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Real-time ecosystem metrics across products, vendors, customers, orders & support.
          </p>
        </div>

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() =>
            queryClient.invalidateQueries({ queryKey: ADMIN_DASHBOARD_STATS_KEY })
          }
          className="rounded-xl border-slate-200 bg-white text-slate-700 hover:bg-slate-50 gap-1.5 h-9 px-3.5 text-xs font-semibold w-fit"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Refresh</span>
        </Button>
      </div>

      {/* ── Row 1: 5 KPI Stat Cards (Live API) ── */}
      <AdminStatsCards />

      {/* ── Row 2: 4 Different Recharts Graphs (2x2 Grid) ── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Graph 1: Products (Live API) */}
        <AdminProductsGraphCard />

        {/* Graph 2: Orders (Live API) */}
        <AdminOrdersGraphCard />

        {/* Graph 3: Customers (Live API) */}
        <AdminCustomersGraphCard />

        {/* Graph 4: Vendors (Live API) */}
        <AdminVendorsGraphCard />
      </div>

      {/* ── Row 3: Top 5 Vendors & YiwuGo vs Manual PieChart ── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Top 5 Vendors Leaderboard */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200/80 p-5 shadow-2xs space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <Award className="w-4 h-4 text-rose-600" />
                Top 7 Vendors & Their Products
              </h3>
              <p className="text-[11px] text-slate-500">
                Highest performing merchant partners by revenue & catalog size
              </p>
            </div>
            <Badge
              variant="outline"
              onClick={() => navigate(`${basePath}/vendor`)}
              className="text-[11px] text-slate-600 cursor-pointer hover:bg-slate-100"
            >
              Top 7 Vendors
            </Badge>
          </div>

          <div className="divide-y divide-slate-100">
            {topVendors.map((v) => (
              <div
                key={v.rank}
                onClick={() =>
                  navigate((v as any).id ? `${basePath}/vendor/${(v as any).id}` : `${basePath}/vendor`)
                }
                className="py-3 grid grid-cols-12 items-center gap-3 cursor-pointer hover:bg-slate-50/80 rounded-lg px-1.5 -mx-1.5 transition-colors"
              >
                <div className="col-span-12 sm:col-span-6 flex items-center gap-3 min-w-0">
                  <span
                    className={`w-7 h-7 rounded-full text-xs font-extrabold flex items-center justify-center shrink-0 border ${
                      v.rank === 1
                        ? "bg-amber-100 text-amber-700 border-amber-300"
                        : v.rank === 2
                          ? "bg-slate-200 text-slate-700 border-slate-300"
                          : v.rank === 3
                            ? "bg-orange-100 text-orange-700 border-orange-300"
                            : "bg-slate-100 text-slate-600 border-slate-200"
                    }`}
                  >
                    #{v.rank}
                  </span>
                  <div className="min-w-0 flex items-center gap-2 flex-1">
                    <p className="text-xs font-bold text-slate-900 truncate">
                      {v.name}
                    </p>
                    {v.location && (
                      <span className="text-[11px] text-slate-500 bg-slate-100 px-2 py-0.5 rounded-md truncate max-w-[140px] shrink-0">
                        {v.location}
                      </span>
                    )}
                  </div>
                </div>

                <div className="col-span-4 sm:col-span-2 flex justify-start sm:justify-center">
                  <span className="inline-flex items-center justify-center w-24 px-2 py-1 rounded-lg bg-slate-100 text-slate-700 text-[11px] font-semibold">
                    {v.products} products
                  </span>
                </div>

                <div className="col-span-4 sm:col-span-2">
                  <div className="flex justify-between text-[10px] text-slate-500 mb-1">
                    <span>Share</span>
                    <span className="font-semibold text-slate-700">{v.share}%</span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className="h-full bg-rose-500 rounded-full"
                      style={{ width: `${v.share}%` }}
                    />
                  </div>
                </div>

                <div className="col-span-4 sm:col-span-2 text-right">
                  <p className="text-xs font-bold text-slate-900">
                    XOF {v.revenue.toLocaleString()}
                  </p>
                  <p className="text-[10px] text-slate-400">{v.orders} orders</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* YiwuGo vs Manual Sales Ratio (PieChart) */}
        <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200/80 p-5 shadow-2xs flex flex-col justify-between">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-sm font-bold text-slate-900">
                    YiwuGo vs Manual Sales Ratio
                  </h3>
                  <span className="inline-flex items-center text-[10px] font-bold text-orange-700 bg-orange-50 px-2 py-0.5 rounded-md border border-orange-200">
                    YiwuGo vs Manual
                  </span>
                </div>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Revenue & order split by product source
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-12 items-center gap-4 py-2">
              <div className="sm:col-span-5 h-44 relative flex items-center justify-center">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Tooltip
                      content={({ active, payload }) => {
                        if (active && payload && payload.length) {
                          const d = payload[0].payload;
                          return (
                            <div className="bg-slate-900/95 backdrop-blur-md text-white p-2.5 rounded-xl text-xs border border-slate-800 shadow-xl">
                              <p className="font-bold">{d.name}</p>
                              <p className="text-sm font-extrabold text-orange-400">
                                XOF {Number(d.amount || 0).toLocaleString()}
                              </p>
                              <p className="text-[10px] text-slate-400">
                                {d.orders} orders ({d.value}%)
                              </p>
                            </div>
                          );
                        }
                        return null;
                      }}
                    />
                    <Pie
                      data={salesRatio}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={50}
                      outerRadius={70}
                      paddingAngle={4}
                    >
                      {salesRatio.map((entry, idx) => (
                        <Cell key={idx} fill={entry.color} />
                      ))}
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
                <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                  <span className="text-[10px] uppercase font-bold text-slate-400">
                    Total
                  </span>
                  <span className="text-xs sm:text-sm font-black text-slate-900">
                    {(totalSalesAmount / 1000000).toFixed(1)}M
                  </span>
                  <span className="text-[9px] text-slate-400">
                    {totalSalesOrders} ord.
                  </span>
                </div>
              </div>

              <div className="sm:col-span-7 space-y-2.5">
                {salesRatio.map((item, idx) => (
                  <div
                    key={item.name}
                    className={`p-3 rounded-xl border flex items-center justify-between ${idx === 0
                      ? "bg-orange-50/70 border-orange-100"
                      : "bg-indigo-50/70 border-indigo-100"
                      }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div
                        className="w-8 h-8 rounded-lg text-white flex items-center justify-center font-bold shrink-0"
                        style={{ backgroundColor: item.color }}
                      >
                        <Layers className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <h5 className="font-bold text-slate-900 text-xs truncate">
                          {item.name}
                        </h5>
                        <p className="text-[10px] text-slate-500">
                          {item.orders} orders
                        </p>
                      </div>
                    </div>
                    <div className="text-right shrink-0 ml-2">
                      <span
                        className={`font-black text-xs block ${idx === 0 ? "text-orange-700" : "text-[#1e2b8f]"
                          }`}
                      >
                        XOF {item.amount.toLocaleString()}
                      </span>
                      <span
                        className={`text-[10px] font-bold ${idx === 0 ? "text-orange-600" : "text-indigo-600"
                          }`}
                      >
                        {item.value}%
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Order Status Breakdown */}
            <div className="mt-4 pt-4 border-t border-slate-100">
              <div className="flex items-center justify-between mb-2.5 text-xs">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  Order Status Breakdown
                </span>
                <span className="text-[10px] text-slate-400">
                  All Order Stages
                </span>
              </div>
              <div className="space-y-2">
                {orderStatusBreakdown.map((st) => (
                  <div key={st.label}>
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span className="font-semibold text-slate-700">
                        {st.label}
                      </span>
                      <span className="font-bold text-slate-900">
                        {st.count}{" "}
                        <span className="text-slate-400 text-[10px]">
                          ({st.percentage}%)
                        </span>
                      </span>
                    </div>
                    <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: `${st.percentage}%`,
                          backgroundColor: st.color,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ── Row 4: Top 5 Categories, Last 5 Orders, Last 5 Chat Issues ── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Top 5 Categories (Horizontal BarChart) */}
        <div
          onClick={() => navigate(`${basePath}/categories`)}
          className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-2xs flex flex-col justify-between gap-3 cursor-pointer hover:border-slate-300 transition-colors"
        >
          <div>
            <h3 className="text-sm font-bold text-slate-900">Top 5 Categories</h3>
            <p className="text-[11px] text-slate-500">
              Revenue generated by merchandise category
            </p>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={topCategories}
                layout="vertical"
                margin={{ top: 4, right: 12, left: 0, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" horizontal={false} />
                <XAxis
                  type="number"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 10, fill: "#64748b" }}
                  tickFormatter={(v: number) =>
                    v >= 1000000
                      ? `${(v / 1000000).toFixed(1).replace(/\.0$/, "")}M`
                      : v >= 1000
                        ? `${(v / 1000).toFixed(0)}k`
                        : String(v)
                  }
                />
                <YAxis
                  type="category"
                  dataKey="name"
                  width={110}
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 10, fill: "#475569" }}
                />
                <Tooltip
                  content={({ active, payload }) => {
                    if (active && payload && payload.length) {
                      const d = payload[0].payload;
                      return (
                        <div className="bg-slate-900/95 backdrop-blur-md text-white p-2.5 rounded-xl text-xs border border-slate-800 shadow-xl">
                          <p className="font-bold">{d.name}</p>
                          <p className="text-sm font-extrabold text-emerald-400">
                            XOF {Number(d.revenue || 0).toLocaleString()}
                          </p>
                          <p className="text-[10px] text-slate-400">
                            {d.orders} orders ({d.share}%)
                          </p>
                        </div>
                      );
                    }
                    return null;
                  }}
                  cursor={{ fill: "rgba(148, 163, 184, 0.1)" }}
                />
                <Bar dataKey="revenue" radius={[0, 6, 6, 0]} barSize={18}>
                  {topCategories.map((cat, idx) => (
                    <Cell key={idx} fill={cat.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Last 5 Orders */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-2xs space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-slate-900">Last 5 Orders</h3>
              <p className="text-[11px] text-slate-500">Latest customer orders</p>
            </div>
            <Badge className="bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-50 text-[10px]">
              Live
            </Badge>
          </div>
          <div className="divide-y divide-slate-100">
            {lastOrders.map((ord) => {
              const statusLower = (ord.status || "").toLowerCase();
              const statusStyle =
                statusLower === "completed"
                  ? "bg-emerald-50 text-emerald-700 border-emerald-200/60"
                  : statusLower === "pending"
                    ? "bg-amber-50 text-amber-700 border-amber-200/60"
                    : statusLower === "failed" || statusLower === "cancelled"
                      ? "bg-rose-50 text-rose-700 border-rose-200/60"
                      : statusLower === "inquiry"
                        ? "bg-purple-50 text-purple-700 border-purple-200/60"
                        : "bg-blue-50 text-blue-700 border-blue-200/60";
              const dotColor =
                statusLower === "completed"
                  ? "bg-emerald-500"
                  : statusLower === "pending"
                    ? "bg-amber-500"
                    : statusLower === "failed" || statusLower === "cancelled"
                      ? "bg-rose-500"
                      : statusLower === "inquiry"
                        ? "bg-purple-500"
                        : "bg-blue-500";

              return (
                <div
                  key={ord.order_id}
                  onClick={() => navigate(`${basePath}/order/confirm`)}
                  className="py-2.5 grid grid-cols-12 items-center gap-2 text-xs cursor-pointer hover:bg-slate-50/80 rounded-lg px-2 -mx-2 transition-colors"
                >
                  <div className="col-span-6 min-w-0 flex items-center gap-2.5">
                    <span className={`w-2 h-2 rounded-full shrink-0 ${dotColor}`} />
                    <div className="min-w-0">
                      <p className="font-bold text-slate-900 truncate">{ord.order_id}</p>
                      <p className="text-[11px] text-slate-400 truncate">
                        {ord.customer} • {ord.time}
                      </p>
                    </div>
                  </div>
                  <div className="col-span-3 flex justify-center">
                    <span
                      className={`inline-flex items-center justify-center text-[10px] font-semibold px-2.5 py-0.5 rounded-full border capitalize ${statusStyle}`}
                    >
                      {ord.status}
                    </span>
                  </div>
                  <div className="col-span-3 text-right shrink-0">
                    <p className="font-bold text-slate-800 tabular-nums whitespace-nowrap">
                      {ord.currency} {ord.amount.toLocaleString()}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Last 5 Chat Issues */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-2xs space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                <MessageSquare className="w-4 h-4 text-indigo-600" />
                Last 5 Chat Issues
              </h3>
              <p className="text-[11px] text-slate-500">
                Customer & chat agent tickets
              </p>
            </div>
          </div>
          <div className="divide-y divide-slate-100">
            {lastChatIssues.map((chat) => {
              const isOpen = (chat.status || "").toLowerCase() === "open";
              const initial = (chat.customer || "?").trim().charAt(0).toUpperCase();

              return (
                <div
                  key={chat.id}
                  onClick={() => navigate(`${basePath}/support/${chat.id}`)}
                  className="py-2.5 flex items-center justify-between gap-3 text-xs cursor-pointer hover:bg-slate-50/80 rounded-lg px-2 -mx-2 transition-colors"
                >
                  <div className="min-w-0 flex items-center gap-2.5">
                    <div className="w-7 h-7 rounded-full bg-indigo-50 border border-indigo-100 text-indigo-700 font-bold text-[11px] flex items-center justify-center shrink-0">
                      {initial}
                    </div>
                    <div className="min-w-0">
                      <p className="font-semibold text-slate-900 truncate">
                        {chat.issue}
                      </p>
                      <p className="text-[11px] text-slate-400 truncate">
                        {chat.customer} • Agent: {chat.agent}
                      </p>
                    </div>
                  </div>
                  <span
                    className={`shrink-0 inline-flex items-center gap-1.5 text-[10px] font-bold px-2.5 py-0.5 rounded-full border capitalize ${
                      isOpen
                        ? "bg-rose-50 text-rose-700 border-rose-200/80"
                        : "bg-emerald-50 text-emerald-700 border-emerald-200/80"
                    }`}
                  >
                    <span
                      className={`w-1.5 h-1.5 rounded-full ${
                        isOpen ? "bg-rose-500" : "bg-emerald-500"
                      }`}
                    />
                    {chat.status}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboardOverview;
