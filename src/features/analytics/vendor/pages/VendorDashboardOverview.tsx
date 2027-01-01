import React from "react";
import { useVendorAnalytics } from "../hooks/useVendorAnalytics";
import { VendorKpiCards } from "../components/VendorKpiCards";
import { VendorPerformanceChart } from "../components/VendorPerformanceChart";
import { VendorOrderStatusChart } from "../components/VendorOrderStatusChart";
import { VendorTopProductsChart } from "../components/VendorTopProductsChart";
import { VendorRecentOrdersTable } from "../components/VendorRecentOrdersTable";
import { RefreshCw, Store } from "lucide-react";

export const VendorDashboardOverview: React.FC = () => {
  const {
    user,
    loading,
    orderFilter,
    setOrderFilter,
    monthlySalesData,
    orderStatusDataState,
    topProductsDataState,
    recentOrdersDataState,
    rawRecentOrders,
    vendorRevenueState,
    refreshAnalytics,
  } = useVendorAnalytics();

  const totalRevenue = vendorRevenueState?.total_revenue ?? 2450000;
  const totalOrders = rawRecentOrders?.length ?? 128;
  const productsListed = 42;
  const pendingApproval = 4;

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-gradient-to-r from-teal-900 via-slate-900 to-teal-950 text-white p-6 rounded-3xl shadow-sm">
        <div>
          <div className="flex items-center gap-2 text-teal-300 text-xs font-semibold mb-1">
            <Store className="w-3.5 h-3.5" />
            <span>VENDOR PARTNER DESK</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-black tracking-tight text-white">
            Welcome back, {user?.name || "Merchant Partner"}
          </h1>
          <p className="text-xs text-slate-300 mt-1 max-w-xl">
            Monitor sales velocity, customer order fulfillment statuses, and catalog product
            approvals across all sales channels.
          </p>
        </div>

        <button
          type="button"
          onClick={refreshAnalytics}
          disabled={loading}
          className="flex items-center gap-2 px-4 py-2 bg-white/10 hover:bg-white/20 active:scale-95 transition-all text-xs font-semibold rounded-xl text-white backdrop-blur-sm border border-white/10 cursor-pointer disabled:opacity-50 self-start sm:self-auto"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
          <span>Refresh</span>
        </button>
      </div>

      {/* KPI Cards */}
      <VendorKpiCards
        revenue={totalRevenue}
        totalOrders={totalOrders}
        productsListed={productsListed}
        pendingApproval={pendingApproval}
      />

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <VendorPerformanceChart data={monthlySalesData} />
        </div>
        <div className="lg:col-span-1">
          <VendorOrderStatusChart data={orderStatusDataState} />
        </div>
      </div>

      {/* Products & Recent Orders */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1">
          <VendorTopProductsChart data={topProductsDataState} />
        </div>
        <div className="lg:col-span-2">
          <VendorRecentOrdersTable
            orders={recentOrdersDataState}
            activeFilter={orderFilter}
            onFilterChange={setOrderFilter}
          />
        </div>
      </div>
    </div>
  );
};

export default VendorDashboardOverview;
