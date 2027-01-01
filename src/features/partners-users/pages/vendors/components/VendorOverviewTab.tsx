import React from "react";
import {
  Building2,
  BarChart3,
  Award,
  Phone,
  Mail,
  User,
  DollarSign,
  TrendingUp,
  Target,
  Layers,
} from "lucide-react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { IMAGE } from "@/config/api.config";
import { VendorDetail, AnalyticsData, formatCFA } from "./types";

interface VendorOverviewTabProps {
  vendorDetail: VendorDetail;
  analytics: AnalyticsData;
  totalNetRevenue: number;
  totalNetProfit: number;
}

export const VendorOverviewTab: React.FC<VendorOverviewTabProps> = ({
  vendorDetail,
  analytics,
  totalNetRevenue,
  totalNetProfit,
}) => {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className="lg:col-span-2 space-y-6">
        {/* Company Information */}
        <div className="bg-white rounded-2xl p-5 sm:p-6 border border-slate-200/80 shadow-xs">
          <span className="text-sm font-bold text-slate-900 mb-4 flex items-center">
            <Building2 className="w-4 h-4 mr-2 text-slate-700" />
            Company Information
          </span>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            <div className="p-3 bg-slate-50/70 rounded-xl border border-slate-100">
              <label className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider">
                Category
              </label>
              <p className="text-sm text-slate-900 mt-0.5 font-semibold">
                {vendorDetail?.category_name || "N/A"}
              </p>
              {vendorDetail?.subcategory_name && (
                <p className="text-xs text-slate-500 mt-0.5">
                  {vendorDetail.subcategory_name}
                </p>
              )}
            </div>
            <div className="p-3 bg-slate-50/70 rounded-xl border border-slate-100">
              <label className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider">
                Platform Join Date
              </label>
              <p className="text-sm text-slate-900 mt-0.5 font-semibold">
                {vendorDetail?.created_at_datetime || vendorDetail?.created_at || "N/A"}
              </p>
            </div>
            <div className="p-3 bg-slate-50/70 rounded-xl border border-slate-100">
              <label className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider">
                Established
              </label>
              <p className="text-sm text-slate-900 mt-0.5 font-semibold">
                {vendorDetail?.company_start_date
                  ? new Date(
                      vendorDetail?.company_start_date,
                    ).toLocaleDateString()
                  : "N/A"}
              </p>
            </div>
            {vendorDetail?.total_employee && (
              <div className="p-3 bg-slate-50/70 rounded-xl border border-slate-100">
                <label className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider">
                  Employees
                </label>
                <p className="text-sm text-slate-900 mt-0.5 font-semibold">
                  {vendorDetail?.total_employee}
                </p>
              </div>
            )}
            {vendorDetail?.production_capacity && (
              <div className="p-3 bg-slate-50/70 rounded-xl border border-slate-100">
                <label className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider">
                  Production Capacity
                </label>
                <p className="text-sm text-slate-900 mt-0.5 font-semibold">
                  {vendorDetail?.production_capacity?.toLocaleString() || "N/A"}
                </p>
              </div>
            )}
            <div className="p-3 bg-slate-50/70 rounded-xl border border-slate-100 col-span-2 sm:col-span-3">
              <label className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider">
                Office Address
              </label>
              <p className="text-xs text-slate-800 mt-0.5 font-medium">
                {vendorDetail?.office_address || "N/A"}
              </p>
            </div>
          </div>
        </div>

        {/* Monthly Financial Chart — built from real order data */}
        <div className="bg-white rounded-2xl p-5 sm:p-6 border border-slate-200/80 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <div>
              <span className="text-sm font-bold text-slate-900 flex items-center">
                <BarChart3 className="w-4 h-4 mr-2 text-slate-700" />
                Monthly Financial Overview
              </span>
              <p className="text-xs text-slate-400 mt-0.5">
                Revenue vs Vendor Cost vs Profit (in XOF)
              </p>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={260}>
            <AreaChart data={analytics.chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="month" stroke="#94a3b8" tick={{ fontSize: 12 }} />
              <YAxis
                stroke="#94a3b8"
                tick={{ fontSize: 12 }}
                tickFormatter={(v) => `XOF ${(v / 1000).toFixed(0)}k`}
              />
              <Tooltip
                formatter={(value: any, name: string) => [
                  formatCFA(value),
                  name === "revenue"
                    ? "Customer Revenue"
                    : name === "vendorCost"
                      ? "Vendor Cost"
                      : "Net Profit",
                ]}
                contentStyle={{
                  backgroundColor: "#fff",
                  border: "1px solid #e2e8f0",
                  borderRadius: "12px",
                  boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.1)",
                }}
              />
              <Area
                type="monotone"
                dataKey="revenue"
                stroke="#3b82f6"
                fill="#3b82f6"
                fillOpacity={0.2}
                name="revenue"
              />
              <Area
                type="monotone"
                dataKey="vendorCost"
                stroke="#f59e0b"
                fill="#f59e0b"
                fillOpacity={0.2}
                name="vendorCost"
              />
              <Area
                type="monotone"
                dataKey="profit"
                stroke="#10b981"
                fill="#10b981"
                fillOpacity={0.3}
                name="profit"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Top Selling Variants */}
        <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-xs">
          <span className="text-sm font-bold text-slate-900 mb-4 flex items-center">
            <Award className="w-4 h-4 mr-2 text-amber-500" />
            Top Selling Variants
          </span>
          <div className="space-y-3">
            {analytics.bestsellingVariants.length > 0 ? (
              analytics.bestsellingVariants.map((variantSale, index) => (
                <div
                  key={variantSale.variantDetails.variantId}
                  className="flex items-center justify-between p-3.5 bg-slate-50/70 rounded-xl border border-slate-100 hover:border-slate-200 transition-colors"
                >
                  <div className="flex items-center space-x-3.5">
                    <div
                      className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold text-xs ${
                        index === 0
                          ? "bg-amber-100 text-amber-800 border border-amber-200"
                          : index === 1
                            ? "bg-slate-200 text-slate-700"
                            : "bg-orange-100 text-orange-800"
                      }`}
                    >
                      {index + 1}
                    </div>
                    <div className="flex items-center space-x-3">
                      <img
                        src={IMAGE + variantSale.variantDetails.image}
                        alt={variantSale.variantDetails.variantName}
                        className="w-11 h-11 rounded-lg object-cover border border-slate-200/60"
                      />
                      <div>
                        <p className="font-semibold text-slate-900 text-sm">
                          {variantSale.variantDetails.productName}
                        </p>
                        <p className="text-xs text-slate-500 mt-0.5">
                          {variantSale.variantDetails.modelName} ·{" "}
                          {variantSale.variantDetails.variantName}
                        </p>
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-bold text-slate-900">
                      {variantSale.quantity} sold
                    </p>
                    <p className="text-xs font-semibold text-emerald-600">
                      {formatCFA(variantSale.revenue)}
                    </p>
                    <p className="text-[10px] text-teal-600">
                      Profit: {formatCFA(variantSale.profit)}
                    </p>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-8 text-slate-400">
                <p className="text-xs">No sales data yet</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Right Column: Contact & Financial Summary */}
      <div className="space-y-6">
        {/* Contact Information */}
        <div className="bg-white rounded-2xl p-5 sm:p-6 border border-slate-200/80 shadow-xs">
          <span className="text-sm font-bold text-slate-900 mb-4 flex items-center">
            <Phone className="w-4 h-4 mr-2 text-slate-700" />
            Contact Information
          </span>
          <div className="space-y-3">
            <div className="flex items-center space-x-3 p-3 bg-slate-50/70 rounded-xl border border-slate-100">
              <div className="w-9 h-9 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center flex-shrink-0">
                <Phone className="w-4 h-4" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider">
                  Phone
                </p>
                <p className="text-xs text-slate-900 font-semibold truncate mt-0.5">
                  {vendorDetail?.phone_number || "N/A"}
                </p>
              </div>
            </div>

            <div className="flex items-center space-x-3 p-3 bg-slate-50/70 rounded-xl border border-slate-100">
              <div className="w-9 h-9 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center flex-shrink-0">
                <Mail className="w-4 h-4" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider">
                  Email
                </p>
                <p className="text-xs text-slate-900 font-semibold truncate mt-0.5">
                  {vendorDetail?.email || "N/A"}
                </p>
              </div>
            </div>

            <div className="flex items-center space-x-3 p-3 bg-slate-50/70 rounded-xl border border-slate-100">
              <div className="w-9 h-9 rounded-lg bg-purple-50 text-purple-600 flex items-center justify-center flex-shrink-0">
                <User className="w-4 h-4" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider">
                  Contact Person
                </p>
                <p className="text-xs text-slate-900 font-semibold truncate mt-0.5">
                  {vendorDetail?.vendor_name ||
                    [vendorDetail?.first_name, vendorDetail?.last_name]
                      .filter(Boolean)
                      .join(" ") ||
                    "N/A"}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Financial Summary */}
        <div className="bg-white rounded-2xl p-5 sm:p-6 border border-slate-200/80 shadow-xs">
          <span className="text-sm font-bold text-slate-900 mb-4 flex items-center">
            <DollarSign className="w-4 h-4 mr-2 text-slate-700" />
            Financial Summary
          </span>
          <div className="space-y-3">
            <div className="p-4 bg-emerald-50/70 rounded-xl border border-emerald-100">
              <div className="flex items-center justify-between mb-1">
                <p className="text-[10px] font-bold text-emerald-800 uppercase tracking-wider">
                  Net Revenue
                </p>
                <TrendingUp className="w-3.5 h-3.5 text-emerald-600" />
              </div>
              <p className="text-xl font-bold text-slate-900 tabular-nums">
                {formatCFA(totalNetRevenue)}
              </p>
              <p className="text-[10px] text-emerald-700 mt-1">
                Total customer payments
              </p>
            </div>

            <div className="p-4 bg-teal-50/70 rounded-xl border border-teal-100">
              <div className="flex items-center justify-between mb-1">
                <p className="text-[10px] font-bold text-teal-800 uppercase tracking-wider">
                  Net Profit
                </p>
                <Target className="w-3.5 h-3.5 text-teal-600" />
              </div>
              <p className="text-xl font-bold text-slate-900 tabular-nums">
                {formatCFA(totalNetProfit)}
              </p>
              <p className="text-[10px] text-teal-700 mt-1">
                Revenue minus vendor costs
              </p>
            </div>

            <div className="p-4 bg-slate-50/70 rounded-xl border border-slate-100">
              <div className="flex items-center justify-between mb-1">
                <p className="text-[10px] font-bold text-slate-600 uppercase tracking-wider">
                  Average Profit Margin
                </p>
                <span className="text-[10px] font-bold text-emerald-600">
                  {analytics.avgProfitMargin.toFixed(1)}%
                </span>
              </div>
              <div className="w-full bg-slate-200 rounded-full h-1.5 mt-2">
                <div
                  className="bg-emerald-500 h-1.5 rounded-full"
                  style={{
                    width: `${Math.min(analytics.avgProfitMargin, 100)}%`,
                  }}
                />
              </div>
            </div>

            <div className="p-4 bg-slate-50/70 rounded-xl border border-slate-100">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-[10px] font-bold text-slate-600 uppercase tracking-wider">
                    Total Variants
                  </p>
                  <p className="text-lg font-bold text-slate-900 mt-0.5">
                    {analytics.totalVariants}
                  </p>
                </div>
                <div className="w-8 h-8 bg-blue-50 text-blue-600 rounded-lg flex items-center justify-center">
                  <Layers className="w-4 h-4" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
