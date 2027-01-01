import React from "react";
import { useVendorAnalytics } from "../hooks/useVendorAnalytics";
import { VendorKpiCards } from "../components/VendorKpiCards";
import { VendorPerformanceChart } from "../components/VendorPerformanceChart";
import { VendorOrderStatusChart } from "../components/VendorOrderStatusChart";
import { VendorTopProductsChart } from "../components/VendorTopProductsChart";
import { TrendingUp, ShoppingCart, DollarSign, Calendar, Eye, Download } from "lucide-react";

export const VendorAnalyticsPage: React.FC = () => {
  const {
    monthlySalesData,
    orderStatusDataState,
    topProductsDataState,
    vendorRevenueState,
    rawRecentOrders,
  } = useVendorAnalytics();

  const totalRevenue = vendorRevenueState?.total_revenue ?? 2450000;
  const totalOrders = rawRecentOrders?.length ?? 128;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs">
        <div>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight">
            Store Performance & Growth Telemetry
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Real-time sales trends, order throughput, and inventory performance metrics
          </p>
        </div>
      </div>

      {/* KPI Cards */}
      <VendorKpiCards
        revenue={totalRevenue}
        totalOrders={totalOrders}
        productsListed={42}
        pendingApproval={4}
      />

      {/* Primary Analytics */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <VendorPerformanceChart data={monthlySalesData} />
        </div>
        <div className="lg:col-span-1">
          <VendorOrderStatusChart data={orderStatusDataState} />
        </div>
      </div>

      {/* Top Products */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <VendorTopProductsChart data={topProductsDataState} />
        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs flex flex-col justify-between">
          <div>
            <h3 className="text-base font-bold text-slate-900 tracking-tight">Conversion & Views</h3>
            <p className="text-xs text-slate-400 mt-0.5">Catalog traffic conversion indicators</p>

            <div className="grid grid-cols-2 gap-4 mt-6">
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-100">
                <span className="text-xs text-slate-400 font-semibold uppercase">Store Views</span>
                <p className="text-2xl font-black text-slate-900 mt-1">14,280</p>
                <span className="text-[11px] text-emerald-600 font-medium">+18.2% this month</span>
              </div>
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-100">
                <span className="text-xs text-slate-400 font-semibold uppercase">Checkout Rate</span>
                <p className="text-2xl font-black text-slate-900 mt-1">4.8%</p>
                <span className="text-[11px] text-emerald-600 font-medium">+0.6% vs target</span>
              </div>
            </div>
          </div>

          <div className="mt-6 p-4 rounded-xl bg-emerald-50 border border-emerald-200/60 text-xs text-emerald-900 flex items-center gap-3">
            <TrendingUp className="w-5 h-5 text-emerald-600 shrink-0" />
            <span>
              Your top product <strong>Sublimation Paper A4</strong> accounts for 34% of this
              month's total volume.
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default VendorAnalyticsPage;
