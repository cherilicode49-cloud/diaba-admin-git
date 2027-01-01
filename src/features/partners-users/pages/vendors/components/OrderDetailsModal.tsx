import React from "react";
import { X } from "lucide-react";
import { IMAGE } from "@/config/api.config";
import { OrderItem, AnalyticsData, formatCFA } from "./types";

interface OrderDetailsModalProps {
  order: OrderItem | null;
  analytics: AnalyticsData;
  onClose: () => void;
}

export const OrderDetailsModal: React.FC<OrderDetailsModalProps> = ({
  order,
  analytics,
  onClose,
}) => {
  if (!order) return null;

  return (
    <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-2xl w-full max-w-2xl max-h-[85vh] overflow-y-auto">
        <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-5">
          <div>
            <h4 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <span>Order #{order.order_id}</span>
              <span className="text-xs bg-blue-50 text-blue-700 px-2.5 py-0.5 rounded-full font-semibold">
                {order.products?.length || 0} items
              </span>
            </h4>
            <p className="text-xs text-slate-400 font-mono mt-0.5">
              Payment: {order.payment_id}
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1 hover:bg-slate-100 rounded-lg text-slate-400 hover:text-slate-600 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Customer Info Box */}
        <div className="bg-slate-50/80 rounded-xl p-4 border border-slate-200/60 mb-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
            Customer Information
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <div>
              <span className="text-slate-400 block">Name</span>
              <span className="font-bold text-slate-900 text-sm">
                {order.customer?.name || "N/A"}
              </span>
            </div>
            <div>
              <span className="text-slate-400 block">Phone</span>
              <span className="font-medium text-slate-700">
                {order.customer?.phone_number || "N/A"}
              </span>
            </div>
            <div>
              <span className="text-slate-400 block">Email</span>
              <span className="font-medium text-slate-700 truncate block">
                {order.customer?.email || "N/A"}
              </span>
            </div>
          </div>
        </div>

        {/* Product Line Items */}
        <div className="space-y-3 mb-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Items Ordered
          </p>
          {order.products?.map((p: any, idx: number) => {
            const vInfo = analytics?.variantLookup?.[p.product_id];
            return (
              <div
                key={idx}
                className="flex items-center justify-between p-3.5 bg-slate-50/60 rounded-xl border border-slate-200/60"
              >
                <div className="flex items-center space-x-3">
                  {vInfo?.image && (
                    <img
                      src={IMAGE + vInfo.image}
                      alt={p.product_name}
                      className="w-12 h-12 rounded-xl object-contain border border-slate-200 bg-white p-1"
                    />
                  )}
                  <div>
                    <p className="font-bold text-slate-900 text-sm">
                      {p.product_name}
                    </p>
                    <p className="text-xs text-slate-500 font-medium mt-0.5">
                      {vInfo?.modelName && `${vInfo.modelName} · `}
                      {vInfo?.variantName || p.product_code}
                    </p>
                    <span className="inline-block mt-1 px-2 py-0.5 rounded text-[10px] font-semibold bg-slate-200/70 text-slate-700">
                      Qty: {p.quantity}
                    </span>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm font-bold text-slate-900 tabular-nums">
                    {formatCFA(p.total)}
                  </p>
                  <p className="text-xs text-slate-500">
                    Vendor: {formatCFA(p.vendor_total)}
                  </p>
                  <p className="text-xs font-bold text-emerald-600 mt-0.5">
                    Profit: {formatCFA(p.line_profit)}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Order Financial Summary */}
        <div className="bg-slate-100/70 rounded-xl p-4 border border-slate-200/80 flex items-center justify-between">
          <div>
            <p className="text-xs text-slate-500 font-medium">Order Total</p>
            <p className="text-lg font-bold text-slate-900 tabular-nums">
              {formatCFA(order.grand_total)}
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500 font-medium">Vendor Cost</p>
            <p className="text-sm font-semibold text-slate-700 tabular-nums">
              {formatCFA(order.vendor_total)}
            </p>
          </div>
          <div className="text-right">
            <p className="text-xs text-emerald-600 font-medium">Net Profit</p>
            <p className="text-lg font-bold text-emerald-600 tabular-nums">
              {formatCFA(order.grand_total - order.vendor_total)}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
