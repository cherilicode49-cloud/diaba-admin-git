// src/features/vendor/pages/VendorOrdersPage.tsx
import React, { useMemo, useState } from "react";
import { DataTable, DataTableColumn, DataTableFilter } from "@/components/table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { IMAGE } from "@/config/api.config";
import {
  ShoppingBag,
  Package,
  Clock,
  Truck,
  CheckCircle2,
  XCircle,
  MapPin,
  RefreshCw,
  ArrowRight,
} from "lucide-react";
import {
  VendorOrderItem,
  VendorOrderStatus,
} from "../types";
import { useVendorOrders } from "../hooks";
import { VendorOrderStatusDialog } from "../components";

interface VendorOrdersPageProps {
  vendorId?: string | number;
}

const STATUS_FLOW: Record<
  string,
  {
    next: VendorOrderStatus | null;
    label: string;
    color: string;
    badgeVariant: "default" | "secondary" | "destructive" | "outline";
    icon: any;
  }
> = {
  pending: {
    next: "Processing",
    label: "Pending",
    color: "bg-amber-50 text-amber-700 border-amber-200",
    badgeVariant: "outline",
    icon: Clock,
  },
  Processing: {
    next: "Shipping",
    label: "Processing",
    color: "bg-blue-50 text-blue-700 border-blue-200",
    badgeVariant: "outline",
    icon: Package,
  },
  Shipping: {
    next: "Delivered",
    label: "Shipping",
    color: "bg-purple-50 text-purple-700 border-purple-200",
    badgeVariant: "outline",
    icon: Truck,
  },
  Delivered: {
    next: null,
    label: "Delivered",
    color: "bg-emerald-50 text-emerald-700 border-emerald-200",
    badgeVariant: "outline",
    icon: CheckCircle2,
  },
  Cancelled: {
    next: null,
    label: "Cancelled",
    color: "bg-red-50 text-red-700 border-red-200",
    badgeVariant: "destructive",
    icon: XCircle,
  },
};

