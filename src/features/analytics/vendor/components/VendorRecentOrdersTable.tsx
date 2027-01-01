import React from "react";
import { Badge } from "@/components/ui/badge";
import { ShoppingBag, ChevronRight } from "lucide-react";

interface VendorRecentOrdersTableProps {
  orders: any[];
  activeFilter?: string;
  onFilterChange?: (filter: string) => void;
}

export const VendorRecentOrdersTable: React.FC<VendorRecentOrdersTableProps> = ({
  orders,
  activeFilter = "all",
  onFilterChange,
}) => {
  const getStatusBadge = (status: string) => {
    const s = String(status || "").toLowerCase();
    switch (s) {
      case "delivered":
        return <Badge className="bg-emerald-50 text-emerald-700 border-emerald-200">Delivered</Badge>;
      case "processing":
        return <Badge className="bg-blue-50 text-blue-700 border-blue-200">Processing</Badge>;
      case "shipping":
      case "shipped":
        return <Badge className="bg-purple-50 text-purple-700 border-purple-200">Shipping</Badge>;
      case "cancelled":
        return <Badge className="bg-rose-50 text-rose-700 border-rose-200">Cancelled</Badge>;
      default:
        return <Badge className="bg-amber-50 text-amber-700 border-amber-200">Pending</Badge>;
    }
  };

  const filters = [
    { id: "all", label: "All" },
    { id: "pending", label: "Pending" },
    { id: "processing", label: "Processing" },
    { id: "delivered", label: "Delivered" },
  ];

  return (
    <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs flex flex-col">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
        <div>
          <h3 className="text-base font-bold text-slate-900 tracking-tight">Recent Orders</h3>
          <p className="text-xs text-slate-400 mt-0.5">Live order stream for your merchant store</p>
        </div>

        {onFilterChange && (
          <div className="flex items-center bg-slate-100 p-1 rounded-xl self-start sm:self-auto">
            {filters.map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => onFilterChange(f.id)}
                className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                  activeFilter === f.id
                    ? "bg-white text-emerald-700 shadow-2xs"
                    : "text-slate-500 hover:text-slate-800"
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="overflow-x-auto">
        {orders.length === 0 ? (
          <div className="py-12 text-center text-slate-400 text-xs">
            <ShoppingBag className="w-8 h-8 mx-auto mb-2 text-slate-300" />
            <p className="font-semibold text-slate-600">No Orders in this View</p>
            <p className="mt-0.5">Orders will show up as customers place checkouts</p>
          </div>
        ) : (
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-100 text-slate-400 uppercase text-[10px] tracking-wider">
                <th className="pb-2.5 font-bold">Order ID</th>
                <th className="pb-2.5 font-bold">Customer</th>
                <th className="pb-2.5 font-bold">Date</th>
                <th className="pb-2.5 font-bold">Total</th>
                <th className="pb-2.5 font-bold text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {orders.slice(0, 7).map((order, idx) => (
                <tr key={order.id || idx} className="hover:bg-slate-50/70 transition-colors">
                  <td className="py-3 font-semibold text-slate-900">
                    #{order.order_number || order.id || `ORD-${1000 + idx}`}
                  </td>
                  <td className="py-3 text-slate-600 font-medium">
                    {order.customer_name || order.user_name || "Customer"}
                  </td>
                  <td className="py-3 text-slate-400">
                    {order.created_at
                      ? new Date(order.created_at).toLocaleDateString()
                      : "Recently"}
                  </td>
                  <td className="py-3 font-bold text-slate-900">
                    ₣{Number(order.total_amount || order.amount || 0).toLocaleString()}
                  </td>
                  <td className="py-3 text-right">
                    {getStatusBadge(order.order_status || order.status)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};
