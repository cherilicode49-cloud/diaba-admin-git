// src/features/products/pages/ProductsListPage.tsx
import React, { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ProductListItem } from "../types";
import { useProducts, useProductMutations, useProductFormLookups, useProductExcel } from "../hooks";
import { ImportProductModal } from "../components";
import { DataTable, DataTableColumn, DataTableAction, DataTableFilter } from "@/components/table";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import {
  Boxes,
  Plus,
  Eye,
  Edit,
  Trash2,
  Package,
  Download,
  RefreshCw,
  AlertTriangle,
  CheckCircle2,
  Loader2,
} from "lucide-react";

interface ProductsListPageProps {
  basePath?: string;
  userRole?: string;
  vendorId?: string | number;
}

export const ProductsListPage: React.FC<ProductsListPageProps> = ({
  basePath = "/dashboard/admin/product",
  userRole = "admin",
  vendorId,
}) => {
  const navigate = useNavigate();
  const { products, totalRecords, isLoading, loadProducts } = useProducts(vendorId);
  const { deleteProduct, updateStatus } = useProductMutations();
  const { categories, vendors } = useProductFormLookups({
    categoriesOnly: userRole === "vendor",
  });
  const { exportProducts, isExporting } = useProductExcel();

  const [refreshKey, setRefreshKey] = useState(0);
  const [productToDelete, setProductToDelete] = useState<ProductListItem | null>(null);
  const [statusToggleTarget, setStatusToggleTarget] = useState<{
    product: ProductListItem;
    nextStatus: "Active" | "Inactive";
  } | null>(null);
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);

  // Helper to format prices matching screenshot (space separated thousands e.g. "95 000")
  const formatPrice = (price: string | number | null | undefined) => {
    if (price === null || price === undefined || price === "") return "0";
    const num = Number(price);
    if (isNaN(num)) return "0";
    const rounded = Math.round(num * 100) / 100;
    const parts = (rounded % 1 === 0 ? rounded.toString() : rounded.toFixed(2)).split(".");
    parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, " ");
    return parts.join(".");
  };

  // Helper to resolve full image URL (upgrades http:// to https://)
  const getImageSrc = (path: string | null | undefined) => {
    if (!path) return null;
    if (/^https?:\/\//i.test(path)) {
      return path.replace(/^http:\/\//i, "https://");
    }
    const cleanPath = path.startsWith("/") ? path : `/${path}`;
    return `https://api-diaba.icode49solution.com${cleanPath}`;
  };

  // Table Columns matching user design specification
  const columns: DataTableColumn<ProductListItem>[] = [
    {
      key: "product_image_1",
      header: "Image",
      align: "center",
      className: "min-w-[80px]",
      render: (item) => {
        const imgSrc = getImageSrc(
          item.product_image_1 ||
          item.product_image_2 ||
          item.product_image_3
        );

        return (
          <div
            onClick={() => navigate(`${basePath}/${item.id}`)}
            className="relative w-12 h-12 rounded-xl overflow-hidden border border-slate-200/90 bg-white flex items-center justify-center cursor-pointer shadow-2xs hover:opacity-90 transition-opacity mx-auto p-0.5"
            title="View Product Details"
          >
            {imgSrc ? (
              <img
                src={imgSrc}
                alt={item.product_name}
                referrerPolicy="no-referrer"
                className="w-full h-full object-contain"
                onError={(e) => {
                  (e.target as HTMLElement).style.display = "none";
                }}
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-slate-400">
                <Package className="w-5 h-5" />
              </div>
            )}
          </div>
        );
      },
    }, {
      key: "product_name",
      header: "Product Name",
      sortable: true,
      className: "min-w-[220px]",
      render: (item) => (
        <div className="flex flex-col space-y-1">
          <div className="flex items-start gap-1.5">
            <span
              onClick={() => navigate(`${basePath}/${item.id}`)}
              className="font-bold text-xs text-slate-900 hover:text-orange-600 cursor-pointer transition-colors leading-snug line-clamp-2"
              title={item.product_name}
            >
              {item.product_name || "-"}
            </span>
            {(item.is_inquiry === true ||
              item.is_inquiry === "True" ||
              item.is_inquiry === "true") && (
                <span className="shrink-0 px-1.5 py-0.5 rounded text-[10px] font-semibold bg-purple-50 text-purple-700 border border-purple-200">
                  Inquiry
                </span>
              )}
          </div>

          <div className="flex items-center gap-2 text-[11px] text-slate-500 font-mono">
            <span>Code: {item.product_code || "-"}</span>
            {item.refpro && item.refpro !== "null" && (
              <>
                <span className="text-slate-300">•</span>
                <span className="text-slate-400">Ref Pro: {item.refpro}</span>
              </>
            )}
          </div>
        </div>
      ),
    },
    {
      key: "category_name",
      header: "Main Category",
      className: "min-w-[140px]",
      render: (item) => (
        <div className="flex flex-col text-xs leading-snug">
          <span className="font-semibold text-slate-800">
            {item.subcategory_name || item.category_name || "-"}
          </span>
          {item.subcategory_name && item.category_name && (
            <span className="text-[11px] text-slate-400 mt-0.5">
              {item.category_name}
            </span>
          )}
        </div>
      ),
    },
    {
      key: "product_added_from",
      header: "Added From",
      align: "center",
      className: "whitespace-nowrap min-w-[90px]",
      render: (item) => (
        <span className="inline-flex items-center px-2 py-0.5 rounded-md text-xs font-medium bg-slate-100 text-slate-700 border border-slate-200/60 lowercase">
          {item.product_added_from || "manual"}
        </span>
      ),
    },
    {
      key: "min_price",
      header: "Min / Max Price",
      align: "center",
      className: "whitespace-nowrap min-w-[120px]",
      render: (item) => {
        const minP = item.min_price ?? item.price;
        const maxP = item.max_price ?? item.final_price ?? item.price;
        return (
          <span className="font-semibold text-slate-800 text-xs tabular-nums">
            {formatPrice(minP)} / {formatPrice(maxP)}
          </span>
        );
      },
    },
    {
      key: "min_order_quantity",
      header: "Min / Max Quantity",
      align: "center",
      className: "whitespace-nowrap min-w-[110px]",
      render: (item) => {
        const minQ = item.min_order_quantity || 1;
        const maxQ =
          item.max_order_quantity &&
            item.max_order_quantity !== "null" &&
            item.max_order_quantity !== ""
            ? item.max_order_quantity
            : "-";
        return (
          <span className="font-medium text-slate-700 text-xs tabular-nums">
            {minQ} / {maxQ}
          </span>
        );
      },
    },
    // {
    //   key: "dimensions",
    //   header: "CBM Unit",
    //   align: "center",
    //   className: "whitespace-nowrap min-w-[100px]",
    //   render: (item) => {
    //     const hasDims = item.length || item.width || item.height;
    //     return (
    //       <span className="font-medium text-slate-600 text-xs tabular-nums">
    //         {hasDims
    //           ? `${item.length || 0} / ${item.width || 0} / ${item.height || 0}`
    //           : "-"}
    //       </span>
    //     );
    //   },
    // },
    // {
    //   key: "weight",
    //   header: "Weight",
    //   align: "center",
    //   className: "whitespace-nowrap min-w-[70px]",
    //   render: (item) => (
    //     <span className="font-medium text-slate-600 text-xs tabular-nums">
    //       {item.weight ? `${item.weight}` : "-"}
    //     </span>
    //   ),
    // },

    {
      key: "status",
      header: "Status",
      align: "center",
      className: "whitespace-nowrap min-w-[100px]",
      render: (item) => (
        <div className="flex items-center justify-center gap-2">
          <Switch
            checked={item.status === "Active"}
            onCheckedChange={(checked) => {
              const nextStatus = checked ? "Active" : "Inactive";
              setStatusToggleTarget({ product: item, nextStatus });
            }}
          />
          {/* <span
            className={`text-xs font-semibold ${item.status === "Active" ? "text-emerald-700" : "text-slate-400"
              }`}
          >
            {item.status || "Inactive"}
          </span> */}
        </div>
      ),
    },
  ];

  // Actions
  const actions: DataTableAction<ProductListItem>[] = [
    {
      label: "View",
      icon: Eye,
      variant: "ghost",
      className:
        "hover:bg-slate-100 text-slate-700 hover:text-slate-900 font-semibold px-2.5 py-1.5 h-auto text-xs rounded-lg border border-slate-200/80 shadow-2xs transition-all",
      onClick: (item) => navigate(`${basePath}/${item.id}`),
    },
    {
      label: "Edit",
      icon: Edit,
      variant: "ghost",
      className:
        "hover:bg-orange-50 text-orange-600 hover:text-orange-700 font-semibold px-2.5 py-1.5 h-auto text-xs rounded-lg border border-orange-200/80 shadow-2xs transition-all",
      onClick: (item) => navigate(`${basePath}/edit/${item.id}`),
    },
    {
      label: "Delete",
      icon: Trash2,
      variant: "ghost",
      className:
        "hover:bg-rose-50 text-rose-600 hover:text-rose-700 font-semibold px-2.5 py-1.5 h-auto text-xs rounded-lg border border-rose-200/80 shadow-2xs transition-all",
      onClick: (item) => setProductToDelete(item),
    },
  ];

  // Filters
  const filters: DataTableFilter[] = useMemo(() => {
    const list: DataTableFilter[] = [
      {
        key: "category",
        label: "Category",
        type: "select",
        searchable: true,
        options: categories.map((cat: any) => ({
          label: cat.category || cat.category_name || cat.name || `Cat #${cat.id}`,
          value: String(cat.id),
        })),
      },
    ];

    if (userRole !== "vendor") {
      list.push({
        key: "vendor",
        label: "Vendor",
        type: "select",
        searchable: true,
        options: (vendors || []).map((v: any) => ({
          label: v.company_name || v.vendor_name || v.name || `Vendor #${v.id}`,
          value: String(v.id),
        })),
      });
    }

    list.push(

      {
        key: "product_added_from",
        label: "Added from",
        type: "select",
        options: [
          { label: "Yiwugo", value: "yuwi_go" },
          { label: "Manual", value: "manual" },
          { label: "Bulk Upload", value: "bulk" }
        ],
      },
      {
        key: "product_verification",
        label: "Verification",
        type: "select",
        options: [
          { label: "Approved", value: "Approved" },
          { label: "Pending", value: "Pending" },
          { label: "Rejected", value: "Rejected" },
        ],
      },
      {
        key: "status",
        label: "Status",
        type: "select",
        options: [
          { label: "Active", value: "Active" },
          { label: "Inactive", value: "Inactive" },
        ],
      },
      {
        key: "shipping_via",
        label: "Shipping Mode",
        type: "select",
        options: [
          { label: "By Ship", value: "By Ship" },
          { label: "By Air", value: "By Air" },
          { label: "By Express", value: "By Express" },
        ],
      },
    );
    return list;
  }, [categories, vendors, userRole]);

  const handleDeleteConfirm = async () => {
    if (!productToDelete) return;
    try {
      await deleteProduct(productToDelete.id);
      setProductToDelete(null);
      setRefreshKey((k) => k + 1);
    } catch {
      // Toast notifications handled by React Query
    }
  };

  const handleStatusConfirm = async () => {
    if (!statusToggleTarget) return;
    setIsUpdatingStatus(true);
    try {
      await updateStatus({
        id: statusToggleTarget.product.id,
        status: statusToggleTarget.nextStatus,
      });
      setStatusToggleTarget(null);
      setRefreshKey((k) => k + 1);
    } catch {
      // Toast notifications handled by React Query
    } finally {
      setIsUpdatingStatus(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* ── Upper Clean Heading & Primary Action ── */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-orange-600 text-white flex items-center justify-center shadow-xs">
            <Boxes className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
              Products Directory
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">
              Manage merchant merchandise, multi-currency variant pricing, and catalog verification
            </p>
          </div>
        </div>

        <Button
          onClick={() => navigate(`${basePath}/create`)}
          size="sm"
          className="h-9 px-4 text-xs font-bold rounded-xl bg-orange-600 text-white hover:bg-orange-700 shadow-xs gap-1.5 transition-all"
        >
          <Plus className="w-4 h-4" />
          <span>New Product</span>
        </Button>
      </div>

      {/* ── Modernized DataTable ── */}
      <DataTable
        data={products}
        columns={columns}
        searchPlaceholder="Search product by name, reference code, French title..."
        searchFields={["product_name", "product_name_french", "product_code"]}
        actions={actions}
        filters={filters}
        loading={isLoading}
        isLoadApi={true}
        syncWithUrl={true}
        onDataLoad={loadProducts}
        refreshTrigger={refreshKey}
        onRefresh={() => setRefreshKey((k) => k + 1)}
        totalRecords={totalRecords}
        searchDebounceTime={400}
        itemsPerPage={10}
        emptyMessage="No products found in catalog"
        headerRightContent={
          <div className="flex items-center gap-2">
            <ImportProductModal onImportSuccess={() => setRefreshKey((k) => k + 1)} />
            {/* <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => exportProducts()}
              disabled={totalRecords === 0 || isExporting}
              className="h-9 px-3.5 text-xs font-semibold rounded-xl border border-green-200 bg-green-50 hover:bg-green-100 text-green-700 hover:text-green-800 shadow-2xs gap-1.5 transition-all flex items-center disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {isExporting ? (
                <RefreshCw className="w-3.5 h-3.5 mr-1 animate-spin" />
              ) : (
                <Download className="w-3.5 h-3.5 mr-1 text-green-600" />
              )}
              <span>{isExporting ? "Exporting..." : "Export Excel"}</span>
              {totalRecords > 0 && !isExporting && (
                <span className="ml-1.5 px-2 py-0.5 text-[11px] font-bold bg-green-700 text-white rounded-full leading-none">
                  {totalRecords}
                </span>
              )}
            </Button> */}
          </div>
        }
      />

      {/* Status Toggle Confirmation Modal */}
      <Dialog
        open={Boolean(statusToggleTarget)}
        onOpenChange={(open) => {
          if (!open && !isUpdatingStatus) setStatusToggleTarget(null);
        }}
      >
        <DialogContent className="max-w-md rounded-2xl bg-white p-6 shadow-2xl border border-slate-200">
          {statusToggleTarget && (() => {
            const { product, nextStatus } = statusToggleTarget;
            const isDeactivating = nextStatus === "Inactive";
            const imgSrc = getImageSrc(
              product.product_image_1 ||
              product.product_image_2 ||
              product.product_image_3
            );

            return (
              <>
                <DialogHeader className="pb-3 border-b border-slate-100">
                  <div className="flex items-center gap-2.5">
                    <div
                      className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${isDeactivating
                        ? "bg-rose-100 text-rose-600"
                        : "bg-emerald-100 text-emerald-600"
                        }`}
                    >
                      {isDeactivating ? (
                        <AlertTriangle className="w-5 h-5" />
                      ) : (
                        <CheckCircle2 className="w-5 h-5" />
                      )}
                    </div>
                    <div>
                      <DialogTitle className="text-base font-bold text-slate-900">
                        {isDeactivating ? "Deactivate Product" : "Activate Product"}
                      </DialogTitle>
                      <DialogDescription className="text-xs text-slate-500">
                        Confirm visibility change in the mobile app
                      </DialogDescription>
                    </div>
                  </div>
                </DialogHeader>

                <div className="py-4 space-y-4">
                  {/* Product Image & Name Preview */}
                  <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 border border-slate-200/80">
                    <div className="w-14 h-14 rounded-xl overflow-hidden border border-slate-200 bg-white flex items-center justify-center shrink-0 p-1">
                      {imgSrc ? (
                        <img
                          src={imgSrc}
                          alt={product.product_name}
                          className="w-full h-full object-contain"
                        />
                      ) : (
                        <Package className="w-6 h-6 text-slate-400" />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-bold text-slate-900 line-clamp-2">
                        {product.product_name || "-"}
                      </p>
                      {product.product_code && (
                        <p className="text-[11px] text-slate-500 font-mono mt-0.5">
                          Code: {product.product_code}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Warning / Explanation */}
                  <p
                    className={`text-xs leading-relaxed p-3 rounded-xl border ${isDeactivating
                      ? "bg-rose-50/70 text-rose-800 border-rose-200/80"
                      : "bg-emerald-50/70 text-emerald-800 border-emerald-200/80"
                      }`}
                  >
                    {isDeactivating
                      ? "Once deactivated, this product will be hidden from the app and customers will not be able to see or order it."
                      : "Once activated, this product will be visible to users in the app again."}
                  </p>
                </div>

                <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-100">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setStatusToggleTarget(null)}
                    disabled={isUpdatingStatus}
                    className="rounded-xl"
                  >
                    Cancel
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    onClick={handleStatusConfirm}
                    disabled={isUpdatingStatus}
                    className={`rounded-xl text-white shadow-xs ${isDeactivating
                      ? "bg-rose-600 hover:bg-rose-700"
                      : "bg-emerald-600 hover:bg-emerald-700"
                      }`}
                  >
                    {isUpdatingStatus ? (
                      <>
                        <Loader2 className="w-3.5 h-3.5 animate-spin mr-1.5" />
                        <span>Updating...</span>
                      </>
                    ) : isDeactivating ? (
                      "Confirm Deactivate"
                    ) : (
                      "Confirm Activate"
                    )}
                  </Button>
                </div>
              </>
            );
          })()}
        </DialogContent>
      </Dialog>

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
              >
                Cancel
              </Button>
              <Button
                size="sm"
                onClick={handleDeleteConfirm}
                className="bg-rose-600 text-white hover:bg-rose-700"
              >
                Delete Product
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProductsListPage;