export const VendorOrdersPage: React.FC<VendorOrdersPageProps> = ({ vendorId }) => {
  const {
    orders,
    totalRecords,
    isLoadingOrders,
    loadOrders,
    updateStatus,
    isUpdatingStatus,
  } = useVendorOrders(vendorId);

  const [refreshKey, setRefreshKey] = useState(0);
  const [statusDialogState, setStatusDialogState] = useState<{
    open: boolean;
    orderItem: VendorOrderItem | null;
    nextStatus: VendorOrderStatus | null;
  }>({
    open: false,
    orderItem: null,
    nextStatus: null,
  });

  const handleOpenStatusModal = (
    item: VendorOrderItem,
    targetStatus: VendorOrderStatus
  ) => {
    setStatusDialogState({
      open: true,
      orderItem: item,
      nextStatus: targetStatus,
    });
  };

  const handleConfirmStatus = async () => {
    if (!statusDialogState.orderItem || !statusDialogState.nextStatus) return;
    try {
      await updateStatus({
        variant: statusDialogState.orderItem.variant.id,
        vendor_status: statusDialogState.nextStatus,
        order: statusDialogState.orderItem.order.id,
      });
      setStatusDialogState({ open: false, orderItem: null, nextStatus: null });
      setRefreshKey((k) => k + 1);
    } catch {
      // Handled by hook toast
    }
  };

  const columns: DataTableColumn<VendorOrderItem>[] = [
    {
      key: "order_id",
      header: "Order & Date",
      className: "min-w-[170px]",
      render: (item) => (
        <div className="space-y-1">
          <div className="font-bold text-xs text-slate-900 tracking-tight font-mono">
            #{item.order?.order_id || "-"}
          </div>
          <div className="text-[11px] text-slate-400">
            {item.created_at
              ? new Date(item.created_at).toLocaleDateString("en-US", {
                  day: "2-digit",
                  month: "short",
                  year: "numeric",
                  hour: "2-digit",
                  minute: "2-digit",
                })
              : "-"}
          </div>
        </div>
      ),
    },
    {
      key: "variant_image",
      header: "Item",
      align: "center",
      className: "min-w-[80px]",
      render: (item) => {
        const rawImg = item.variant?.variant_image;
        const imgSrc = rawImg
          ? rawImg.startsWith("http")
            ? rawImg
            : `${IMAGE}${rawImg.startsWith("/") ? "" : "/"}${rawImg}`
          : null;

        return (
          <div className="w-12 h-12 rounded-xl overflow-hidden border border-slate-200 bg-white flex items-center justify-center shadow-2xs mx-auto p-0.5">
            {imgSrc ? (
              <img
                src={imgSrc}
                alt={item.variant?.product_name || "Product"}
                className="w-full h-full object-contain"
                onError={(e) => {
                  (e.target as HTMLElement).style.display = "none";
                }}
              />
            ) : (
              <Package className="w-5 h-5 text-slate-300" />
            )}
          </div>
        );
      },
    },
    {
      key: "product_details",
      header: "Product & Variant",
      className: "min-w-[220px]",
      render: (item) => (
        <div className="space-y-1">
          <p
            className="font-bold text-xs text-slate-900 line-clamp-1"
            title={item.variant?.product_name}
          >
            {item.variant?.product_name || "-"}
          </p>
          <div className="flex items-center gap-2 text-[11px] text-slate-500">
            <span className="font-semibold text-slate-700">
              {item.variant?.variant_name || "Standard"}
            </span>
            {item.variant?.product_code && (
              <>
                <span className="text-slate-300">•</span>
                <span className="font-mono text-slate-400 text-[10px]">
                  {item.variant.product_code}
                </span>
              </>
            )}
          </div>
          <div className="text-[11px] font-semibold text-orange-600">
            Qty Ordered: {item.quantity || item.variant?.quantity || 1}
          </div>
        </div>
      ),
    },
    {
      key: "warehouse_data",
      header: "Fulfillment Warehouse",
      className: "min-w-[220px]",
      render: (item) => {
        const wh = item.warehouse_data;
        if (!wh) {
          return (
            <span className="text-[11px] text-slate-400 italic">
              Logistics hub pending assignment
            </span>
          );
        }
        return (
          <div className="space-y-0.5 text-xs text-slate-600 leading-snug">
            <div className="font-bold text-slate-800 flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-orange-600 shrink-0" />
              <span>{wh.name || "Diaba Hub"}</span>
            </div>
            {wh.contact_person && (
              <p className="text-[11px] text-slate-500 pl-5">
                Contact: {wh.contact_person} {wh.phone ? `(${wh.phone})` : ""}
              </p>
            )}
            <p className="text-[11px] text-slate-400 pl-5 truncate max-w-[200px]">
              {[wh.building, wh.street, wh.city, wh.province]
                .filter(Boolean)
                .join(", ")}
            </p>
          </div>
        );
      },
    },
    {
      key: "pricing",
      header: "Total Settlement",
      align: "right",
      className: "min-w-[130px]",
      render: (item) => {
        const price = parseFloat(
          String(item.total_variant_price || item.variant_price || 0)
        );
        return (
          <div className="text-right space-y-0.5">
            <span className="font-bold text-xs text-slate-900 tabular-nums">
              CFA {price.toLocaleString("en-US", { minimumFractionDigits: 2 })}
            </span>
            <p className="text-[10px] text-slate-400">
              Unit: CFA{" "}
              {parseFloat(String(item.variant_price || 0)).toFixed(2)}
            </p>
          </div>
        );
      },
    },
    {
      key: "vendor_status",
      header: "Stage & Transition",
      align: "center",
      className: "min-w-[180px]",
      render: (item) => {
        const current =
          item.variant?.vendor_status || item.vendor_status || "pending";
        const config = STATUS_FLOW[current] || STATUS_FLOW.pending;
        const IconComponent = config.icon;

        return (
          <div className="flex flex-col items-center gap-2">
            <span
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold border ${config.color}`}
            >
              <IconComponent className="w-3 h-3" />
              <span>{config.label}</span>
            </span>

            {/* Advance status action */}
            {config.next && (
              <button
                onClick={() => handleOpenStatusModal(item, config.next!)}
                disabled={isUpdatingStatus}
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-orange-600 hover:text-orange-700 hover:underline transition-all"
              >
                <span>Advance to {config.next}</span>
                <ArrowRight className="w-3 h-3" />
              </button>
            )}
          </div>
        );
      },
    },
  ];

  const filters: DataTableFilter[] = useMemo(
    () => [
      {
        key: "status",
        label: "Fulfillment Stage",
        type: "select",
        options: [
          { label: "Pending Acceptance", value: "pending" },
          { label: "In Processing", value: "Processing" },
          { label: "In Transit / Shipping", value: "Shipping" },
          { label: "Delivered", value: "Delivered" },
          { label: "Cancelled", value: "Cancelled" },
        ],
      },
    ],
    []
  );

  return (
    <div className="space-y-6">
      {/* Upper Heading */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-orange-600 text-white flex items-center justify-center shadow-xs">
            <ShoppingBag className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
              Merchant Orders
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">
              Review assigned purchase orders, fulfill variants, and update logistics stages
            </p>
          </div>
        </div>

        <Button
          onClick={() => setRefreshKey((k) => k + 1)}
          variant="outline"
          size="sm"
          className="rounded-xl border-slate-200 text-slate-700 hover:bg-slate-50 gap-1.5"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Refresh</span>
        </Button>
      </div>

      {/* Orders DataTable */}
      <DataTable
        data={orders}
        columns={columns}
        filters={filters}
        searchPlaceholder="Search by order ID, product name, or variant code..."
        searchFields={["order.order_id", "variant.product_name", "variant.product_code"]}
        loading={isLoadingOrders}
        isLoadApi={true}
        syncWithUrl={true}
        onDataLoad={loadOrders}
        refreshTrigger={refreshKey}
        onRefresh={() => setRefreshKey((k) => k + 1)}
        totalRecords={totalRecords}
        searchDebounceTime={400}
        itemsPerPage={10}
        emptyMessage="No assigned orders found for this filter"
      />

      {/* Status Transition Dialog */}
      <VendorOrderStatusDialog
        open={statusDialogState.open}
        onOpenChange={(open) =>
          setStatusDialogState((prev) => ({ ...prev, open }))
        }
        orderItem={statusDialogState.orderItem}
        nextStatus={statusDialogState.nextStatus}
        onConfirm={handleConfirmStatus}
        isLoading={isUpdatingStatus}
      />
    </div>
  );
};

export default VendorOrdersPage;
