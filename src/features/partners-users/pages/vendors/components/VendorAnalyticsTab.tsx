import React, { useMemo } from "react";
import {
  Layers,
  Target,
  ShoppingCart,
  Activity,
  BarChart3,
  TrendingUp,
  Download,
} from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
} from "recharts";
import DataTable, { DataTableColumn } from "@/components/table";
import { StatCard, StatGrid } from "@/components/common";
import { IMAGE } from "@/config/api.config";
import { AnalyticsData, formatCFA, exportToExcel } from "./types";

interface VendorAnalyticsTabProps {
  analytics: AnalyticsData;
}

export const VendorAnalyticsTab: React.FC<VendorAnalyticsTabProps> = ({
  analytics,
}) => {
  const enrichedVariantAnalytics = useMemo(() => {
    return (analytics.variantAnalytics || []).map((v: any) => ({
      ...v,
      id: v.variantId,
      unitsSold:
        analytics.orderAnalytics?.variantSales?.[v.variantId]?.quantity || 0,
    }));
  }, [analytics]);

  const columns: DataTableColumn[] = useMemo(
    () => [
      {
        header: "Preview",
        width: "70px",
        align: "center",
        render: (item: any) => (
          <div className="flex items-center justify-center py-1">
            <img
              src={IMAGE + item.image}
              alt={item.productName}
              className="w-11 h-11 rounded-xl object-contain border border-slate-200/80 bg-slate-50 p-1 shadow-2xs"
            />
          </div>
        ),
      },
      {
        header: "Product",
        key: "productName",
        align: "left",
        render: (item: any) => (
          <div className="py-1 max-w-[220px]">
            <p
              className="font-bold text-slate-900 text-sm leading-snug line-clamp-1"
              title={item.productName}
            >
              {item.productName}
            </p>
            {(item.categoryName || item.subcategoryName) && (
              <p className="text-xs text-slate-500 font-medium truncate mt-0.5">
                {[item.categoryName, item.subcategoryName]
                  .filter(Boolean)
                  .join(" · ")}
              </p>
            )}
          </div>
        ),
      },
      {
        header: "Model",
        key: "modelName",
        align: "left",
        render: (item: any) => (
          <span className="font-semibold text-slate-800 text-sm">
            {item.modelName || "-"}
          </span>
        ),
      },
      {
        header: "Variant",
        key: "variantName",
        align: "left",
        render: (item: any) => (
          <span className="text-slate-600 font-medium text-sm">
            {item.variantName || "-"}
          </span>
        ),
      },
      {
        header: "Customer Price",
        key: "customerPrice",
        align: "right",
        render: (item: any) => (
          <span className="font-bold text-slate-900 text-sm tabular-nums">
            {formatCFA(item.customerPrice)}
          </span>
        ),
      },
      {
        header: "Vendor Cost",
        key: "vendorPrice",
        align: "right",
        render: (item: any) => (
          <span className="text-slate-600 text-sm tabular-nums font-medium">
            {formatCFA(item.vendorPrice)}
          </span>
        ),
      },
      {
        header: "Profit / Unit",
        key: "profitMargin",
        align: "right",
        render: (item: any) => (
          <span className="font-bold text-emerald-600 text-sm tabular-nums">
            {formatCFA(item.profitMargin)}
          </span>
        ),
      },
      {
        header: "Margin %",
        key: "profitMarginPercent",
        align: "right",
        render: (item: any) => (
          <div className="flex items-center justify-end space-x-2">
            <span
              className={`font-bold text-sm tabular-nums ${
                item.profitMarginPercent > 50
                  ? "text-emerald-600"
                  : item.profitMarginPercent > 30
                    ? "text-amber-600"
                    : "text-red-500"
              }`}
            >
              {item.profitMarginPercent.toFixed(1)}%
            </span>
            <div className="w-12 bg-slate-100 rounded-full h-1.5 hidden sm:block">
              <div
                className={`h-1.5 rounded-full ${
                  item.profitMarginPercent > 50
                    ? "bg-emerald-500"
                    : item.profitMarginPercent > 30
                      ? "bg-amber-500"
                      : "bg-red-500"
                }`}
                style={{
                  width: `${Math.min(item.profitMarginPercent, 100)}%`,
                }}
              />
            </div>
          </div>
        ),
      },
      {
        header: "Units Sold",
        key: "unitsSold",
        align: "right",
        render: (item: any) => (
          <span className="font-semibold text-slate-800 text-sm tabular-nums">
            {item.unitsSold} units
          </span>
        ),
      },
      {
        header: "Status",
        key: "status",
        align: "center",
        width: "110px",
        render: (item: any) => (
          <span
            className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-semibold border ${
              item.status === "Active"
                ? "bg-emerald-50 text-emerald-700 border-emerald-200/60"
                : "bg-slate-100 text-slate-600 border-slate-200"
            }`}
          >
            {item.status}
          </span>
        ),
      },
    ],
    [],
  );

  return (
    <div className="space-y-6">
      {/* Analytics Overview Cards */}
      <StatGrid columns={4}>
        <StatCard
          title="Total Variants"
          value={analytics.totalVariants}
          subtext={`Across ${analytics.totalProducts} products`}
          icon={Layers}
          color="blue"
        />
        <StatCard
          title="Avg Profit Margin"
          value={`${analytics.avgProfitMargin.toFixed(1)}%`}
          subtext="Per unit margin"
          icon={Target}
          color="emerald"
        />
        <StatCard
          title="Total Orders"
          value={analytics.orderAnalytics?.totalOrders || 0}
          subtext="From this vendor"
          icon={ShoppingCart}
          color="purple"
        />
        <StatCard
          title="Active Products"
          value={analytics.activeProducts}
          subtext={`${
            analytics.totalProducts > 0
              ? (
                  (analytics.activeProducts / analytics.totalProducts) *
                  100
                ).toFixed(0)
              : 0
          }% of total`}
          icon={Activity}
          color="amber"
        />
      </StatGrid>

      {/* Revenue vs Vendor Cost vs Profit charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-xs">
          <h3 className="text-sm font-bold text-slate-900 mb-1 flex items-center">
            <BarChart3 className="w-4 h-4 mr-2 text-slate-700" />
            Monthly Revenue vs Vendor Cost
          </h3>
          <p className="text-xs text-slate-400 mb-5">XOF amounts</p>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={analytics.chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="month" stroke="#94a3b8" tick={{ fontSize: 12 }} />
              <YAxis
                stroke="#94a3b8"
                tick={{ fontSize: 12 }}
                tickFormatter={(v) => `${(v / 1000).toFixed(0)}k`}
              />
              <Tooltip
                formatter={(value: any, name: string) => [
                  formatCFA(value),
                  name === "revenue" ? "Revenue" : "Vendor Cost",
                ]}
                contentStyle={{
                  backgroundColor: "#fff",
                  border: "1px solid #e2e8f0",
                  borderRadius: "12px",
                  boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.1)",
                }}
              />
              <Bar
                dataKey="revenue"
                fill="#3b82f6"
                radius={[4, 4, 0, 0]}
                name="revenue"
              />
              <Bar
                dataKey="vendorCost"
                fill="#f59e0b"
                radius={[4, 4, 0, 0]}
                name="vendorCost"
              />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-xs">
          <h3 className="text-sm font-bold text-slate-900 mb-1 flex items-center">
            <Activity className="w-4 h-4 mr-2 text-slate-700" />
            Monthly Net Profit Trend
          </h3>
          <p className="text-xs text-slate-400 mb-5">XOF amounts</p>
          <ResponsiveContainer width="100%" height={260}>
            <LineChart data={analytics.chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="month" stroke="#94a3b8" tick={{ fontSize: 12 }} />
              <YAxis
                stroke="#94a3b8"
                tick={{ fontSize: 12 }}
                tickFormatter={(v) => `${(v / 1000).toFixed(0)}k`}
              />
              <Tooltip
                formatter={(value: any) => [formatCFA(value), "Net Profit"]}
                contentStyle={{
                  backgroundColor: "#fff",
                  border: "1px solid #e2e8f0",
                  borderRadius: "12px",
                  boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.1)",
                }}
              />
              <Line
                type="monotone"
                dataKey="profit"
                stroke="#10b981"
                strokeWidth={2.5}
                dot={{ fill: "#10b981", r: 4 }}
                activeDot={{ r: 6 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Variant Performance Table */}
      <div className="bg-white rounded-2xl p-5 sm:p-6 border border-slate-200/80 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-bold text-slate-900 flex items-center">
              <BarChart3 className="w-4 h-4 mr-2 text-slate-700" />
              Variant Performance
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Performance breakdown by product variant
            </p>
          </div>
        </div>

        <DataTable
          data={enrichedVariantAnalytics}
          columns={columns}
          itemsPerPage={10}
          searchPlaceholder="Search product, model, or variant..."
          searchFields={["productName", "modelName", "variantName"]}
          headerRightContent={
            <button
              onClick={() =>
                exportToExcel(
                  analytics.variantAnalytics.map((v: any) => ({
                    "Product Name": v.productName,
                    Model: v.modelName,
                    Variant: v.variantName,
                    "Customer Price (XOF)": v.customerPrice,
                    "Vendor Cost (XOF)": v.vendorPrice,
                    "Profit/unit (XOF)": v.profitMargin,
                    "Margin %": v.profitMarginPercent.toFixed(2),
                    "Units Sold":
                      analytics.orderAnalytics?.variantSales?.[v.variantId]
                        ?.quantity || 0,
                  })),
                  "variant_analytics",
                )
              }
              className="px-3.5 py-2 bg-slate-900 hover:bg-slate-800 rounded-xl text-white transition-colors flex items-center space-x-1.5 text-xs font-semibold shadow-xs"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export</span>
            </button>
          }
          emptyMessage="No variant performance data available"
        />
      </div>
    </div>
  );
};
