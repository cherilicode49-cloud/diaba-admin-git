// src/features/products/pages/PendingApprovalsPage.tsx
import React, { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { usePendingApprovals } from "../hooks";
import { PendingProductItem } from "../types";
import { VerificationConfirmDialog } from "../components";
import { DataTable, DataTableColumn, DataTableAction } from "@/components/table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { IMAGE } from "@/config/api.config";
import {
  Eye,
  CheckCircle2,
  XCircle,
  RefreshCw,
  Clock,
  Building2,
  Package,
} from "lucide-react";

interface PendingApprovalsPageProps {
  basePath?: string;
}

export const PendingApprovalsPage: React.FC<PendingApprovalsPageProps> = ({
  basePath = "/dashboard/admin/product",
}) => {
  const navigate = useNavigate();
  const {
    products,
    totalRecords,
    isLoading,
    loadPendingProducts,
    updateVerification,
    isUpdating,
  } = usePendingApprovals();

  const [refreshKey, setRefreshKey] = useState(0);
  const [selectedProduct, setSelectedProduct] = useState<PendingProductItem | null>(null);
  const [dialogAction, setDialogAction] = useState<"Approved" | "Rejected" | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);

  // Trigger Approve / Reject confirmation modal
  const handleOpenAction = (product: PendingProductItem, action: "Approved" | "Rejected") => {
    setSelectedProduct(product);
    setDialogAction(action);
    setConfirmOpen(true);
  };

  const handleConfirmVerification = async () => {
    if (!selectedProduct || !dialogAction) return;
    try {
      await updateVerification({
        id: selectedProduct.id,
        product_verification: dialogAction,
      });
      setConfirmOpen(false);
      setSelectedProduct(null);
      setDialogAction(null);
      setRefreshKey((k) => k + 1);
    } catch (error) {
      // Handled in mutation hook
    }
  };

  // Actions for DataTable
  const actions: DataTableAction<PendingProductItem>[] = useMemo(
    () => [
      {
        icon: Eye,
        label: "View",
        onClick: (item) => {
          navigate(`${basePath}/${item.id}`);
        },
        variant: "ghost",
        className:
          "hover:bg-slate-100 text-slate-700 hover:text-slate-900 font-semibold px-2.5 py-1.5 h-auto text-xs rounded-lg border border-slate-200/80 shadow-2xs transition-all",
      },
    ],
    [navigate, basePath]
  );

  // DataTable columns
  const columns: DataTableColumn<PendingProductItem>[] = [
    {
      header: "Product",
      key: "product_name",
      align: "left",
      render: (item) => {
        const imgUrl = item.product_image_1
          ? /^https?:\/\//i.test(item.product_image_1)
            ? item.product_image_1.replace(/^http:\/\//i, "https://")
            : IMAGE + item.product_image_1
          : null;

        return (
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-slate-100 border border-slate-200/80 overflow-hidden shrink-0 flex items-center justify-center">
              {imgUrl ? (
                <img
                  src={imgUrl}
                  alt={item.product_name}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    (e.currentTarget as HTMLImageElement).style.display = "none";
                  }}
                />
              ) : (
                <Package className="w-5 h-5 text-slate-400" />
              )}
            </div>
            <div className="min-w-0 max-w-[240px]">
              <p className="text-xs font-bold text-slate-900 truncate">
                {item.product_name}
              </p>
              <div className="flex items-center gap-2 mt-0.5 text-[11px] text-slate-500">
                <span className="font-mono font-medium">#{item.product_code}</span>
                {item.refpro && item.refpro !== "null" && (
                  <>
                    <span>•</span>
                    <span className="text-slate-600 font-medium truncate">
                      Ref: {item.refpro}
                    </span>
                  </>
                )}
              </div>
            </div>
          </div>
        );
      },
    },
    {
      header: "Vendor Partner",
      key: "vendor_name",
      align: "left",
      render: (item) => (
        <div className="space-y-0.5 max-w-[200px]">
          <div className="flex items-center gap-1.5 font-semibold text-xs text-slate-900 truncate">
            <Building2 className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <span className="truncate">{item.vendor_name || "Admin Owned"}</span>
          </div>
          {item.email && (
            <p className="text-[11px] text-slate-500 truncate">{item.email}</p>
          )}
          {item.vendor_country && (
            <p className="text-[10px] text-slate-400 font-medium">
              {item.vendor_country}
            </p>
          )}
        </div>
      ),
    },
    {
      header: "Category",
      key: "category_name",
      align: "left",
      render: (item) => (
        <div className="space-y-0.5">
          <p className="text-xs font-semibold text-slate-800">
            {item.category_name || "—"}
          </p>
          {item.subcategory_name && (
            <p className="text-[11px] text-slate-500">{item.subcategory_name}</p>
          )}
        </div>
      ),
    },
    {
      header: "Pricing",
      key: "price",
      align: "right",
      render: (item) => (
        <div className="text-right">
          <p className="text-xs font-bold text-slate-900">
            {item.final_price || item.price ? `${item.final_price || item.price} ${item.currency || "USD"}` : "—"}
          </p>
        </div>
      ),
    },
    {
      header: "Verification",
      key: "product_verification",
      align: "center",
      render: (item) => {
        const isPending =
          !item.product_verification ||
          item.product_verification === "Pending";

        if (isPending) {
          return (
            <div className="flex items-center justify-center gap-1.5">
              <Button
                type="button"
                size="sm"
                onClick={() => handleOpenAction(item, "Approved")}
                disabled={isUpdating}
                className="h-7 px-2.5 text-[11px] font-bold rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white shadow-2xs gap-1"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Approve</span>
              </Button>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => handleOpenAction(item, "Rejected")}
                disabled={isUpdating}
                className="h-7 px-2.5 text-[11px] font-bold rounded-lg border-rose-200 text-rose-600 hover:bg-rose-50 shadow-2xs gap-1"
              >
                <XCircle className="w-3.5 h-3.5" />
                <span>Reject</span>
              </Button>
            </div>
          );
        }

        return (
          <Badge
            className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
              item.product_verification === "Approved"
                ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                : "bg-rose-50 text-rose-700 border border-rose-200"
            }`}
          >
            {item.product_verification}
          </Badge>
        );
      },
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
            <Clock className="w-6 h-6 text-amber-600" />
            <span>Pending Approvals</span>
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Review and approve vendor merchandise submitted for marketplace listing
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setRefreshKey((k) => k + 1)}
            className="h-9 px-3 rounded-xl border-slate-200 shadow-2xs gap-1.5 text-xs font-semibold"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Refresh</span>
          </Button>
        </div>
      </div>

      {/* Modernized DataTable */}
      <DataTable
        data={products}
        columns={columns}
        searchPlaceholder="Search pending products by name or code..."
        searchFields={["product_name", "product_code"]}
        actions={actions}
        loading={isLoading}
        isLoadApi={true}
        syncWithUrl={true}
        onDataLoad={loadPendingProducts}
        refreshTrigger={refreshKey}
        onRefresh={() => setRefreshKey((k) => k + 1)}
        totalRecords={totalRecords}
        searchDebounceTime={400}
        itemsPerPage={10}
        emptyMessage="No pending products requiring approval"
      />

      {/* Verification Confirmation Modal */}
      <VerificationConfirmDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        product={selectedProduct}
        action={dialogAction}
        onConfirm={handleConfirmVerification}
        isSubmitting={isUpdating}
      />
    </div>
  );
};

export default PendingApprovalsPage;
