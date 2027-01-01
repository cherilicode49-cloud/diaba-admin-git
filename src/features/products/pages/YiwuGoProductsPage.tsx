// src/features/products/pages/YiwuGoProductsPage.tsx
import React, { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { useYiwuGoProducts } from "../hooks";
import { YiwuGoProductItem } from "../types";
import { DataTable, DataTableColumn, DataTableAction, DataTableFilter } from "@/components/table";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { IMAGE } from "@/config/api.config";
import {
  Globe,
  RefreshCw,
  Eye,
  Trash2,
  Edit,
  Package,
} from "lucide-react";

interface YiwuGoProductsPageProps {
  basePath?: string;
}

export const YiwuGoProductsPage: React.FC<YiwuGoProductsPageProps> = ({
  basePath = "/dashboard/admin/product",
}) => {
  const navigate = useNavigate();
  const {
    products,
    totalRecords,
    isLoading,
    loadYiwuGoProducts,
    updateStatus,
    deleteProduct,
    isUpdatingStatus,
    isDeleting,
  } = useYiwuGoProducts();

  const [refreshKey, setRefreshKey] = useState(0);
  const [productToDelete, setProductToDelete] = useState<YiwuGoProductItem | null>(null);

  const handleToggleStatus = async (item: YiwuGoProductItem) => {
    const nextStatus = item.status === "Active" ? "Inactive" : "Active";
    await updateStatus({ id: item.id, status: nextStatus });
  };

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

  // Filters
  const filters: DataTableFilter[] = useMemo(
    () => [
      {
        key: "status",
        label: "Status",
        options: [
          // { label: "All Status", value: "all" },
          { label: "Active", value: "Active" },
          { label: "Inactive", value: "Inactive" },
        ],
      },
    ],
    []
  );

  // Actions
  const actions: DataTableAction<YiwuGoProductItem>[] = useMemo(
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
  const columns: DataTableColumn<YiwuGoProductItem>[] = [
    {
      header: "Product",
      key: "product_name",
      align: "left",
      render: (item) => {
        const rawImg =
          item.product_image_1 || item.product_image_2 || item.product_image_3;
        const imgUrl = rawImg
          ? /^https?:\/\//i.test(rawImg)
            ? rawImg.replace(/^http:\/\//i, "https://")
            : IMAGE + rawImg
          : null;

        return (
          <div className="flex items-center gap-3 cursor-pointer" onClick={() => navigate(`${basePath}/${item.id}`)}>
            <div
              className="w-12 h-12 rounded-xl bg-slate-100 border border-slate-200/80 overflow-hidden shrink-0 flex items-center justify-center">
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
              <div className="flex items-center gap-1.5">
                <p className="text-xs font-bold text-slate-900 truncate">
                  {item.product_name}
                </p>
                <Badge className="bg-indigo-50 text-indigo-700 border border-indigo-200 text-[10px] font-bold px-1.5 py-0">
                  YiwuGo
                </Badge>
              </div>
              <p className="text-[11px] font-mono text-slate-500 mt-0.5">
                #{item.product_code}
              </p>
            </div>
          </div>
        );
      },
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
      header: "Status",
      key: "status",
      align: "center",
      render: (item) => (
        <div className="flex items-center justify-center gap-2">
          <Switch
            checked={item.status === "Active"}
            onCheckedChange={() => handleToggleStatus(item)}
            disabled={isUpdatingStatus}
            className="data-[state=checked]:bg-emerald-600 cursor-pointer"
          />
          {/* <span
            className={`text-xs font-semibold ${
              item.status === "Active" ? "text-emerald-700" : "text-slate-400"
            }`}
          >
            {item.status === "Active" ? "Active" : "Inactive"}
          </span> */}
        </div>
      ),
    },
    {
      header: "Created Date",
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
            <Globe className="w-6 h-6 text-indigo-600" />
            <span>YiwuGo Products</span>
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Cross-border wholesale product catalog imported from YiwuGo marketplace
          </p>
        </div>

        {/* <div className="flex items-center gap-2">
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
        </div> */}
      </div>

      {/* Modernized DataTable */}
      <DataTable
        data={products}
        columns={columns}
        searchPlaceholder="Search YiwuGo products by name or code..."
        searchFields={["product_name", "product_code"]}
        actions={actions}
        filters={filters}
        loading={isLoading}
        isLoadApi={true}
        syncWithUrl={true}
        onDataLoad={loadYiwuGoProducts}
        refreshTrigger={refreshKey}
        onRefresh={() => setRefreshKey((k) => k + 1)}
        totalRecords={totalRecords}
        searchDebounceTime={400}
        itemsPerPage={10}
        emptyMessage="No YiwuGo products found"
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

export default YiwuGoProductsPage;
