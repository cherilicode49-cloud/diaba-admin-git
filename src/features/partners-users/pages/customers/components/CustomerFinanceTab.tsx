import React from "react";
import { Globe, Ship, Plane, Zap, Truck, Download } from "lucide-react";
import {
  CustomerAnalytics, displayCurrencyLabel, formatAmount, getShippingBreakdown,
} from "./types";

interface CustomerFinanceTabProps {
  orderdata: any[];
  analytics: CustomerAnalytics;
  onExportExcel: () => void;
}

export const CustomerFinanceTab: React.FC<CustomerFinanceTabProps> = ({
  orderdata,
  analytics,
  onExportExcel,
}) => {
  return (
    <div className="space-y-6 pb-10">
      <div className="flex items-center justify-between">
        <h3 className="text-base font-semibold text-gray-900">Financial Analytics</h3>
        <button
          onClick={onExportExcel}
          className="flex items-center gap-2 px-4 py-2 bg-teal-700 text-white rounded-lg text-sm font-medium hover:bg-teal-800 transition-colors"
        >
          <Download className="w-4 h-4" /> Export
        </button>
      </div>

      {/* Total Paid Per Currency */}
      <div className="bg-white rounded-xl border border-gray-100 p-6">
        <h4 className="text-sm font-semibold text-gray-900 mb-4 flex items-center gap-2">
          <Globe className="w-4 h-4 text-teal-600" /> Total Paid by Currency
        </h4>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {Object.entries(analytics.currencyTotals).map(([currency, data]: any) => (
            <div key={currency} className="bg-gray-50 rounded-xl p-5 border border-gray-100">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide">{currency}</span>
                <span className="text-xs text-gray-400 bg-white border border-gray-200 px-2 py-0.5 rounded-full">
                  {data.orderCount} orders
                </span>
              </div>
              <p className="text-2xl font-bold text-gray-900 tabular-nums">
                {currency} {formatAmount(data.totalAmount)}
              </p>
              <div className="mt-3 space-y-1.5">
                {data.totalShipShipping > 0 && (
                  <div className="flex items-center justify-between text-xs">
                    <span className="flex items-center gap-1 text-blue-600">
                      <Ship className="w-3 h-3" /> Ship Shipping
                    </span>
                    <span className="font-medium tabular-nums">{currency} {formatAmount(data.totalShipShipping)}</span>
                  </div>
                )}
                {data.totalAirShipping > 0 && (
                  <div className="flex items-center justify-between text-xs">
                    <span className="flex items-center gap-1 text-sky-600">
                      <Plane className="w-3 h-3" /> Air Shipping
                    </span>
                    <span className="font-medium tabular-nums">{currency} {formatAmount(data.totalAirShipping)}</span>
                  </div>
                )}
                {data.totalExpressShipping > 0 && (
                  <div className="flex items-center justify-between text-xs">
                    <span className="flex items-center gap-1 text-purple-600">
                      <Zap className="w-3 h-3" /> Express Shipping
                    </span>
                    <span className="font-medium tabular-nums">{currency} {formatAmount(data.totalExpressShipping)}</span>
                  </div>
                )}
                <div className="flex items-center justify-between text-xs pt-1 border-t border-gray-200">
                  <span className="text-gray-500 font-medium">Total Shipping</span>
                  <span className="font-bold tabular-nums">
                    {currency} {formatAmount(data.totalShipShipping + data.totalAirShipping + data.totalExpressShipping)}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Shipping type breakdown across all orders */}
      <div className="bg-white rounded-xl border border-gray-100 p-6">
        <h4 className="text-sm font-semibold text-gray-900 mb-4 flex items-center gap-2">
          <Truck className="w-4 h-4 text-gray-400" /> Shipping Method Usage Across All Orders
        </h4>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[
            { label: "By Ship", icon: Ship, color: "text-blue-600 bg-blue-50", key: "ship" },
            { label: "By Air", icon: Plane, color: "text-sky-600 bg-sky-50", key: "air" },
            { label: "By Express", icon: Zap, color: "text-purple-600 bg-purple-50", key: "express" },
          ].map(({ label, icon: Icon, color, key }) => {
            const productCount = orderdata.reduce((sum: number, order: any) =>
              sum + (order.product_data || []).filter((p: any) =>
                (p.shipping_via || "").toLowerCase().includes(key)
              ).length, 0);
            const byCurrency: Record<string, number> = {};
            orderdata.forEach((order: any) => {
              const cl = displayCurrencyLabel(order.currency_name);
              (order.product_data || []).forEach((p: any) => {
                if ((p.shipping_via || "").toLowerCase().includes(key)) {
                  byCurrency[cl] = (byCurrency[cl] || 0) + parseFloat(p.product_shipping_price || 0);
                }
              });
            });
            return (
              <div key={key} className="bg-gray-50 rounded-xl p-5 border border-gray-100">
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${color} mb-3`}>
                  <Icon className="w-4 h-4" />
                </div>
                <p className="text-sm font-semibold text-gray-900">{label}</p>
                <p className="text-xs text-gray-500 mb-2">{productCount} product line{productCount !== 1 ? "s" : ""}</p>
                {Object.entries(byCurrency).map(([c, amt]) => (
                  <p key={c} className="text-sm font-bold tabular-nums text-gray-900">{c} {formatAmount(amt)}</p>
                ))}
                {Object.keys(byCurrency).length === 0 && <p className="text-sm text-gray-400">—</p>}
              </div>
            );
          })}
        </div>
      </div>

      {/* Per-order financial table */}
      <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100">
          <h4 className="text-sm font-semibold text-gray-900">Order Financial Breakdown</h4>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                {["Order ID", "Date", "Currency", "Payment", "Products", "Ship Ship.", "Air Ship.", "Express Ship.", "Total"].map((h) => (
                  <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {orderdata.map((order: any) => {
                const cl = displayCurrencyLabel(order.currency_name);
                const bd = getShippingBreakdown(order);
                return (
                  <tr key={order.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 font-mono text-xs text-teal-700">{order.order_id}</td>
                    <td className="px-4 py-3 text-gray-500 whitespace-nowrap">{order.created_at?.split(",")[0]}</td>
                    <td className="px-4 py-3">
                      <span className="bg-gray-100 text-gray-700 text-xs px-2 py-0.5 rounded-full font-medium">{cl}</span>
                    </td>
                    <td className="px-4 py-3 capitalize text-gray-600">{order.payment_type}</td>
                    <td className="px-4 py-3 text-gray-600">{order.product_data?.length}</td>
                    <td className="px-4 py-3 tabular-nums text-blue-700">{bd.ship > 0 ? `${cl} ${formatAmount(bd.ship)}` : "—"}</td>
                    <td className="px-4 py-3 tabular-nums text-sky-700">{bd.air > 0 ? `${cl} ${formatAmount(bd.air)}` : "—"}</td>
                    <td className="px-4 py-3 tabular-nums text-purple-700">{bd.express > 0 ? `${cl} ${formatAmount(bd.express)}` : "—"}</td>
                    <td className="px-4 py-3 font-bold text-gray-900 tabular-nums whitespace-nowrap">{cl} {formatAmount(order.total_price)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
