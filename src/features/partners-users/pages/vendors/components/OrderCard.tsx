import React, { useState } from "react";
import {
  ShoppingCart,
  ChevronUp,
  ChevronDown,
  User,
  Mail,
  Phone,
} from "lucide-react";
import { IMAGE } from "@/config/api.config";
import { OrderItem, AnalyticsData, formatCFA } from "./types";

interface OrderCardProps {
  order: OrderItem;
  analytics: AnalyticsData;
}

export const OrderCard: React.FC<OrderCardProps> = ({ order, analytics }) => {
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden hover:border-slate-300 transition-all duration-200">
      <div className="p-5 sm:p-6">
        {/* ── HEADER — always visible ── */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start space-x-4">
            <div className="w-12 h-12 bg-slate-100 text-slate-700 rounded-xl flex items-center justify-center flex-shrink-0">
              <ShoppingCart className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h3 className="text-lg font-bold text-slate-900">
                  {order.order_id}
                </h3>
                <span className="text-xs bg-slate-100 text-slate-600 font-medium px-2 py-0.5 rounded-full">
                  {order.products?.length ?? 0} item
                  {order.products?.length !== 1 ? "s" : ""}
                </span>
              </div>
              <p className="text-slate-500 text-xs font-mono mt-0.5">
                {order.payment_id}
              </p>
              <div className="flex items-center gap-2 mt-1.5 flex-wrap">
                <span className="text-xs text-slate-400">
                  {new Date(order.created_at).toLocaleDateString()}
                </span>
                <span className="text-xs text-slate-300">•</span>
                <span className="text-xs bg-emerald-50 text-emerald-700 font-medium px-2 py-0.5 rounded-full border border-emerald-100">
                  {order.customer?.name}
                </span>
              </div>
            </div>
          </div>

          {/* Right side: totals + toggle */}
          <div className="flex sm:flex-col items-end justify-between sm:justify-center gap-3">
            <div className="text-right">
              <p className="text-lg font-bold text-slate-900 tabular-nums">
                {formatCFA(order.grand_total)}
              </p>
              <p className="text-xs text-slate-500">Customer Paid</p>
              <p className="text-xs font-semibold text-emerald-600 mt-0.5">
                Profit: {formatCFA(order.grand_total - order.vendor_total)}
              </p>
            </div>

            {/* Toggle button */}
            <button
              onClick={() => setIsExpanded((prev) => !prev)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all duration-200 bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100 whitespace-nowrap"
            >
              {isExpanded ? (
                <>
                  <ChevronUp className="w-3.5 h-3.5" />
                  Hide Details
                </>
              ) : (
                <>
                  <ChevronDown className="w-3.5 h-3.5" />
                  View Details
                </>
              )}
            </button>
          </div>
        </div>

        {/* ── COLLAPSIBLE SECTION ── */}
        {isExpanded && (
          <div className="mt-5 pt-5 border-t border-slate-100 space-y-4">
            {/* Customer Info */}
            <div className="bg-slate-50/70 rounded-xl p-4 border border-slate-200/60">
              <div className="flex flex-wrap items-center gap-6 text-xs text-slate-600">
                <div className="flex items-center space-x-1.5">
                  <User className="w-3.5 h-3.5 text-slate-400" />
                  <span className="font-semibold text-slate-900">
                    {order.customer?.name}
                  </span>
                </div>
                <div className="flex items-center space-x-1.5">
                  <Mail className="w-3.5 h-3.5 text-slate-400" />
                  <span>{order.customer?.email}</span>
                </div>
                <div className="flex items-center space-x-1.5">
                  <Phone className="w-3.5 h-3.5 text-slate-400" />
                  <span>{order.customer?.phone_number}</span>
                </div>
              </div>
            </div>

            {/* Product List */}
            <div className="space-y-2.5">
              {order.products?.map((product: any, index: number) => {
                const variantDetails =
                  analytics?.variantLookup?.[product.product_id];
                return (
                  <div
                    key={index}
                    className="flex items-center justify-between p-3.5 bg-white rounded-xl border border-slate-200/80 shadow-2xs"
                  >
                    <div className="flex items-center space-x-3">
                      {variantDetails && (
                        <img
                          src={IMAGE + variantDetails.image}
                          alt={variantDetails.variantName}
                          className="w-10 h-10 rounded-lg object-cover border border-slate-100"
                        />
                      )}
                      <div>
                        <h4 className="text-sm font-semibold text-slate-900">
                          {product.product_name}
                        </h4>
                        <div className="flex items-center space-x-2 text-xs text-slate-500 mt-0.5">
                          <span>{product.product_code}</span>
                          {variantDetails && (
                            <>
                              <span>·</span>
                              <span className="text-slate-600 font-medium">
                                {variantDetails?.modelName}
                              </span>
                              <span>·</span>
                              <span className="text-slate-600 font-medium">
                                {variantDetails?.variantName}
                              </span>
                            </>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center space-x-5">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-xs font-medium border ${
                          product.status === "Delivered" ||
                          product.status === "Active"
                            ? "bg-emerald-50 text-emerald-700 border-emerald-200/60"
                            : product.status === "Cancelled"
                              ? "bg-red-50 text-red-700 border-red-200/60"
                              : "bg-amber-50 text-amber-700 border-amber-200/60"
                        }`}
                      >
                        {product.status}
                      </span>
                      <div className="text-right">
                        <p className="text-xs text-slate-400">
                          Qty: {product.quantity}
                        </p>
                        <p className="text-sm font-bold text-slate-900 tabular-nums">
                          {formatCFA(product.total)}
                        </p>
                        <p className="text-xs text-emerald-600 font-medium">
                          Profit: {formatCFA(product.line_profit)}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Hide Details button at the bottom */}
            <div className="flex justify-center pt-2">
              <button
                onClick={() => setIsExpanded(false)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100 transition-colors"
              >
                <ChevronUp className="w-3.5 h-3.5" />
                Hide Details
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
