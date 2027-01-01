import React from "react";
import {
  Calculator, Download, TrendingUp, Activity, Package, Layers,
  BarChart3, PieChart, Target, Award,
} from "lucide-react";
import {
  CustomerAnalytics, formatAmount, getStatusBadge, getStatusIcon,
} from "./types";

interface CustomerB2BAnalyticsTabProps {
  analytics: CustomerAnalytics;
  customer: any;
  cartdata: any[];
  wishlistdata: any[];
  onOpenCalculations: () => void;
  onExportExcel: () => void;
}

export const CustomerB2BAnalyticsTab: React.FC<CustomerB2BAnalyticsTabProps> = ({
  analytics,
  customer,
  cartdata,
  wishlistdata,
  onOpenCalculations,
  onExportExcel,
}) => {
  return (
    <div className="space-y-6 pb-10">
      <div className="flex items-center justify-between">
        <h3 className="text-base font-semibold text-gray-900">B2B Wholesale Analytics</h3>
        <div className="flex gap-2">
          <button
            onClick={onOpenCalculations}
            className="flex items-center gap-2 px-4 py-2 border border-gray-200 text-gray-700 rounded-lg text-sm font-medium hover:bg-gray-50 transition-colors"
          >
            <Calculator className="w-4 h-4" /> Formulas
          </button>
          <button
            onClick={onExportExcel}
            className="flex items-center gap-2 px-4 py-2 bg-teal-700 text-white rounded-lg text-sm font-medium hover:bg-teal-800 transition-colors"
          >
            <Download className="w-4 h-4" /> Export
          </button>
        </div>
      </div>

      {/* KPI row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {
            label: "Customer CLV",
            value: `XOF ${formatAmount(analytics.customerLifetimeValue)}`,
            sub: "Projected lifetime value",
            icon: TrendingUp,
            color: "text-indigo-600 bg-indigo-50",
          },
          {
            label: "Orders / Month",
            value: (
              analytics.totalOrders /
              Math.max(
                1,
                Math.ceil(
                  (new Date().getTime() - new Date(customer?.created_at).getTime()) /
                    (1000 * 60 * 60 * 24 * 30)
                )
              )
            ).toFixed(1),
            sub: "Order frequency",
            icon: Activity,
            color: "text-emerald-600 bg-emerald-50",
          },
          {
            label: "Total Volume",
            value: `${analytics.totalItems} items`,
            sub: "Items purchased",
            icon: Package,
            color: "text-rose-600 bg-rose-50",
          },
          {
            label: "Avg Bulk Size",
            value: `${analytics.avgBulkSize.toFixed(0)} items`,
            sub: "Per order",
            icon: Layers,
            color: "text-amber-600 bg-amber-50",
          },
        ].map(({ label, value, sub, icon: Icon, color }) => (
          <div key={label} className="bg-white border border-gray-100 rounded-xl p-5">
            <div className={`w-9 h-9 rounded-lg flex items-center justify-center ${color} mb-3`}>
              <Icon className="w-4 h-4" />
            </div>
            <p className="text-xl font-bold text-gray-900 tabular-nums">{value}</p>
            <p className="text-xs text-gray-500 mt-0.5">{label}</p>
            <p className="text-xs text-gray-400">{sub}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top Products */}
        <div className="bg-white rounded-xl border border-gray-100 p-6">
          <h4 className="text-sm font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-gray-400" /> Top Products by Volume
          </h4>
          <div className="space-y-3">
            {analytics.topProducts.map(([product, quantity]: any, i: number) => (
              <div key={product} className="flex items-center gap-3">
                <span className="w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold bg-gray-100 text-gray-600 shrink-0">
                  {i + 1}
                </span>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900 truncate">{product}</p>
                  <div className="mt-1 h-1.5 bg-gray-100 rounded-full">
                    <div
                      className="h-1.5 bg-teal-600 rounded-full"
                      style={{
                        width: `${Math.min(
                          100,
                          (quantity / (analytics.topProducts[0]?.[1] || 1)) * 100
                        )}%`,
                      }}
                    />
                  </div>
                </div>
                <span className="text-sm font-bold text-gray-900 tabular-nums shrink-0">
                  {formatAmount(quantity)} units
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Order Status Distribution */}
        <div className="bg-white rounded-xl border border-gray-100 p-6">
          <h4 className="text-sm font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <PieChart className="w-4 h-4 text-gray-400" /> Order Status Distribution
          </h4>
          <div className="grid grid-cols-2 gap-3">
            {Object.entries<number>(analytics.statusCounts).map(([status, count]) => (
              <div key={status} className={`rounded-xl p-4 ${getStatusBadge(status)} bg-opacity-20`}>
                <div className="flex items-center gap-2 mb-1">
                  {getStatusIcon(status)}
                  <span className="text-xs font-medium capitalize">{status}</span>
                </div>
                <p className="text-2xl font-bold tabular-nums">{count}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Behavior & Value cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[
          {
            title: "Purchase Pattern",
            icon: Target,
            color: "text-blue-600",
            items: [
              ["Avg bulk size", `${analytics.avgBulkSize.toFixed(0)} items`],
              ["Volume customer", analytics.isVolumeCustomer ? "Yes" : "No"],
              ["Total items", formatAmount(analytics.totalItems)],
            ],
          },
          {
            title: "Business Engagement",
            icon: Activity,
            color: "text-emerald-600",
            items: [
              ["Cart status", cartdata.length > 0 ? `Active (${cartdata.length})` : "Empty"],
              ["Interest list", wishlistdata.length > 0 ? `Active (${wishlistdata.length})` : "None"],
              ["Loyalty score", `${analytics.loyaltyScore}/100`],
            ],
          },
          {
            title: "Business Value",
            icon: Award,
            color: "text-purple-600",
            items: [
              ["Segment", analytics.segment],
              ["Risk level", analytics.riskLevel],
              ["CLV (XOF)", `XOF ${formatAmount(analytics.customerLifetimeValue)}`],
            ],
          },
        ].map(({ title, icon: Icon, color, items }) => (
          <div key={title} className="bg-white rounded-xl border border-gray-100 p-5">
            <h4 className="text-sm font-semibold text-gray-900 mb-3 flex items-center gap-2">
              <Icon className={`w-4 h-4 ${color}`} /> {title}
            </h4>
            <div className="space-y-2">
              {items.map(([k, v]) => (
                <div key={k} className="flex justify-between items-center">
                  <span className="text-xs text-gray-500">{k}</span>
                  <span className="text-xs font-semibold text-gray-900">{v}</span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
