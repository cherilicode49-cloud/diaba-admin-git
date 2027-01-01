import React from "react";
import { useNavigate, useLocation } from "react-router-dom";
import {
  DollarSign,
  Package,
  Store,
  Users,
  ShoppingCart,
} from "lucide-react";
import { useAdminDashboardStats } from "../hooks/useAdminAnalytics";

const GrowthBadge: React.FC<{ growth?: string }> = ({ growth }) => {
  if (!growth) return null;
  const isNegative = growth.trim().startsWith("-");
  return (
    <span
      className={`text-[11px] font-bold px-1.5 py-0.5 rounded-md ${
        isNegative
          ? "text-rose-600 bg-rose-50"
          : "text-emerald-600 bg-emerald-50"
      }`}
    >
      {growth}
    </span>
  );
};

export const AdminStatsCards: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const basePath = location.pathname.includes("/subadmin")
    ? "/dashboard/subadmin"
    : "/dashboard/admin";
  const { data: stats, isLoading } = useAdminDashboardStats();

  if (isLoading || !stats) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {Array.from({ length: 5 }).map((_, idx) => (
          <div
            key={idx}
            className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-2xs space-y-3 animate-pulse"
          >
            <div className="flex items-center justify-between">
              <div className="h-3 w-24 bg-slate-200 rounded" />
              <div className="w-8 h-8 rounded-xl bg-slate-200" />
            </div>
            <div className="h-7 w-28 bg-slate-200 rounded" />
            <div className="h-10 w-full bg-slate-100 rounded-lg" />
          </div>
        ))}
      </div>
    );
  }

  const retentionPct =
    stats.total_customers.total > 0
      ? Math.round(
          (stats.total_customers.active_30d / stats.total_customers.total) * 100
        )
      : 0;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
      {/* 1. Total Revenue */}
      <div
        onClick={() => navigate(`${basePath}/order/completed`)}
        className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-2xs flex flex-col justify-between gap-3 cursor-pointer hover:border-rose-300 hover:shadow-xs transition-all"
      >
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
            Total Revenue
          </span>
          <div className="w-8 h-8 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center">
            <DollarSign className="w-4 h-4" />
          </div>
        </div>
        <div className="flex items-baseline gap-2 flex-wrap">
          <span className="text-xl font-extrabold text-slate-900">
            {stats.total_revenue.currency}{" "}
            {Number(stats.total_revenue.value || 0).toLocaleString()}
          </span>
          <GrowthBadge growth={stats.total_revenue.growth} />
        </div>
        <div className="space-y-1">
          <div className="flex justify-between text-[10px] font-semibold text-slate-500">
            <span>YiwuGo: {stats.total_revenue.yiwugo_share}%</span>
            <span>Manual: {stats.total_revenue.manual_share}%</span>
          </div>
          <div className="h-1.5 w-full rounded-full bg-slate-100 overflow-hidden flex">
            <div
              className="bg-orange-500 h-full"
              style={{ width: `${stats.total_revenue.yiwugo_share}%` }}
            />
            <div
              className="bg-[#1e2b8f] h-full"
              style={{ width: `${stats.total_revenue.manual_share}%` }}
            />
          </div>
        </div>
      </div>

      {/* 2. Total Products (Manual / Bulk / YiwuGo) */}
      <div
        onClick={() => navigate(`${basePath}/product`)}
        className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-2xs flex flex-col justify-between gap-3 cursor-pointer hover:border-orange-300 hover:shadow-xs transition-all"
      >
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
            Total Products
          </span>
          <div className="w-8 h-8 rounded-xl bg-orange-50 text-orange-600 flex items-center justify-center">
            <Package className="w-4 h-4" />
          </div>
        </div>
        <div className="text-2xl font-extrabold text-slate-900">
          {Number(stats.total_products.total || 0).toLocaleString()}
        </div>
        <div className="grid grid-cols-3 gap-1.5 text-center">
          <div className="bg-slate-50 border border-slate-200/70 rounded-lg py-1 px-1">
            <span className="text-[10px] text-slate-500 block">Manual</span>
            <span className="text-xs font-bold text-slate-800">
              {stats.total_products.manual}
            </span>
          </div>
          <div className="bg-indigo-50/70 border border-indigo-200/60 rounded-lg py-1 px-1">
            <span className="text-[10px] text-indigo-600 block">Bulk</span>
            <span className="text-xs font-bold text-indigo-800">
              {stats.total_products.bulk}
            </span>
          </div>
          <div className="bg-orange-50/80 border border-orange-200/70 rounded-lg py-1 px-1">
            <span className="text-[10px] text-orange-600 block">YiwuGo</span>
            <span className="text-xs font-bold text-orange-800">
              {stats.total_products.yiwugo}
            </span>
          </div>
        </div>
      </div>

      {/* 3. Total Vendors */}
      <div
        onClick={() => navigate(`${basePath}/vendor`)}
        className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-2xs flex flex-col justify-between gap-3 cursor-pointer hover:border-amber-300 hover:shadow-xs transition-all"
      >
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
            Total Vendors
          </span>
          <div className="w-8 h-8 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
            <Store className="w-4 h-4" />
          </div>
        </div>
        <div className="flex items-baseline gap-2">
          <span className="text-2xl font-extrabold text-slate-900">
            {Number(stats.total_vendors.total || 0).toLocaleString()}
          </span>
          <GrowthBadge growth={stats.total_vendors.growth} />
        </div>
        <div className="grid grid-cols-2 gap-1.5 text-center">
          <div className="bg-emerald-50/70 border border-emerald-200/60 rounded-lg py-1 px-1">
            <span className="text-[10px] text-emerald-700 block">Verified</span>
            <span className="text-xs font-bold text-emerald-800">
              {stats.total_vendors.verified}
            </span>
          </div>
          <div className="bg-amber-50/80 border border-amber-200/70 rounded-lg py-1 px-1">
            <span className="text-[10px] text-amber-700 block">Pending</span>
            <span className="text-xs font-bold text-amber-800">
              {stats.total_vendors.pending}
            </span>
          </div>
        </div>
      </div>

      {/* 4. Total Customers */}
      <div
        onClick={() => navigate(`${basePath}/customer`)}
        className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-2xs flex flex-col justify-between gap-3 cursor-pointer hover:border-purple-300 hover:shadow-xs transition-all"
      >
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
            Total Customers
          </span>
          <div className="w-8 h-8 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center">
            <Users className="w-4 h-4" />
          </div>
        </div>
        <div className="flex items-baseline gap-2">
          <span className="text-2xl font-extrabold text-slate-900">
            {Number(stats.total_customers.total || 0).toLocaleString()}
          </span>
          <GrowthBadge growth={stats.total_customers.growth} />
        </div>
        <div className="grid grid-cols-2 gap-1.5 text-center">
          <div className="bg-purple-50/70 border border-purple-200/60 rounded-lg py-1 px-1">
            <span className="text-[10px] text-purple-700 block">Active (30d)</span>
            <span className="text-xs font-bold text-purple-900">
              {Number(stats.total_customers.active_30d || 0).toLocaleString()}
            </span>
          </div>
          <div className="bg-slate-50 border border-slate-200/70 rounded-lg py-1 px-1">
            <span className="text-[10px] text-slate-500 block">Retention</span>
            <span className="text-xs font-bold text-slate-800">
              {retentionPct}%
            </span>
          </div>
        </div>
      </div>

      {/* 5. Total Orders */}
      <div
        onClick={() => navigate(`${basePath}/order/confirm`)}
        className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-2xs flex flex-col justify-between gap-3 cursor-pointer hover:border-blue-300 hover:shadow-xs transition-all"
      >
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
            Total Orders
          </span>
          <div className="w-8 h-8 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
            <ShoppingCart className="w-4 h-4" />
          </div>
        </div>
        <div className="text-2xl font-extrabold text-slate-900">
          {Number(stats.total_orders.total || 0).toLocaleString()}
        </div>
        <div className="grid grid-cols-3 gap-1.5 text-center">
          <div className="bg-emerald-50/70 border border-emerald-200/60 rounded-lg py-1 px-1">
            <span className="text-[10px] text-emerald-700 block">Done</span>
            <span className="text-xs font-bold text-emerald-800">
              {stats.total_orders.completed}
            </span>
          </div>
          <div className="bg-amber-50/80 border border-amber-200/70 rounded-lg py-1 px-1">
            <span className="text-[10px] text-amber-700 block">Pending</span>
            <span className="text-xs font-bold text-amber-800">
              {stats.total_orders.pending}
            </span>
          </div>
          <div className="bg-blue-50/80 border border-blue-200/70 rounded-lg py-1 px-1">
            <span className="text-[10px] text-blue-700 block">Active</span>
            <span className="text-xs font-bold text-blue-800">
              {stats.total_orders.in_progress}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminStatsCards;
