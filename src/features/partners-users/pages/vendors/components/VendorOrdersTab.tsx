import React, { useState, useMemo, useEffect } from "react";
import {
  ShoppingCart,
  Search,
  Table as TableIcon,
  LayoutGrid,
  Download,
  CalendarDays,
  Eye,
} from "lucide-react";
import DataTable, { DataTableColumn, TablePagination } from "@/components/table";
import { OrderItem, AnalyticsData, formatCFA, exportToExcel } from "./types";
import { OrderCard } from "./OrderCard";
import { OrderDetailsModal } from "./OrderDetailsModal";

interface VendorOrdersTabProps {
  orderData: OrderItem[];
  analytics: AnalyticsData;
}

export const VendorOrdersTab: React.FC<VendorOrdersTabProps> = ({
  orderData,
  analytics,
}) => {
  const [orderViewMode, setOrderViewMode] = useState<"table" | "cards">("table");
  const [orderSearchTerm, setOrderSearchTerm] = useState("");
  const [orderPage, setOrderPage] = useState<number>(1);
  const [selectedOrderForModal, setSelectedOrderForModal] =
    useState<OrderItem | null>(null);
  const ordersPerPage = 6;

  const filteredOrders = useMemo(() => {
    if (!orderSearchTerm) return orderData;
    const term = orderSearchTerm.toLowerCase();
    return orderData.filter(
      (order) =>
        order.order_id.toLowerCase().includes(term) ||
        (order.payment_id && order.payment_id.toLowerCase().includes(term)) ||
        (order.customer?.name &&
          order.customer.name.toLowerCase().includes(term)) ||
        order.products.some((p: any) =>
          p.product_name.toLowerCase().includes(term),
        ),
    );
  }, [orderData, orderSearchTerm]);

  const totalOrderPages = Math.ceil(
    (filteredOrders?.length || 0) / ordersPerPage,
  );
  const paginatedOrders = useMemo(() => {
    const start = (orderPage - 1) * ordersPerPage;
    return (filteredOrders || []).slice(start, start + ordersPerPage);
  }, [filteredOrders, orderPage]);

  useEffect(() => {
    setOrderPage(1);
  }, [orderSearchTerm]);

  const enrichedOrders = useMemo(() => {
    return (orderData || []).map((o: any) => ({
      ...o,
      id: o.order_id,
      customerName: o.customer?.name || "",
      customerContact: o.customer?.phone_number || o.customer?.email || "",
      profit: (o.grand_total || 0) - (o.vendor_total || 0),
    }));
  }, [orderData]);

  const columns: DataTableColumn[] = useMemo(
    () => [
      {
        header: "Order / Payment ID",
        key: "order_id",
        align: "left",
        render: (item: any) => (
          <div className="py-1">
            <p className="font-bold text-slate-900 text-sm">{item.order_id}</p>
            {item.payment_id && (
              <p className="text-xs text-slate-400 font-mono mt-0.5">
                {item.payment_id}
              </p>
            )}
          </div>
        ),
      },
      {
        header: "Customer",
        key: "customerName",
        align: "left",
        render: (item: any) => (
          <div className="py-1">
            <p className="font-bold text-slate-900 text-sm">
              {item.customer?.name || "Customer"}
            </p>
            {(item.customer?.phone_number || item.customer?.email) && (
              <p className="text-xs text-slate-500 font-medium mt-0.5">
                {item.customer?.phone_number || item.customer?.email}
              </p>
            )}
          </div>
        ),
      },
      {
        header: "Date",
        key: "created_at",
        align: "left",
        width: "130px",
        render: (item: any) => (
          <div className="flex items-center space-x-1.5 text-slate-700 text-sm font-medium">
            <CalendarDays className="w-4 h-4 text-slate-400" />
            <span>{new Date(item.created_at).toLocaleDateString()}</span>
          </div>
        ),
      },
      {
        header: "Items",
        key: "products",
        align: "center",
        width: "110px",
        render: (item: any) => (
          <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-50 text-blue-700 border border-blue-200/60">
            {item.products?.length || 0} item
            {item.products?.length !== 1 ? "s" : ""}
          </span>
        ),
      },
      {
        header: "Customer Paid",
        key: "grand_total",
        align: "right",
        render: (item: any) => (
          <span className="font-bold text-slate-900 text-sm tabular-nums">
            {formatCFA(item.grand_total)}
          </span>
        ),
      },
      {
        header: "Vendor Cost",
        key: "vendor_total",
        align: "right",
        render: (item: any) => (
          <span className="text-slate-600 font-medium text-sm tabular-nums">
            {formatCFA(item.vendor_total)}
          </span>
        ),
      },
      {
        header: "Profit",
        key: "profit",
        align: "right",
        render: (item: any) => (
          <span className="font-bold text-emerald-600 text-sm tabular-nums">
            {formatCFA(item.profit)}
          </span>
        ),
      },
      {
        header: "Actions",
        align: "center",
        width: "120px",
        render: (item: any) => (
          <button
            onClick={() => setSelectedOrderForModal(item)}
            className="inline-flex items-center space-x-1 px-3 py-1.5 rounded-xl text-xs font-semibold bg-slate-900 hover:bg-slate-800 text-white transition-colors shadow-2xs"
          >
            <Eye className="w-3.5 h-3.5" />
            <span>Details</span>
          </button>
        ),
      },
    ],
    [],
  );

  const switcherControls = (
    <div className="flex items-center bg-slate-100 p-0.5 rounded-lg border border-slate-200/60">
      <button
        onClick={() => setOrderViewMode("table")}
        className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-all ${
          orderViewMode === "table"
            ? "bg-white text-slate-900 shadow-2xs"
            : "text-slate-600 hover:text-slate-900"
        }`}
      >
        <TableIcon className="w-3.5 h-3.5" />
        <span>Table</span>
      </button>
      <button
        onClick={() => setOrderViewMode("cards")}
        className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-all ${
          orderViewMode === "cards"
            ? "bg-white text-slate-900 shadow-2xs"
            : "text-slate-600 hover:text-slate-900"
        }`}
      >
        <LayoutGrid className="w-3.5 h-3.5" />
        <span>Cards</span>
      </button>
    </div>
  );

  return (
    <div className="space-y-6">
      {orderData.length === 0 ? (
        <div className="bg-white rounded-2xl p-12 border border-slate-200/80 shadow-xs text-center">
          <div className="w-14 h-14 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <ShoppingCart className="w-7 h-7 text-slate-400" />
          </div>
          <h3 className="text-sm font-bold text-slate-900 mb-1">
            No orders yet
          </h3>
          <p className="text-xs text-slate-500">
            This vendor hasn't received any orders yet.
          </p>
        </div>
      ) : orderViewMode === "table" ? (
        /* Table View */
        <div className="bg-white rounded-2xl p-5 sm:p-6 border border-slate-200/80 shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-bold text-slate-900 flex items-center">
                <ShoppingCart className="w-4 h-4 mr-2 text-slate-700" />
                Orders Breakdown
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                All customer orders containing products from this vendor
              </p>
            </div>
          </div>

          <DataTable
            data={enrichedOrders}
            columns={columns}
            itemsPerPage={10}
            searchPlaceholder="Search order ID, payment ID, customer..."
            searchFields={[
              "order_id",
              "payment_id",
              "customerName",
              "customerContact",
            ]}
            headerRightContent={
              <div className="flex items-center space-x-2">
                {switcherControls}
                <button
                  onClick={() =>
                    exportToExcel(
                      enrichedOrders.map((o) => ({
                        "Order ID": o.order_id,
                        "Payment ID": o.payment_id,
                        Customer: o.customer?.name,
                        Phone: o.customer?.phone_number,
                        Email: o.customer?.email,
                        Date: new Date(o.created_at).toLocaleDateString(),
                        "Items Count": o.products?.length || 0,
                        "Customer Paid (XOF)": o.grand_total,
                        "Vendor Cost (XOF)": o.vendor_total,
                        "Profit (XOF)": o.profit,
                      })),
                      "vendor_orders",
                    )
                  }
                  className="px-3.5 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl transition-colors flex items-center space-x-1.5 text-xs font-semibold shadow-xs"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Export</span>
                </button>
              </div>
            }
            emptyMessage="No orders found matching criteria"
          />
        </div>
      ) : (
        /* Cards View */
        <div className="space-y-4">
          {/* Cards View Toolbar */}
          <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="text"
                placeholder="Search orders, customers, or products..."
                value={orderSearchTerm}
                onChange={(e) => setOrderSearchTerm(e.target.value)}
                className="w-full pl-9 pr-4 py-2 bg-slate-50/70 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-400"
              />
            </div>
            <div className="flex items-center space-x-2">{switcherControls}</div>
          </div>

          <div className="space-y-4">
            {paginatedOrders.map((order) => (
              <OrderCard
                key={order.order_id}
                order={order}
                analytics={analytics}
              />
            ))}
          </div>

          {totalOrderPages > 1 && (
            <div className="mt-6 pt-4 border-t border-slate-200/80">
              <TablePagination
                currentPage={orderPage}
                totalPages={totalOrderPages}
                totalRecords={filteredOrders.length}
                pageSize={ordersPerPage}
                pageSizeOptions={[6, 12, 24]}
                onPageChange={(p) => setOrderPage(p)}
                onPageSizeChange={() => {}}
              />
            </div>
          )}
        </div>
      )}

      {/* Modal for Order Details when clicked in Table View */}
      <OrderDetailsModal
        order={selectedOrderForModal}
        analytics={analytics}
        onClose={() => setSelectedOrderForModal(null)}
      />
    </div>
  );
};
