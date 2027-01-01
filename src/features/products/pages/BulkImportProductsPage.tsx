// src/features/products/pages/BulkImportProductsPage.tsx
import React, { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { useBulkImportProducts, useProductExcel } from "../hooks";
import { BulkProductItem } from "../types";
import { ImportProductModal } from "../components";
import { DataTable, DataTableColumn, DataTableAction } from "@/components/table";
import { Button } from "@/components/ui/button";
import { IMAGE } from "@/config/api.config";
import {
  FileSpreadsheet,
  RefreshCw,
  Eye,
  Trash2,
  Package,
  Edit,
  Download,
} from "lucide-react";

interface BulkImportProductsPageProps {
  basePath?: string;
}

export const BulkImportProductsPage: React.FC<BulkImportProductsPageProps> = ({
  basePath = "/dashboard/admin/product",
}) => {
  const navigate = useNavigate();
  const {
    products,
    totalRecords,
    isLoading,
    loadBulkProducts,
    deleteProduct,
    isDeleting,
  } = useBulkImportProducts();

  const { exportProducts, isExporting } = useProductExcel();
  const [refreshKey, setRefreshKey] = useState(0);
  const [productToDelete, setProductToDelete] = useState<BulkProductItem | null>(null);

  const handleDeleteConfirm = async () => {
    if (!productToDelete) return;
    try {
      await deleteProduct(productToDelete.id);
      setProductToDelete(null);
      setRefreshKey((k) => k + 1);
    } catch {
      // Handled in mutation hook
    }
  };

  // Actions
  const actions: DataTableAction<BulkProductItem>[] = useMemo(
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
      {
        icon: Edit,
        label: "Edit",
        onClick: (item) => {
          navigate(`${basePath}/edit/${item.id}`);
        },
        variant: "ghost",
        className:
          "hover:bg-orange-50 text-orange-600 hover:text-orange-700 font-semibold px-2.5 py-1.5 h-auto text-xs rounded-lg border border-orange-200/80 shadow-2xs transition-all",
      },
      {
        icon: Trash2,
        label: "Delete",
        onClick: (item) => {
          setProductToDelete(item);
        },
        variant: "ghost",
        className:
          "hover:bg-rose-50 text-rose-600 hover:text-rose-700 font-semibold px-2.5 py-1.5 h-auto text-xs rounded-lg border border-rose-200/80 shadow-2xs transition-all",
      },
    ],
    [navigate, basePath]
  );

  // Columns
  const columns: DataTableColumn<BulkProductItem>[] = [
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
      header: "Vendor",
      key: "vendor_name",
      align: "left",
      render: (item) => (
        <div className="space-y-0.5 max-w-[180px]">
          <p className="text-xs font-semibold text-slate-800 truncate">
            {item.vendor_name || "—"}
          </p>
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
      header: "MOQ",
      key: "min_order_quantity",
      align: "center",
      render: (item) => (
        <span className="text-xs font-semibold text-slate-700">
          {item.min_order_quantity ? `${item.min_order_quantity} ${item.unit_of_measure || "pcs"}` : "—"}
        </span>
      ),
    },
    {
      header: "Price",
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
      header: "Import Date",
      key: "created_at",
      align: "center",
      render: (item) => (
        <span className="text-[11px] text-slate-500 whitespace-nowrap">
          {item.created_at ? new Date(item.created_at).toLocaleDateString() : "—"}
        </span>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
            <FileSpreadsheet className="w-6 h-6 text-blue-600" />
            <span>Bulk Import Management</span>
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Manage bulk Excel imported products, view history, and update listings
          </p>
        </div>

        <div className="flex items-center gap-2">
          {/* <ImportProductModal onImportSuccess={() => setRefreshKey((k) => k + 1)} /> */}

          {/* <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => exportProducts()}
            disabled={totalRecords === 0 || isExporting}
            className="h-9 px-3.5 text-xs font-semibold rounded-xl border border-green-200 bg-green-50 hover:bg-green-100 text-green-700 hover:text-green-800 shadow-2xs gap-1.5 transition-all flex items-center disabled:opacity-60"
          >
            {isExporting ? (
              <RefreshCw className="w-3.5 h-3.5 mr-1 animate-spin" />
            ) : (
              <Download className="w-3.5 h-3.5 mr-1 text-green-600" />
            )}
            <span>{isExporting ? "Exporting..." : "Export Excel"}</span>
          </Button> */}
          {/* 
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setRefreshKey((k) => k + 1)}
            className="h-9 px-3 rounded-xl border-slate-200 shadow-2xs gap-1.5 text-xs font-semibold"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Refresh</span>
          </Button> */}
        </div>
      </div>

      {/* Modernized DataTable */}
      <DataTable
        data={products}
        columns={columns}
        searchPlaceholder="Search bulk products by name or code..."
        searchFields={["product_name", "product_code"]}
        actions={actions}
        loading={isLoading}
        isLoadApi={true}
        syncWithUrl={true}
        onDataLoad={loadBulkProducts}
        refreshTrigger={refreshKey}
        onRefresh={() => setRefreshKey((k) => k + 1)}
        totalRecords={totalRecords}
        searchDebounceTime={400}
        itemsPerPage={10}
        emptyMessage="No bulk imported products found"
      />

      {/* Delete Confirmation Modal */}
      {productToDelete && (
        <div className="fixed inset-0 z-50 bg-slate-950/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xl max-w-sm w-full p-5 space-y-4">
            <h3 className="text-base font-bold text-slate-900">Delete Product</h3>
            <p className="text-xs text-slate-600">
              Are you sure you want to delete <strong>{productToDelete.product_name}</strong>?
              This action cannot be undone.
            </p>
            <div className="flex items-center justify-end gap-2 pt-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setProductToDelete(null)}
                className="rounded-xl"
              >
                Cancel
              </Button>
              <Button
                size="sm"
                onClick={handleDeleteConfirm}
                disabled={isDeleting}
                className="bg-rose-600 text-white hover:bg-rose-700 rounded-xl"
              >
                {isDeleting ? "Deleting..." : "Delete Product"}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default BulkImportProductsPage;
