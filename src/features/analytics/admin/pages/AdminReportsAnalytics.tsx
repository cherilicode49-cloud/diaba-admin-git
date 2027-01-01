import React, { useState } from "react";
import { useAdminAnalytics } from "../hooks/useAdminAnalytics";
import { AdminKpiCards } from "../components/AdminKpiCards";
import { RevenueGrowthChart } from "../components/RevenueGrowthChart";
import { OrderStatusBreakdown } from "../components/OrderStatusBreakdown";
import { TopSellingCategoriesChart } from "../components/TopSellingCategoriesChart";
import { VendorPerformanceTable } from "../components/VendorPerformanceTable";
import { Download, Calendar, Filter, FileSpreadsheet } from "lucide-react";
import { DateRangePreset } from "../../types";

interface AdminReportsAnalyticsProps {
  vendors?: any[];
  orders?: any[];
  products?: any[];
  payments?: any[];
  [key: string]: any;
}

export const AdminReportsAnalytics: React.FC<AdminReportsAnalyticsProps> = ({
  vendors = [],
  orders = [],
  products = [],
}) => {
  const [selectedRange, setSelectedRange] = useState<DateRangePreset>("30d");
  const { analytics, loading, refreshAnalytics } = useAdminAnalytics({
    vendors,
    orders,
    products,
  });

  const handleExportCsv = () => {
    const csvContent =
      "data:text/csv;charset=utf-8," +
      ["Month,Revenue,Orders", ...analytics.monthlyRevenue.map((m) => `${m.month},${m.revenue},${m.orders || 0}`)].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `diaba_analytics_report_${selectedRange}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      {/* Top Header & Range Filters */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs">
        <div>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight">
            Financial & Operational Reports
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Detailed performance breakdown, volume audit, and data exports
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Preset Buttons */}
          <div className="flex items-center bg-slate-100 p-1 rounded-xl">
            {(["7d", "30d", "this_month", "year"] as DateRangePreset[]).map((range) => (
              <button
                key={range}
                type="button"
                onClick={() => setSelectedRange(range)}
                className={`px-3 py-1 rounded-lg text-xs font-semibold capitalize transition-all cursor-pointer ${
                  selectedRange === range
                    ? "bg-white text-blue-600 shadow-2xs"
                    : "text-slate-500 hover:text-slate-800"
                }`}
              >
                {range.replace("_", " ")}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={handleExportCsv}
            className="flex items-center gap-1.5 px-3.5 py-2 bg-blue-600 hover:bg-blue-700 active:scale-95 text-white text-xs font-semibold rounded-xl shadow-xs transition-all cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* KPI Stats */}
      <AdminKpiCards analytics={analytics} />

      {/* Primary Analytics Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <RevenueGrowthChart data={analytics.monthlyRevenue} />
        </div>
        <div className="lg:col-span-1">
          <OrderStatusBreakdown data={analytics.orderStatusDistribution} />
        </div>
      </div>

      {/* Secondary Analytics: Categories & Vendors */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <TopSellingCategoriesChart data={analytics.categoryBreakdown} />
        <VendorPerformanceTable vendors={analytics.topVendors} />
      </div>
    </div>
  );
};

export default AdminReportsAnalytics;
