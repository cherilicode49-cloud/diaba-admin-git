import React, { useState, useMemo } from "react";
import {
  Package, Search, Download, Calendar, CreditCard, Ship, Plane, Zap,
  ChevronDown, ChevronUp,
} from "lucide-react";
import { IMAGE } from "@/config/api.config";
import {
  displayCurrencyLabel, formatAmount, getShippingBreakdown,
  getStatusBadge, getStatusIcon,
} from "./types";

interface CustomerOrdersTabProps {
  orderdata: any[];
  onExportExcel: () => void;
}

export const CustomerOrdersTab: React.FC<CustomerOrdersTabProps> = ({
  orderdata,
  onExportExcel,
}) => {
  const [orderFilter, setOrderFilter] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [expandedOrders, setExpandedOrders] = useState<Set<number>>(new Set());

  const toggleOrder = (orderId: number) => {
    setExpandedOrders((prev) => {
      const next = new Set(prev);
      next.has(orderId) ? next.delete(orderId) : next.add(orderId);
      return next;
    });
  };

  const filteredOrders = useMemo(() => {
    let filtered = orderdata || [];
    if (orderFilter !== "all") {
      filtered = filtered.filter((order: any) =>
        order.order_status?.toLowerCase() === orderFilter.toLowerCase() ||
        order.product_data?.some((p: any) => p.status?.toLowerCase() === orderFilter.toLowerCase())
      );
    }
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter((order: any) =>
        order.order_id?.toLowerCase().includes(query) ||
        order.payment_type?.toLowerCase().includes(query) ||
        order.product_data?.some((p: any) =>
          p.product_name?.toLowerCase().includes(query) ||
          p.variant_name?.toLowerCase().includes(query)
        )
      );
    }
    return filtered;
  }, [orderdata, orderFilter, searchQuery]);

  return (
    <div className="space-y-5 pb-10">
      {/* Filters row */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h3 className="text-base font-semibold text-gray-900">Purchase Order History</h3>
          <p className="text-sm text-gray-500 mt-0.5">
            {filteredOrders.length} of {orderdata.length} orders
          </p>
        </div>
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-2.5 text-gray-400" />
            <input
              type="text"
              placeholder="Search orders..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9 pr-4 py-2 w-56 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-teal-500 focus:border-transparent"
            />
          </div>
          <select
            value={orderFilter}
            onChange={(e) => setOrderFilter(e.target.value)}
            className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-teal-500"
          >
            <option value="all">All Status</option>
            <option value="pending">Pending</option>
            <option value="processing">Processing</option>
            <option value="shipping">Shipping</option>
            <option value="delivered">Delivered</option>
            <option value="cancelled">Cancelled</option>
          </select>
          <button
            onClick={onExportExcel}
            className="flex items-center gap-2 px-4 py-2 bg-teal-700 text-white rounded-lg text-sm font-medium hover:bg-teal-800 transition-colors"
          >
            <Download className="w-4 h-4" /> Export
          </button>
        </div>
      </div>

      {/* Orders list */}
      {filteredOrders.length === 0 ? (
        <div className="bg-white rounded-xl border border-gray-100 p-16 text-center">
          <Package className="w-10 h-10 text-gray-300 mx-auto mb-3" />
          <p className="text-gray-500 font-medium">No orders found</p>
          <p className="text-sm text-gray-400">
            {searchQuery ? "Try adjusting your search" : "No orders match the selected filter"}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredOrders.map((order: any, index: number) => {
            const currLabel = displayCurrencyLabel(order.currency_name);
            const isCFA = currLabel === "XOF";
            const breakdown = getShippingBreakdown(order);
            const isExpanded = expandedOrders.has(order.id);

            return (
              <div key={order.id} className="bg-white rounded-xl border border-gray-100 overflow-hidden shadow-sm">
                {/* Order header summary row */}
                <div className="px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-4">
                    <div className="w-9 h-9 bg-teal-700 rounded-lg flex items-center justify-center text-white text-xs font-bold shrink-0">
                      {index + 1}
                    </div>
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className="font-semibold text-gray-900 text-sm">{order.order_id}</p>
                        <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${getStatusBadge(order.order_status)}`}>
                          {getStatusIcon(order.order_status)}
                          {order.order_status}
                        </span>
                        <span className="text-xs px-2 py-0.5 rounded-full bg-gray-100 text-gray-600 font-medium">{currLabel}</span>
                      </div>
                      <div className="flex items-center gap-3 mt-1 text-xs text-gray-400 flex-wrap">
                        <span className="flex items-center gap-1"><Calendar className="w-3 h-3" />{order.created_at?.split(",")[0]}</span>
                        <span className="flex items-center gap-1"><CreditCard className="w-3 h-3" />{order.payment_type}</span>
                        <span>{order.product_data?.length} product{order.product_data?.length !== 1 ? "s" : ""}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-4">
                    {/* Shipping breakdown pills */}
                    <div className="flex flex-wrap gap-1.5">
                      {breakdown.ship > 0 && (
                        <span className="inline-flex items-center gap-1 text-xs px-2 py-1 rounded-md bg-blue-50 text-blue-700 font-medium">
                          <Ship className="w-3 h-3" /> {currLabel} {formatAmount(breakdown.ship)}
                        </span>
                      )}
                      {breakdown.air > 0 && (
                        <span className="inline-flex items-center gap-1 text-xs px-2 py-1 rounded-md bg-sky-50 text-sky-700 font-medium">
                          <Plane className="w-3 h-3" /> {currLabel} {formatAmount(breakdown.air)}
                        </span>
                      )}
                      {breakdown.express > 0 && (
                        <span className="inline-flex items-center gap-1 text-xs px-2 py-1 rounded-md bg-purple-50 text-purple-700 font-medium">
                          <Zap className="w-3 h-3" /> {currLabel} {formatAmount(breakdown.express)}
                        </span>
                      )}
                    </div>

                    <div className="text-right">
                      <p className="font-bold text-gray-900 tabular-nums">
                        {currLabel} {formatAmount(order.total_price)}
                      </p>
                    </div>

                    <button
                      onClick={() => toggleOrder(order.id)}
                      className="flex items-center gap-1 text-xs text-teal-700 font-medium border border-teal-200 rounded-lg px-3 py-1.5 hover:bg-teal-50 transition-colors shrink-0"
                      aria-label={isExpanded ? "Hide products" : "Show products"}
                    >
                      {isExpanded ? <><ChevronUp className="w-3.5 h-3.5" /> Hide</> : <><ChevronDown className="w-3.5 h-3.5" /> Products</>}
                    </button>
                  </div>
                </div>

                {/* Expanded product list */}
                {isExpanded && (
                  <div className="border-t border-gray-100">
                    <div className="divide-y divide-gray-50">
                      {order.product_data?.map((product: any) => (
                        <div key={product.id} className="flex items-center gap-4 px-5 py-3 hover:bg-gray-50 transition-colors">
                          <img
                            src={IMAGE + product.variant_image}
                            alt={product.product_name}
                            className="w-12 h-12 object-contain rounded-lg bg-gray-50 border border-gray-100 shrink-0"
                            loading="lazy"
                            width={48}
                            height={48}
                          />
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-gray-900 truncate">{product.product_name}</p>
                            <p className="text-xs text-gray-500">{product.model_name} · {product.variant_name}</p>
                            <p className="text-xs text-gray-400 font-mono">{product.product_code}</p>
                            {/* Shipping via badge */}
                            <span className="inline-flex items-center gap-1 text-xs px-1.5 py-0.5 rounded bg-gray-100 text-gray-600 mt-1">
                              {(product.shipping_via || "").toLowerCase().includes("ship") && <Ship className="w-3 h-3" />}
                              {(product.shipping_via || "").toLowerCase().includes("air") && <Plane className="w-3 h-3" />}
                              {(product.shipping_via || "").toLowerCase().includes("express") && <Zap className="w-3 h-3" />}
                              {product.shipping_via}
                            </span>
                          </div>

                          {/* Price columns */}
                          <div className="flex items-center gap-6 shrink-0">
                            <div className="text-right">
                              <p className="text-xs text-gray-400">Qty</p>
                              <p className="text-sm font-semibold tabular-nums">{product.quantity}</p>
                            </div>
                            <div className="text-right">
                              <p className="text-xs text-gray-400">Unit Price</p>
                              <p className="text-sm font-semibold tabular-nums">{currLabel} {formatAmount(product.price)}</p>
                              {!isCFA && product.product_cfa_price && (
                                <p className="text-xs text-gray-400">XOF {formatAmount(product.product_cfa_price)}</p>
                              )}
                            </div>
                            <div className="text-right">
                              <p className="text-xs text-gray-400">Shipping</p>
                              <p className="text-sm font-semibold tabular-nums text-blue-700">{currLabel} {formatAmount(product.product_shipping_price)}</p>
                            </div>
                            <div className="text-right">
                              <p className="text-xs text-gray-400">Line Total</p>
                              <p className="text-sm font-bold tabular-nums text-gray-900">{currLabel} {formatAmount(product.total_price)}</p>
                              {!isCFA && product.product_cfa_price && (
                                <p className="text-xs text-gray-400">
                                  XOF {formatAmount(parseFloat(product.product_cfa_price) * parseInt(product.quantity || 1))}
                                </p>
                              )}
                            </div>
                            <div>
                              <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${getStatusBadge(product.status)}`}>
                                {getStatusIcon(product.status)}{product.status}
                              </span>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
